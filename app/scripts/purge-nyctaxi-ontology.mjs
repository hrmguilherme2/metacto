import { buildNycTaxiOntologyDraft } from "./nyctaxiOntologyDraft.mjs";

const LEGACY_TYPE_API_NAMES = [
  "TripVolumeBucketServiceType",
  "PickupZoneMetricServiceType",
  "PaymentMetricServiceType",
  "TaxiZoneBorough",
  "TaxiTripServiceType",
  "TripVolumeBucketGrain",
  "PaymentMetricPaymentType",
  "TaxiZoneServiceZone",
];

const TYPE_DELETE_ORDER = [
  "CashTipAnomalyZone",
  "AirportPeakZone",
  "CongestedZone",
  "HighDemandZone",
  ...LEGACY_TYPE_API_NAMES,
  "DemandShockEvent",
  "ZonePaymentState",
  "ZoneHourState",
  "ZonePairFlow",
  "PaymentMetric",
  "DropoffZoneMetric",
  "PickupZoneMetric",
  "TripVolumeBucket",
  "TaxiTrip",
  "TaxiZone",
];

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

function orderTypesForDeletion(types) {
  return [...types].sort((leftType, rightType) => {
    const leftIndex = TYPE_DELETE_ORDER.indexOf(leftType.apiName);
    const rightIndex = TYPE_DELETE_ORDER.indexOf(rightType.apiName);

    return (leftIndex === -1 ? Number.MAX_SAFE_INTEGER : leftIndex)
      - (rightIndex === -1 ? Number.MAX_SAFE_INTEGER : rightIndex);
  });
}

function formatNames(records) {
  if (records.length === 0) {
    return "none";
  }

  return records.map((record) => record.apiName).join(", ");
}

const LIST_WORKSPACE_OBJECTS = `
query ListWorkspaceObjects($workspaceId: Long!) {
  ontologyTypes(workspaceId: $workspaceId) {
    id
    apiName
    typeKind
  }
  ontologyActionsByWorkspace(workspaceId: $workspaceId) {
    id
    apiName
  }
  ontologyRelations(workspaceId: $workspaceId) {
    id
    apiName
    reverseApiName
    fromTypeId
    toTypeId
  }
  ontologyRelationPredicates(workspaceId: $workspaceId) {
    id
    subjectRelationId
    objectRelationId
    predicateKind
  }
}
`;

const DELETE_ACTION = `
mutation DeleteAction($id: Long!) {
  deleteOntologyAction(id: $id)
}
`;

const DELETE_RELATION_PREDICATE = `
mutation DeleteRelationPredicate($id: Long!) {
  deleteRelationPredicate(predicateId: $id)
}
`;

const DELETE_RELATION = `
mutation DeleteRelation($id: Long!) {
  deleteOntologyRelation(id: $id)
}
`;

const DELETE_TYPE = `
mutation DeleteType($id: Long!) {
  deleteOntologyType(id: $id)
}
`;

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
const dryRun = process.argv.includes("--dry-run");
const draft = buildNycTaxiOntologyDraft();
const targetTypeApiNames = new Set([
  ...draft.types.map((type) => type.apiName),
  ...LEGACY_TYPE_API_NAMES,
]);
const targetActionApiNames = new Set(
  draft.actions.map((action) => action.apiName),
);

const token = await mintToken({ clientId, clientSecret, identityUrl });
const data = await graphql({
  query: LIST_WORKSPACE_OBJECTS,
  stackUrl,
  token,
  variables: { workspaceId },
});

const targetTypes = orderTypesForDeletion(
  (data.ontologyTypes ?? []).filter((type) =>
    targetTypeApiNames.has(type.apiName)
  ),
);
const targetActions = (data.ontologyActionsByWorkspace ?? []).filter((action) =>
  targetActionApiNames.has(action.apiName)
);
const targetTypeIds = new Set(targetTypes.map((type) => String(type.id)));
const targetRelations = (data.ontologyRelations ?? []).filter((relation) =>
  targetTypeIds.has(String(relation.fromTypeId))
  || targetTypeIds.has(String(relation.toTypeId))
);
const targetRelationIds = new Set(
  targetRelations.map((relation) => String(relation.id)),
);
const targetPredicates = (data.ontologyRelationPredicates ?? []).filter(
  (predicate) =>
    targetRelationIds.has(String(predicate.subjectRelationId))
    || targetRelationIds.has(String(predicate.objectRelationId)),
);

console.log(`Workspace ${workspaceId} NYC Taxi reset targets:`);
console.log(`  actions   : ${formatNames(targetActions)}`);
console.log(
  `  predicates: ${
    targetPredicates.map((predicate) => predicate.id).join(", ") || "none"
  }`,
);
console.log(`  relations : ${formatNames(targetRelations)}`);
console.log(`  types     : ${formatNames(targetTypes)}`);

if (dryRun) {
  console.log("Dry run complete. No workspace objects were deleted.");
  process.exit(0);
}

async function deleteRecords(records, mutation, label) {
  let deletedCount = 0;

  for (const record of records) {
    await graphql({
      query: mutation,
      stackUrl,
      token,
      variables: { id: Number(record.id) },
    });
    deletedCount++;
  }

  console.log(`Deleted ${deletedCount}/${records.length} ${label}.`);
}

await deleteRecords(targetActions, DELETE_ACTION, "actions");
await deleteRecords(targetPredicates, DELETE_RELATION_PREDICATE, "predicates");
await deleteRecords(targetRelations, DELETE_RELATION, "relations");
await deleteRecords(targetTypes, DELETE_TYPE, "types");
