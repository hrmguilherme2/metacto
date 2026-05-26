const SERVICE_VALUES = ["yellow", "green", "fhv", "fhvhv"];
const PAYMENT_VALUES = [
  "cash",
  "credit_card",
  "dispute",
  "no_charge",
  "unknown",
  "voided_trip",
];

function serviceTypeLabelProperty() {
  return {
    apiName: "serviceTypeLabel",
    columnName: "service_type_label",
    dataType: "STRING",
    displayName: "Service Type Label",
    naturalLanguageAnnotation:
      "Business display label for the TLC service type, produced by the final-layer semantic model.",
    required: true,
  };
}

function paymentTypeLabelProperty({ required = true } = {}) {
  return {
    apiName: "paymentTypeLabel",
    columnName: "payment_type_label",
    dataType: "STRING",
    displayName: "Payment Type Label",
    naturalLanguageAnnotation:
      "Business display label for the standardized payment type, produced by the final-layer semantic model.",
    required,
  };
}

function timeSeriesProperty({
  apiName,
  displayName,
  valuePropertyApiName,
}) {
  return {
    apiName,
    dataType: "TIME_SERIES",
    displayName,
    naturalLanguageAnnotation:
      `${displayName} associates each Taxi Zone with ZoneHourState.${valuePropertyApiName} values over ZoneHourState.bucketStart.`,
    sourceConfig: {
      foreignKeyPropertyApiName: "pickupLocationId",
      itemType: "DOUBLE",
      sourceObjectTypeApiName: "ZoneHourState",
      timePropertyApiName: "bucketStart",
      valuePropertyApiName,
    },
    sourceKind: "COMPUTED",
  };
}

function sourceConfig({
  columnName,
  connectionId,
  databaseType,
  idColumn,
  schemaName,
  tableName,
}) {
  return {
    columnName,
    connectionId,
    databaseType,
    idColumn,
    schemaName,
    tableName,
  };
}

function jsonString(value) {
  if (value == null) {
    return null;
  }

  return typeof value === "string" ? value : JSON.stringify(value);
}

function externalProperty(context, tableName, idColumn, property) {
  const hasDeclaredSource = property.sourceKind != null
    || property.sourceConfig != null;

  return {
    apiName: property.apiName,
    conditionalFormat: jsonString(property.conditionalFormat),
    dataType: property.dataType,
    displayName: property.displayName,
    modifiers: property.required
      ? ["MANDATORY", "SINGLETON"]
      : ["SINGLETON"],
    naturalLanguageAnnotation: property.naturalLanguageAnnotation
      ?? `${property.displayName} sourced from ${context.schemaName}.${tableName}.${property.columnName}.`,
    required: property.required ?? false,
    sourceConfig: hasDeclaredSource
      ? property.sourceConfig ?? null
      : sourceConfig({
        columnName: property.columnName,
        connectionId: context.connectionId,
        databaseType: context.databaseType,
        idColumn,
        schemaName: context.schemaName,
        tableName,
      }),
    sourceKind: property.sourceKind ?? "EXTERNAL",
    valueFormat: jsonString(property.valueFormat),
  };
}

function manualProperty(property) {
  return {
    apiName: property.apiName,
    dataType: property.dataType,
    displayName: property.displayName,
    modifiers: property.required
      ? ["MANDATORY", "SINGLETON"]
      : ["SINGLETON"],
    naturalLanguageAnnotation: property.naturalLanguageAnnotation,
    required: property.required ?? false,
    sourceConfig: null,
    sourceKind: "MANUAL",
  };
}

function externalType(context, definition) {
  return {
    abstractType: false,
    apiName: definition.apiName,
    displayName: definition.displayName,
    fusedFromTypeApiNames: definition.fusedFromTypeApiNames ?? [],
    groupName: "NYC Taxi Analytics",
    naturalLanguageAnnotation: definition.naturalLanguageAnnotation,
    objectTypeApiNames: definition.objectTypeApiNames ?? [],
    occurrenceTimePropertyApiName: definition.occurrenceTimePropertyApiName,
    openType: false,
    originalTableName: definition.tableName,
    pluralDisplayName: definition.pluralDisplayName,
    primaryKeyProperty: definition.primaryKeyProperty,
    properties: definition.properties.map((property) =>
      externalProperty(
        context,
        definition.tableName,
        definition.idColumn,
        property,
      )
    ),
    subjectTypeApiNames: definition.subjectTypeApiNames ?? [],
    supportsDocuments: false,
    supportsGeospatial: definition.supportsGeospatial ?? false,
    supportsTimeSeries: definition.supportsTimeSeries ?? false,
    titleProperty: definition.titleProperty,
    typeKind: definition.typeKind,
  };
}

