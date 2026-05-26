import { buildNycTaxiOntologyDraft } from "./nyctaxiOntologyDraft.mjs";

function required(name, value) {
  if (!value) {
    throw new Error(`${name} is required`);
  }

  return value;
}

function optionalNumber(name, value, fallback) {
  if (value == null || value === "") {
    return fallback;
  }

  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    throw new Error(`${name} must be numeric`);
  }

  return numericValue;
}

function optionalString(name, value, fallback) {
  if (value == null || value === "") {
    return fallback;
  }

  return value;
}

async function mintToken({ clientId, clientSecret, identityUrl }) {
  const response = await fetch(`${identityUrl}/multipass/api/oauth2/token`, {
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: "client_credentials",
    }),
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    method: "POST",
  });

  if (!response.ok) {
    throw new Error(
      `Token request failed: ${response.status} ${await response.text()}`,
    );
  }

  const payload = await response.json();

  return payload.access_token;
}

async function graphql({ query, stackUrl, token, variables }) {
  const response = await fetch(`${stackUrl}/graphql`, {
    body: JSON.stringify({ query, variables }),
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    method: "POST",
  });
  const payload = await response.json();

  if (!response.ok || payload.errors?.length) {
    throw new Error(
      `GraphQL request failed: ${response.status} ${
        JSON.stringify(payload.errors ?? payload)
      }`,
    );
  }

  return payload.data;
}

const stackUrl = process.env.GSOFTWARE_STACK_URL ?? "http://localhost:7222";
const identityUrl = process.env.GSOFTWARE_IDENTITY_URL
  ?? "http://localhost:8090";
const clientId = required(
  "GSOFTWARE_OSDK_CLIENT_ID",
  process.env.GSOFTWARE_OSDK_CLIENT_ID,
);
const clientSecret = required(
  "GSOFTWARE_OSDK_CLIENT_SECRET",
  process.env.GSOFTWARE_OSDK_CLIENT_SECRET,
);
const workspaceId = optionalNumber(
  "GSOFTWARE_WORKSPACE_ID",
  process.env.GSOFTWARE_WORKSPACE_ID ?? process.env.VITE_GSOFTWARE_WORKSPACE_ID,
  1055,
);
const connectionId = optionalNumber(
  "GSOFTWARE_CONNECTION_ID",
  process.env.GSOFTWARE_CONNECTION_ID,
  1059,
);
const databaseType = optionalString(
  "GSOFTWARE_DATABASE_TYPE",
  process.env.GSOFTWARE_DATABASE_TYPE,
  "POSTGRESQL",
);

const token = await mintToken({ clientId, clientSecret, identityUrl });
const graphqlSourceConfigKeys = new Set([
  "columnName",
  "connectionId",
  "connectionName",
  "databaseType",
  "idColumn",
  "jsonPath",
  "schemaName",
  "selectedFields",
  "tableName",
  "transform",
]);

function sanitizeSourceConfigForGraphql(sourceConfig) {
  if (sourceConfig == null || typeof sourceConfig !== "object") {
    return sourceConfig;
  }

  const entries = Object.entries(sourceConfig).filter(([key]) =>
    graphqlSourceConfigKeys.has(key)
  );

  if (entries.length === Object.keys(sourceConfig).length) {
    return sourceConfig;
  }

  return entries.length === 0 ? null : Object.fromEntries(entries);
}

function sanitizeDraftForGraphql(draft) {
  return {
    ...draft,
    types: draft.types.map((type) => ({
      ...type,
      properties: type.properties.map((property) => ({
        ...property,
        sourceConfig: sanitizeSourceConfigForGraphql(property.sourceConfig),
      })),
    })),
  };
}

async function deployDraft(draft) {
  const data = await graphql({
    query: `
    mutation DeployOntologyDraft($workspaceId: Long!, $draft: OntologyDraftInput!) {
      deployOntologyDraft(workspaceId: $workspaceId, draft: $draft) {
        success
        typesCreated
        propertiesCreated
        relationsCreated
        interfacesCreated
        actionsCreated
        validationReport {
          isValid
          errors { level typeApiName message }
          warnings { level typeApiName message }
        }
      }
    }
  `,
    stackUrl,
    token,
    variables: { draft, workspaceId },
  });

  return data.deployOntologyDraft;
}

function bootstrapPaymentMetricTitle(draft) {
  const bootstrapDraft = structuredClone(draft);
  const paymentMetricType = bootstrapDraft.types.find((type) =>
    type.apiName === "PaymentMetric"
  );

  if (paymentMetricType == null) {
    return bootstrapDraft;
  }

  paymentMetricType.titleProperty = "paymentType";

  return bootstrapDraft;
}

async function deployWithTitleBootstrap(draft) {
  try {
    return await deployDraft(draft);
  } catch (error) {
    if (
      !(error instanceof Error)
      || !error.message.includes(
        "Title key property 'paymentTypeLabel' does not exist",
      )
    ) {
      throw error;
    }

    const bootstrapResult = await deployDraft(
      bootstrapPaymentMetricTitle(draft),
    );

    if (!bootstrapResult.success) {
      throw new Error(
        `Ontology draft bootstrap failed: ${
          JSON.stringify(bootstrapResult.validationReport)
        }`,
      );
    }

    return deployDraft(draft);
  }
}

async function findPropertyId(typeApiName, propertyApiName) {
  const typeData = await graphql({
    query: `
    query OntologyTypeId($workspaceId: Long!, $typeApiName: String!) {
      ontologyTypeByApiName(workspaceId: $workspaceId, apiName: $typeApiName) {
        id
      }
    }
  `,
    stackUrl,
    token,
    variables: { typeApiName, workspaceId },
  });
  const typeId = typeData.ontologyTypeByApiName?.id == null
    ? null
    : Number(typeData.ontologyTypeByApiName.id);

  if (typeId == null) {
    return null;
  }

  const propertyData = await graphql({
    query: `
    query OntologyProperties($typeId: Long!) {
      ontologyProperties(typeId: $typeId) {
        id
        apiName
      }
    }
  `,
    stackUrl,
    token,
    variables: { typeId },
  });
  const property = propertyData.ontologyProperties?.find(
    (candidate) => candidate.apiName === propertyApiName,
  );

  return property?.id == null ? null : Number(property.id);
}

async function deleteProperty(propertyId) {
  await graphql({
    query: `
    mutation DeleteOntologyProperty($propertyId: Long!) {
      deleteOntologyProperty(id: $propertyId)
    }
  `,
    stackUrl,
    token,
    variables: { propertyId },
  });
}

async function deletePropertyIfPresent(typeApiName, propertyApiName) {
  const propertyId = await findPropertyId(typeApiName, propertyApiName);

  if (propertyId == null) {
    return;
  }

  await deleteProperty(propertyId);
}

const draft = sanitizeDraftForGraphql(buildNycTaxiOntologyDraft({
  connectionId,
  databaseType,
}));
const result = await deployWithTitleBootstrap(draft);

if (!result.success) {
  throw new Error(
    `Ontology draft deployment failed: ${
      JSON.stringify(result.validationReport)
    }`,
  );
}

await deletePropertyIfPresent("DemandShockEvent", "occurredAt");

console.log(JSON.stringify(result, null, 2));