function conceptType({
  apiName,
  classifiesTypeApiName,
  classificationRuleLisp,
  displayName,
  pluralDisplayName,
}) {
  return {
    abstractType: false,
    apiName,
    classificationRuleLisp,
    displayName,
    groupName: "NYC Taxi Analytics",
    hypernymClassifiesTypeApiName: classifiesTypeApiName,
    hypernymPredicate: "belongTo",
    naturalLanguageAnnotation:
      `${displayName} is a dynamic concept classification derived from final-layer NYC Taxi metrics.`,
    openType: false,
    pluralDisplayName,
    primaryKeyProperty: "conceptId",
    properties: [
      manualProperty({
        apiName: "conceptId",
        dataType: "STRING",
        displayName: "Concept ID",
        naturalLanguageAnnotation: "Stable concept instance identifier.",
        required: true,
      }),
    ],
    supportsDocuments: false,
    supportsGeospatial: false,
    supportsTimeSeries: false,
    titleProperty: "conceptId",
    typeKind: "CONCEPT",
  };
}

function relation(definition) {
  return {
    apiName: definition.apiName,
    cardinality: "ONE_TO_MANY",
    displayName: definition.displayName,
    domainTypeApiNames: [definition.sourceTypeApiName],
    exclusiveSource: false,
    exclusiveTarget: false,
    functional: false,
    inverseFunctional: true,
    naturalLanguageAnnotation:
      `${definition.displayName} links ${definition.sourceTypeApiName} to ${definition.targetTypeApiName} through final-layer foreign keys.`,
    rangeTypeApiNames: [definition.targetTypeApiName],
    reflexive: false,
    resolutionConfig: {
      foreignKey: {
        foreignKeyPropertyApiName: definition.foreignKeyPropertyApiName,
        foreignKeySide: "to",
      },
    },
    resolutionKind: "FOREIGN_KEY",
    reverseApiName: definition.reverseApiName,
    sourceTypeApiName: definition.sourceTypeApiName,
    symmetric: false,
    targetTypeApiName: definition.targetTypeApiName,
    transitive: false,
  };
}

const taxiZoneProperties = [
  {
    apiName: "locationId",
    columnName: "location_id",
    dataType: "INTEGER",
    displayName: "Location ID",
    required: true,
  },
  {
    apiName: "borough",
    columnName: "borough",
    dataType: "STRING",
    displayName: "Borough",
    required: true,
  },
  {
    apiName: "zoneName",
    columnName: "zone_name",
    dataType: "STRING",
    displayName: "Zone Name",
    required: true,
  },
  {
    apiName: "serviceZone",
    columnName: "service_zone",
    dataType: "STRING",
    displayName: "Service Zone",
    required: true,
  },
  {
    apiName: "geometryGeojson",
    columnName: "geometry_geojson",
    dataType: "STRING",
    displayName: "Geometry GeoJSON",
  },
  {
    apiName: "centroidLongitude",
    columnName: "centroid_longitude",
    dataType: "DOUBLE",
    displayName: "Centroid Longitude",
  },
  {
    apiName: "centroidLatitude",
    columnName: "centroid_latitude",
    dataType: "DOUBLE",
    displayName: "Centroid Latitude",
  },
  timeSeriesProperty({
    apiName: "tripCountSeries",
    displayName: "Trip Count Series",
    valuePropertyApiName: "tripCount",
  }),
  timeSeriesProperty({
    apiName: "totalRevenueSeries",
    displayName: "Total Revenue Series",
    valuePropertyApiName: "totalRevenue",
  }),
];

const taxiTripProperties = [
  {
    apiName: "tripId",
    columnName: "trip_id",
    dataType: "STRING",
    displayName: "Trip ID",
    required: true,
  },
  {
    apiName: "serviceType",
    columnName: "service_type",
    dataType: "STRING",
    displayName: "Service Type",
    required: true,
  },
  serviceTypeLabelProperty(),
  {
    apiName: "pickupAt",
    columnName: "pickup_at",
    dataType: "TIMESTAMP",
    displayName: "Pickup At",
  },
  {
    apiName: "dropoffAt",
    columnName: "dropoff_at",
    dataType: "TIMESTAMP",
    displayName: "Dropoff At",
  },
  {
    apiName: "pickupLocationId",
    columnName: "pickup_location_id",
    dataType: "INTEGER",
    displayName: "Pickup Location ID",
  },
  {
    apiName: "dropoffLocationId",
    columnName: "dropoff_location_id",
    dataType: "INTEGER",
    displayName: "Dropoff Location ID",
  },
  {
    apiName: "tripDistanceMiles",
    columnName: "trip_distance_miles",
    dataType: "DOUBLE",
    displayName: "Trip Distance Miles",
  },
  {
    apiName: "tripDurationSeconds",
    columnName: "trip_duration_seconds",
    dataType: "LONG",
    displayName: "Trip Duration Seconds",
  },
  {
    apiName: "fareAmount",
    columnName: "fare_amount",
    dataType: "DOUBLE",
    displayName: "Fare Amount",
  },
  {
    apiName: "tipAmount",
    columnName: "tip_amount",
    dataType: "DOUBLE",
    displayName: "Tip Amount",
  },
  {
    apiName: "totalAmount",
    columnName: "total_amount",
    dataType: "DOUBLE",
    displayName: "Total Amount",
  },
  {
    apiName: "paymentType",
    columnName: "payment_type",
    dataType: "STRING",
    displayName: "Payment Type",
  },
  paymentTypeLabelProperty({ required: false }),
  {
    apiName: "sourceMonth",
    columnName: "source_month",
    dataType: "STRING",
    displayName: "Source Month",
  },
];

const pickupZoneMetricProperties = [
  {
    apiName: "pickupZoneMetricId",
    columnName: "pickup_zone_metric_id",
    dataType: "STRING",
    displayName: "Pickup Zone Metric ID",
    required: true,
  },
  {
    apiName: "serviceType",
    columnName: "service_type",
    dataType: "STRING",
    displayName: "Service Type",
    required: true,
  },
  serviceTypeLabelProperty(),
  {
    apiName: "pickupLocationId",
    columnName: "pickup_location_id",
    dataType: "INTEGER",
    displayName: "Pickup Location ID",
    required: true,
  },
  {
    apiName: "pickupBorough",
    columnName: "pickup_borough",
    dataType: "STRING",
    displayName: "Pickup Borough",
    required: true,
  },
  {
    apiName: "pickupZoneName",
    columnName: "pickup_zone_name",
    dataType: "STRING",
    displayName: "Pickup Zone Name",
    required: true,
  },
  {
    apiName: "pickupServiceZone",
    columnName: "pickup_service_zone",
    dataType: "STRING",
    displayName: "Pickup Service Zone",
    required: true,
  },
  {
    apiName: "tripCount",
    columnName: "trip_count",
    conditionalFormat: {
      rules: [
        {
          condition: {
            operator: "greaterThanOrEqual",
            property: "tripCount",
            value: 1000000,
          },
          label: "High",
          style: {
            backgroundColor: "#8a2f2b",
            icon: "warning-sign",
            textColor: "#ffffff",
          },
          type: "standard",
        },
        {
          condition: {
            operator: "between",
            property: "tripCount",
            value: [250000, 999999],
          },
          label: "Medium",
          style: {
            backgroundColor: "#7c5f15",
            icon: "time",
            textColor: "#ffffff",
          },
          type: "standard",
        },
        {
          label: "Low",
          style: {
            backgroundColor: "#2d6a45",
            icon: "tick-circle",
            textColor: "#ffffff",
          },
          type: "alwaysTrue",
        },
      ],
    },
    dataType: "LONG",
    displayName: "Trip Count",
    required: true,
    valueFormat: {
      maximumFractionDigits: 0,
      type: "numeric",
      useGrouping: true,
    },
  },
  {
    apiName: "totalRevenue",
    columnName: "total_revenue",
    dataType: "DOUBLE",
    displayName: "Total Revenue",
  },
  {
    apiName: "avgFareAmount",
    columnName: "avg_fare_amount",
    dataType: "DOUBLE",
    displayName: "Average Fare Amount",
  },
  {
    apiName: "avgTotalAmount",
    columnName: "avg_total_amount",
    dataType: "DOUBLE",
    displayName: "Average Total Amount",
  },
  {
    apiName: "avgTripDurationSeconds",
    columnName: "avg_trip_duration_seconds",
    dataType: "DOUBLE",
    displayName: "Average Trip Duration Seconds",
  },
  {
    apiName: "avgAmountPerMile",
    columnName: "avg_amount_per_mile",
    dataType: "DOUBLE",
    displayName: "Average Amount Per Mile",
  },
  {
    apiName: "demandTier",
    columnName: "demand_tier",
    dataType: "STRING",
    displayName: "Demand Tier",
    naturalLanguageAnnotation:
      "Rule-derived pickup demand tier produced by the final-layer semantic model.",
    required: true,
  },
];

const dropoffZoneMetricProperties = [
  {
    apiName: "dropoffZoneMetricId",
    columnName: "dropoff_zone_metric_id",
    dataType: "STRING",
    displayName: "Dropoff Zone Metric ID",
    required: true,
  },
  {
    apiName: "serviceType",
    columnName: "service_type",
    dataType: "STRING",
    displayName: "Service Type",
    required: true,
  },
  serviceTypeLabelProperty(),
  {
    apiName: "dropoffLocationId",
    columnName: "dropoff_location_id",
    dataType: "INTEGER",
    displayName: "Dropoff Location ID",
    required: true,
  },
  {
    apiName: "dropoffBorough",
    columnName: "dropoff_borough",
    dataType: "STRING",
    displayName: "Dropoff Borough",
    required: true,
  },
  {
    apiName: "dropoffZoneName",
    columnName: "dropoff_zone_name",
    dataType: "STRING",
    displayName: "Dropoff Zone Name",
    required: true,
  },
  {
    apiName: "dropoffServiceZone",
    columnName: "dropoff_service_zone",
    dataType: "STRING",
    displayName: "Dropoff Service Zone",
    required: true,
  },
  {
    apiName: "tripCount",
    columnName: "trip_count",
    dataType: "LONG",
    displayName: "Trip Count",
    required: true,
  },
  {
    apiName: "totalRevenue",
    columnName: "total_revenue",
    dataType: "DOUBLE",
    displayName: "Total Revenue",
  },
  {
    apiName: "avgFareAmount",
    columnName: "avg_fare_amount",
    dataType: "DOUBLE",
    displayName: "Average Fare Amount",
  },
  {
    apiName: "avgTotalAmount",
    columnName: "avg_total_amount",
    dataType: "DOUBLE",
    displayName: "Average Total Amount",
  },
  {
    apiName: "avgTripDurationSeconds",
    columnName: "avg_trip_duration_seconds",
    dataType: "DOUBLE",
    displayName: "Average Trip Duration Seconds",
  },
  {
    apiName: "avgAmountPerMile",
    columnName: "avg_amount_per_mile",
    dataType: "DOUBLE",
    displayName: "Average Amount Per Mile",
  },
];

const tripVolumeBucketProperties = [
  {
    apiName: "bucketId",
    columnName: "bucket_id",
    dataType: "STRING",
    displayName: "Bucket ID",
    required: true,
  },
  {
    apiName: "grain",
    columnName: "grain",
    dataType: "STRING",
    displayName: "Aggregation Grain",
    required: true,
  },
  {
    apiName: "bucketStart",
    columnName: "bucket_start",
    dataType: "TIMESTAMP",
    displayName: "Bucket Start",
    required: true,
  },
  {
    apiName: "serviceType",
    columnName: "service_type",
    dataType: "STRING",
    displayName: "Service Type",
    required: true,
  },
  serviceTypeLabelProperty(),
  {
    apiName: "tripCount",
    columnName: "trip_count",
    dataType: "LONG",
    displayName: "Trip Count",
    required: true,
  },
  {
    apiName: "totalRevenue",
    columnName: "total_revenue",
    dataType: "DOUBLE",
    displayName: "Total Revenue",
  },
  {
    apiName: "avgFareAmount",
    columnName: "avg_fare_amount",
    dataType: "DOUBLE",
    displayName: "Average Fare Amount",
  },
  {
    apiName: "avgTotalAmount",
    columnName: "avg_total_amount",
    dataType: "DOUBLE",
    displayName: "Average Total Amount",
  },
  {
    apiName: "avgTripDurationSeconds",
    columnName: "avg_trip_duration_seconds",
    dataType: "DOUBLE",
    displayName: "Average Trip Duration Seconds",
  },
];

const paymentMetricProperties = [
  {
    apiName: "paymentMetricId",
    columnName: "payment_metric_id",
    dataType: "STRING",
    displayName: "Payment Metric ID",
    required: true,
  },
  {
    apiName: "serviceType",
    columnName: "service_type",
    dataType: "STRING",
    displayName: "Service Type",
    required: true,
  },
  serviceTypeLabelProperty(),
  {
    apiName: "paymentType",
    columnName: "payment_type",
    dataType: "STRING",
    displayName: "Payment Type",
    required: true,
  },
  paymentTypeLabelProperty(),
  {
    apiName: "tripCount",
    columnName: "trip_count",
    dataType: "LONG",
    displayName: "Trip Count",
    required: true,
  },
  {
    apiName: "totalRevenue",
    columnName: "total_revenue",
    dataType: "DOUBLE",
    displayName: "Total Revenue",
  },
  {
    apiName: "totalTipAmount",
    columnName: "total_tip_amount",
    dataType: "DOUBLE",
    displayName: "Total Tip Amount",
  },
  {
    apiName: "avgFareAmount",
    columnName: "avg_fare_amount",
    dataType: "DOUBLE",
    displayName: "Average Fare Amount",
  },
  {
    apiName: "avgTotalAmount",
    columnName: "avg_total_amount",
    dataType: "DOUBLE",
    displayName: "Average Total Amount",
  },
  {
    apiName: "avgTipRatio",
    columnName: "avg_tip_ratio",
    dataType: "DOUBLE",
    displayName: "Average Tip Ratio",
  },
];

const zonePairFlowProperties = [
  {
    apiName: "zonePairFlowId",
    columnName: "zone_pair_flow_id",
    dataType: "STRING",
    displayName: "Zone Pair Flow ID",
    required: true,
  },
  {
    apiName: "serviceType",
    columnName: "service_type",
    dataType: "STRING",
    displayName: "Service Type",
    required: true,
  },
  serviceTypeLabelProperty(),
  {
    apiName: "pickupLocationId",
    columnName: "pickup_location_id",
    dataType: "INTEGER",
    displayName: "Pickup Location ID",
    required: true,
  },
  {
    apiName: "pickupBorough",
    columnName: "pickup_borough",
    dataType: "STRING",
    displayName: "Pickup Borough",
  },
  {
    apiName: "pickupZoneName",
    columnName: "pickup_zone_name",
    dataType: "STRING",
    displayName: "Pickup Zone Name",
  },
  {
    apiName: "pickupServiceZone",
    columnName: "pickup_service_zone",
    dataType: "STRING",
    displayName: "Pickup Service Zone",
  },
  {
    apiName: "dropoffLocationId",
    columnName: "dropoff_location_id",
    dataType: "INTEGER",
    displayName: "Dropoff Location ID",
    required: true,
  },
  {
    apiName: "dropoffBorough",
    columnName: "dropoff_borough",
    dataType: "STRING",
    displayName: "Dropoff Borough",
  },
  {
    apiName: "dropoffZoneName",
    columnName: "dropoff_zone_name",
    dataType: "STRING",
    displayName: "Dropoff Zone Name",
  },
  {
    apiName: "dropoffServiceZone",
    columnName: "dropoff_service_zone",
    dataType: "STRING",
    displayName: "Dropoff Service Zone",
  },
  {
    apiName: "tripCount",
    columnName: "trip_count",
    dataType: "LONG",
    displayName: "Trip Count",
    required: true,
  },
  {
    apiName: "totalRevenue",
    columnName: "total_revenue",
    dataType: "DOUBLE",
    displayName: "Total Revenue",
  },
  {
    apiName: "totalDistanceMiles",
    columnName: "total_distance_miles",
    dataType: "DOUBLE",
    displayName: "Total Distance Miles",
  },
  {
    apiName: "avgTripDurationSeconds",
    columnName: "avg_trip_duration_seconds",
    dataType: "DOUBLE",
    displayName: "Average Trip Duration Seconds",
  },
  {
    apiName: "avgTotalAmount",
    columnName: "avg_total_amount",
    dataType: "DOUBLE",
    displayName: "Average Total Amount",
  },
  {
    apiName: "avgAmountPerMile",
    columnName: "avg_amount_per_mile",
    dataType: "DOUBLE",
    displayName: "Average Amount Per Mile",
  },
];

const zoneHourStateProperties = [
  {
    apiName: "zoneHourStateId",
    columnName: "zone_hour_state_id",
    dataType: "STRING",
    displayName: "Zone Hour State ID",
    required: true,
  },
  {
    apiName: "serviceType",
    columnName: "service_type",
    dataType: "STRING",
    displayName: "Service Type",
    required: true,
  },
  serviceTypeLabelProperty(),
  {
    apiName: "bucketStart",
    columnName: "bucket_start",
    dataType: "TIMESTAMP",
    displayName: "Bucket Start",
    required: true,
  },
  {
    apiName: "pickupLocationId",
    columnName: "pickup_location_id",
    dataType: "INTEGER",
    displayName: "Pickup Location ID",
    required: true,
  },
  {
    apiName: "pickupBorough",
    columnName: "pickup_borough",
    dataType: "STRING",
    displayName: "Pickup Borough",
  },
  {
    apiName: "pickupZoneName",
    columnName: "pickup_zone_name",
    dataType: "STRING",
    displayName: "Pickup Zone Name",
  },
  {
    apiName: "pickupServiceZone",
    columnName: "pickup_service_zone",
    dataType: "STRING",
    displayName: "Pickup Service Zone",
  },
  {
    apiName: "geometryGeojson",
    columnName: "geometry_geojson",
    dataType: "STRING",
    displayName: "Geometry GeoJSON",
  },
  {
    apiName: "centroidLongitude",
    columnName: "centroid_longitude",
    dataType: "DOUBLE",
    displayName: "Centroid Longitude",
  },
  {
    apiName: "centroidLatitude",
    columnName: "centroid_latitude",
    dataType: "DOUBLE",
    displayName: "Centroid Latitude",
  },
  {
    apiName: "tripCount",
    columnName: "trip_count",
    dataType: "LONG",
    displayName: "Trip Count",
    required: true,
  },
  {
    apiName: "totalRevenue",
    columnName: "total_revenue",
    dataType: "DOUBLE",
    displayName: "Total Revenue",
  },
  {
    apiName: "avgFareAmount",
    columnName: "avg_fare_amount",
    dataType: "DOUBLE",
    displayName: "Average Fare Amount",
  },
  {
    apiName: "avgTotalAmount",
    columnName: "avg_total_amount",
    dataType: "DOUBLE",
    displayName: "Average Total Amount",
  },
  {
    apiName: "avgTripDurationSeconds",
    columnName: "avg_trip_duration_seconds",
    dataType: "DOUBLE",
    displayName: "Average Trip Duration Seconds",
  },
  {
    apiName: "avgAmountPerMile",
    columnName: "avg_amount_per_mile",
    dataType: "DOUBLE",
    displayName: "Average Amount Per Mile",
  },
  {
    apiName: "demandTier",
    columnName: "demand_tier",
    dataType: "STRING",
    displayName: "Demand Tier",
    required: true,
  },
  {
    apiName: "operatingState",
    columnName: "operating_state",
    dataType: "STRING",
    displayName: "Operating State",
    required: true,
  },
  {
    apiName: "recommendedAction",
    columnName: "recommended_action",
    dataType: "STRING",
    displayName: "Recommended Action",
    required: true,
  },
];

const zonePaymentStateProperties = [
  {
    apiName: "zonePaymentStateId",
    columnName: "zone_payment_state_id",
    dataType: "STRING",
    displayName: "Zone Payment State ID",
    required: true,
  },
  {
    apiName: "serviceType",
    columnName: "service_type",
    dataType: "STRING",
    displayName: "Service Type",
    required: true,
  },
  serviceTypeLabelProperty(),
  {
    apiName: "pickupLocationId",
    columnName: "pickup_location_id",
    dataType: "INTEGER",
    displayName: "Pickup Location ID",
    required: true,
  },
  {
    apiName: "pickupBorough",
    columnName: "pickup_borough",
    dataType: "STRING",
    displayName: "Pickup Borough",
  },
  {
    apiName: "pickupZoneName",
    columnName: "pickup_zone_name",
    dataType: "STRING",
    displayName: "Pickup Zone Name",
  },
  {
    apiName: "pickupServiceZone",
    columnName: "pickup_service_zone",
    dataType: "STRING",
    displayName: "Pickup Service Zone",
  },
  {
    apiName: "paymentType",
    columnName: "payment_type",
    dataType: "STRING",
    displayName: "Payment Type",
    required: true,
  },
  paymentTypeLabelProperty(),
  {
    apiName: "tripCount",
    columnName: "trip_count",
    dataType: "LONG",
    displayName: "Trip Count",
    required: true,
  },
  {
    apiName: "totalRevenue",
    columnName: "total_revenue",
    dataType: "DOUBLE",
    displayName: "Total Revenue",
  },
  {
    apiName: "totalTipAmount",
    columnName: "total_tip_amount",
    dataType: "DOUBLE",
    displayName: "Total Tip Amount",
  },
  {
    apiName: "avgTipRatio",
    columnName: "avg_tip_ratio",
    dataType: "DOUBLE",
    displayName: "Average Tip Ratio",
  },
  {
    apiName: "paymentState",
    columnName: "payment_state",
    dataType: "STRING",
    displayName: "Payment State",
    required: true,
  },
];

const demandShockEventProperties = [
  {
    apiName: "eventId",
    columnName: "zone_hour_state_id",
    dataType: "STRING",
    displayName: "Event ID",
    required: true,
  },
  {
    apiName: "eventTime",
    columnName: "bucket_start",
    dataType: "TIMESTAMP",
    displayName: "Event Time",
    required: true,
  },
  {
    apiName: "zoneHourStateId",
    columnName: "zone_hour_state_id",
    dataType: "STRING",
    displayName: "Zone Hour State ID",
    required: true,
  },
  {
    apiName: "pickupLocationId",
    columnName: "pickup_location_id",
    dataType: "INTEGER",
    displayName: "Pickup Location ID",
    required: true,
  },
  {
    apiName: "pickupZoneName",
    columnName: "pickup_zone_name",
    dataType: "STRING",
    displayName: "Pickup Zone Name",
  },
  {
    apiName: "centroidLongitude",
    columnName: "centroid_longitude",
    dataType: "DOUBLE",
    displayName: "Centroid Longitude",
  },
  {
    apiName: "centroidLatitude",
    columnName: "centroid_latitude",
    dataType: "DOUBLE",
    displayName: "Centroid Latitude",
  },
  {
    apiName: "tripCount",
    columnName: "trip_count",
    dataType: "LONG",
    displayName: "Trip Count",
  },
  {
    apiName: "totalRevenue",
    columnName: "total_revenue",
    dataType: "DOUBLE",
    displayName: "Total Revenue",
  },
  {
    apiName: "demandTier",
    columnName: "demand_tier",
    dataType: "STRING",
    displayName: "Demand Tier",
  },
  {
    apiName: "operatingState",
    columnName: "operating_state",
    dataType: "STRING",
    displayName: "Operating State",
    required: true,
  },
  {
    apiName: "recommendedAction",
    columnName: "recommended_action",
    dataType: "STRING",
    displayName: "Recommended Action",
  },
];

export function buildNycTaxiOntologyDraft({
  connectionId = 1059,
  databaseType = "POSTGRESQL",
  schemaName = "nyc_taxi_final",
} = {}) {
  const context = { connectionId, databaseType, schemaName };

  return {
    actions: [
      {
        apiName: "setZonePriority",
        displayName: "Set Zone Priority",
        effectKind: "OBJECT_MODIFY",
        ownerTypeApiName: "ZoneHourState",
        parameters: [
          {
            apiName: "priority",
            dataType: "STRING",
            displayName: "Priority",
            required: true,
          },
          {
            apiName: "reason",
            dataType: "STRING",
            displayName: "Reason",
            required: true,
          },
        ],
        requiresApproval: false,
      },
      {
        apiName: "createZoneInvestigation",
        displayName: "Create Zone Investigation",
        effectKind: "OBJECT_MODIFY",
        ownerTypeApiName: "ZoneHourState",
        parameters: [
          {
            apiName: "reason",
            dataType: "STRING",
            displayName: "Reason",
            required: true,
          },
          {
            apiName: "assignee",
            dataType: "STRING",
            displayName: "Assignee",
            required: false,
          },
        ],
        requiresApproval: true,
      },
    ],
    belongToEdges: [],
    connectionId,
    databaseType,
    functions: [],
    interfaces: [],
    leadToEdges: [],
    relationPredicates: [],
    relations: [
      relation({
        apiName: "taxiZonePickupMetrics",
        displayName: "Pickup Metrics",
        foreignKeyPropertyApiName: "pickupLocationId",
        reverseApiName: "pickupZoneMetricTaxiZone",
        sourceTypeApiName: "TaxiZone",
        targetTypeApiName: "PickupZoneMetric",
      }),
      relation({
        apiName: "taxiZoneDropoffMetrics",
        displayName: "Dropoff Metrics",
        foreignKeyPropertyApiName: "dropoffLocationId",
        reverseApiName: "dropoffZoneMetricTaxiZone",
        sourceTypeApiName: "TaxiZone",
        targetTypeApiName: "DropoffZoneMetric",
      }),
      relation({
        apiName: "taxiZoneHourStates",
        displayName: "Zone Hour States",
        foreignKeyPropertyApiName: "pickupLocationId",
        reverseApiName: "zoneHourStateTaxiZone",
        sourceTypeApiName: "TaxiZone",
        targetTypeApiName: "ZoneHourState",
      }),
      relation({
        apiName: "taxiZonePaymentStates",
        displayName: "Zone Payment States",
        foreignKeyPropertyApiName: "pickupLocationId",
        reverseApiName: "zonePaymentStateTaxiZone",
        sourceTypeApiName: "TaxiZone",
        targetTypeApiName: "ZonePaymentState",
      }),
      relation({
        apiName: "taxiZonePickupFlows",
        displayName: "Pickup Flows",
        foreignKeyPropertyApiName: "pickupLocationId",
        reverseApiName: "zonePairFlowPickupZone",
        sourceTypeApiName: "TaxiZone",
        targetTypeApiName: "ZonePairFlow",
      }),
      relation({
        apiName: "taxiZoneDropoffFlows",
        displayName: "Dropoff Flows",
        foreignKeyPropertyApiName: "dropoffLocationId",
        reverseApiName: "zonePairFlowDropoffZone",
        sourceTypeApiName: "TaxiZone",
        targetTypeApiName: "ZonePairFlow",
      }),
    ],
    ruleBundles: [],
    types: [
      externalType(context, {
        apiName: "TaxiZone",
        displayName: "Taxi Zone",
        idColumn: "location_id",
        naturalLanguageAnnotation:
          "Reference NYC TLC taxi zone lookup with ontology-backed GeoJSON geometry for map object layers.",
        pluralDisplayName: "Taxi Zones",
        primaryKeyProperty: "locationId",
        properties: taxiZoneProperties,
        supportsGeospatial: true,
        supportsTimeSeries: true,
        tableName: "dim__taxi_zone",
        titleProperty: "zoneName",
        typeKind: "ENTITY",
      }),
      externalType(context, {
        apiName: "TaxiTrip",
        displayName: "Taxi Trip",
        idColumn: "trip_id",
        naturalLanguageAnnotation:
          "Atomic NYC TLC trip event from the final fact layer.",
        objectTypeApiNames: ["TaxiZone"],
        occurrenceTimePropertyApiName: "pickupAt",
        pluralDisplayName: "Taxi Trips",
        primaryKeyProperty: "tripId",
        properties: taxiTripProperties,
        subjectTypeApiNames: ["TaxiZone"],
        supportsTimeSeries: true,
        tableName: "fct__trip",
        titleProperty: "tripId",
        typeKind: "EVENT",
      }),
      externalType(context, {
        apiName: "TripVolumeBucket",
        displayName: "Trip Volume Bucket",
        idColumn: "bucket_id",
        naturalLanguageAnnotation:
          "Final-layer time-grain demand aggregate for trend and time-filter widgets.",
        pluralDisplayName: "Trip Volume Buckets",
        primaryKeyProperty: "bucketId",
        properties: tripVolumeBucketProperties,
        supportsTimeSeries: true,
        tableName: "mrt__trip_volume_timegrain",
        titleProperty: "bucketId",
        typeKind: "ENTITY",
      }),
      externalType(context, {
        apiName: "PickupZoneMetric",
        displayName: "Pickup Zone Metric",
        idColumn: "pickup_zone_metric_id",
        naturalLanguageAnnotation:
          "Final-layer pickup-zone performance aggregate used by the map, filters, and table.",
        pluralDisplayName: "Pickup Zone Metrics",
        primaryKeyProperty: "pickupZoneMetricId",
        properties: pickupZoneMetricProperties,
        tableName: "mrt__pickup_zone_metrics",
        titleProperty: "pickupZoneName",
        typeKind: "ENTITY",
      }),
      externalType(context, {
        apiName: "DropoffZoneMetric",
        displayName: "Dropoff Zone Metric",
        idColumn: "dropoff_zone_metric_id",
        naturalLanguageAnnotation:
          "Final-layer dropoff-zone demand and revenue aggregate for destination analysis.",
        pluralDisplayName: "Dropoff Zone Metrics",
        primaryKeyProperty: "dropoffZoneMetricId",
        properties: dropoffZoneMetricProperties,
        tableName: "mrt__dropoff_zone_metrics",
        titleProperty: "dropoffZoneName",
        typeKind: "ENTITY",
      }),
      externalType(context, {
        apiName: "PaymentMetric",
        displayName: "Payment Metric",
        idColumn: "payment_metric_id",
        naturalLanguageAnnotation:
          "Final-layer payment behavior aggregate for yellow and green trips.",
        pluralDisplayName: "Payment Metrics",
        primaryKeyProperty: "paymentMetricId",
        properties: paymentMetricProperties,
        tableName: "mrt__payment_metrics",
        titleProperty: "paymentTypeLabel",
        typeKind: "ENTITY",
      }),
      externalType(context, {
        apiName: "ZonePairFlow",
        displayName: "Zone Pair Flow",
        idColumn: "zone_pair_flow_id",
        naturalLanguageAnnotation:
          "Final-layer origin-destination flow surface for pickup and dropoff decision analysis.",
        pluralDisplayName: "Zone Pair Flows",
        primaryKeyProperty: "zonePairFlowId",
        properties: zonePairFlowProperties,
        tableName: "mrt__zone_pair_flow",
        titleProperty: "zonePairFlowId",
        typeKind: "ENTITY",
      }),
      externalType(context, {
        apiName: "ZoneHourState",
        displayName: "Zone Hour State",
        idColumn: "zone_hour_state_id",
        naturalLanguageAnnotation:
          "Final-layer hourly operating state for map-driven taxi supply decisions.",
        pluralDisplayName: "Zone Hour States",
        primaryKeyProperty: "zoneHourStateId",
        properties: zoneHourStateProperties,
        supportsGeospatial: true,
        supportsTimeSeries: true,
        tableName: "mrt__zone_hour_state",
        titleProperty: "pickupZoneName",
        typeKind: "ENTITY",
      }),
      externalType(context, {
        apiName: "ZonePaymentState",
        displayName: "Zone Payment State",
        idColumn: "zone_payment_state_id",
        naturalLanguageAnnotation:
          "Final-layer pickup-zone payment behavior state for payment anomaly decisions.",
        pluralDisplayName: "Zone Payment States",
        primaryKeyProperty: "zonePaymentStateId",
        properties: zonePaymentStateProperties,
        tableName: "mrt__zone_payment_state",
        titleProperty: "pickupZoneName",
        typeKind: "ENTITY",
      }),
      externalType(context, {
        apiName: "DemandShockEvent",
        displayName: "Demand Shock Event",
        idColumn: "zone_hour_state_id",
        naturalLanguageAnnotation:
          "Event view over hourly zone states where operating state changes can trigger action.",
        occurrenceTimePropertyApiName: "eventTime",
        pluralDisplayName: "Demand Shock Events",
        primaryKeyProperty: "eventId",
        properties: demandShockEventProperties,
        subjectTypeApiNames: ["TaxiZone"],
        supportsGeospatial: true,
        supportsTimeSeries: true,
        tableName: "mrt__zone_hour_state",
        titleProperty: "operatingState",
        typeKind: "EVENT",
      }),
      conceptType({
        apiName: "HighDemandZone",
        classifiesTypeApiName: "TaxiZone",
        classificationRuleLisp:
          "(exists ZoneHourState (= operatingState \"HighDemandZone\"))",
        displayName: "High Demand Zone",
        pluralDisplayName: "High Demand Zones",
      }),
      conceptType({
        apiName: "CongestedZone",
        classifiesTypeApiName: "TaxiZone",
        classificationRuleLisp:
          "(exists ZoneHourState (= operatingState \"CongestedZone\"))",
        displayName: "Congested Zone",
        pluralDisplayName: "Congested Zones",
      }),
      conceptType({
        apiName: "AirportPeakZone",
        classifiesTypeApiName: "TaxiZone",
        classificationRuleLisp:
          "(exists ZoneHourState (= operatingState \"AirportPeakZone\"))",
        displayName: "Airport Peak Zone",
        pluralDisplayName: "Airport Peak Zones",
      }),
      conceptType({
        apiName: "CashTipAnomalyZone",
        classifiesTypeApiName: "TaxiZone",
        classificationRuleLisp:
          "(exists ZonePaymentState (= paymentState \"CashTipAnomaly\"))",
        displayName: "Cash Tip Anomaly Zone",
        pluralDisplayName: "Cash Tip Anomaly Zones",
      }),
    ],
    valueTypes: [
      {
        apiName: "TaxiPaymentType",
        baseDataType: "STRING",
        constraints: [
          {
            configJson: { values: PAYMENT_VALUES },
            kind: "ENUM",
          },
        ],
        displayName: "Taxi Payment Type",
        normalizer: "LOWERCASE",
        spreadable: true,
      },
      {
        apiName: "TaxiServiceType",
        baseDataType: "STRING",
        constraints: [
          {
            configJson: { values: SERVICE_VALUES },
            kind: "ENUM",
          },
        ],
        displayName: "Taxi Service Type",
        normalizer: "LOWERCASE",
        spreadable: true,
      },
    ],
  };
}
