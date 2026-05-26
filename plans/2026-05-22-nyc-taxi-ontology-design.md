# NYC Taxi Analytics Ontology Design

Date: 2026-05-22

Status: authoritative ontology design for the NYC taxi analytics workspace. This document records the object type, concept type, event, action, and relation decisions before continuing app implementation. The current live workspace `1055` has the five core entity types deployed; this revision adds the semantic concept layer that should be reconciled into the ontology before the visualization app is considered complete.

## Source Material

- dbt project: `/Users/guilherme/Documents/metacto`
- Gsoftware runtime/API source reference: `/Users/guilherme/Documents/gsoftware`
- Required pattern guide: `/Users/guilherme/Documents/gsoftware/ontology-pattern.md`
- SPG semantic reference: `/Users/guilherme/Documents/gsoftware/ontology-semantic.md`
- Workspace: `NYC Taxi Analytics`
- Workspace id: `1055`
- Connection: `NYC Taxi Spark Thrift`
- Connection id: `1058`
- Spark schema: `nyc_taxi_final`

## Design Principles Applied

- Model business reality, not raw pipeline tables. The ontology exposes taxi trips, taxi zones, and curated analytic facts rather than every staging/final dbt artifact.
- Federate data instead of copying it. All properties use `sourceKind = EXTERNAL` and point at Spark/dbt source columns through `sourceConfig`.
- Curate properties intentionally. Pipeline metadata such as `source_month` and `source_file` is excluded from `TaxiTrip`.
- Use only user-authored relation kinds that match the real source shape. These relations are `FOREIGN_KEY` relations over Spark columns. No inferred `VALUE_TYPE`, `PROPERTY_TO_RELATION`, `CAUSAL_LINK`, or `DERIVED` relations are hand-authored.
- Model finite category domains as `CONCEPT` types where the SPG layer needs semantic classification. The scalar source properties remain on entities for dashboard filters, but the concept layer gives the ontology typed category vertices and generated `belongTo*` relations.
- Avoid dangling events. `TaxiTrip` is event-like, but it is deployed as an `ENTITY` because the current BI use case needs a row-level fact and does not define SPG event `subjectTypeIds`, `objectTypeIds`, or causal event semantics.
- Avoid action sprawl. This is read-only analytics. Dashboard filters, sorting, aggregation, and map interactions are OSDK/query behavior, not ontology actions.

## Visualization Requirements Mapping

### Trip Volume Over Time

Object type: `TripVolumeBucket`

Source: `nyc_taxi_final.mrt__trip_volume_timegrain`

Aggregation grain is explicit in the `grain` property:

- `hour`
- `day`
- `week`

The time bucket is `bucketStart`. Demand is measured by `tripCount`. Revenue context is available through `totalRevenue`, `avgFareAmount`, and `avgTotalAmount`.

Supported interactions:

- Filter by `grain` to switch hour/day/week.
- Filter by `serviceType`.
- Show trends by plotting `tripCount` over `bucketStart`.
- Mark peaks by selecting the highest `tripCount` bucket in the active grain/filter.

### Revenue by Pickup Zone

Object type: `PickupZoneMetric`

Source: `nyc_taxi_final.mrt__pickup_zone_metrics`

Top-performing zones are ranked by one of:

- `totalRevenue`
- `avgFareAmount`
- `tripCount`

Supported interactions:

- Sort descending or ascending by selected metric.
- Filter by `serviceType`.
- Search/filter by `pickupBorough`, `pickupZoneName`, or `pickupServiceZone`.
- Join to map geometry through `pickupLocationId` and the local taxi zone GeoJSON asset keyed by TLC `location_id`.

Ontology relation:

- `PickupZoneMetric` has a reverse FK-backed link to `TaxiZone` through `pickupZoneMetricTaxiZone`.
- Direct `TaxiZone -> TaxiTrip` fanout relations are intentionally omitted from the deployed visualization ontology. In local Spark they force relation derivation against the 99M-row `fct__trip` table when reading a zone, which is unnecessary for the requested dashboard and can exhaust the Spark Thrift heap.

### Payment Type Analysis

Object type: `PaymentMetric`

Source: `nyc_taxi_final.mrt__payment_metrics`

Scope: yellow and green taxi services only. The dbt mart filters to `service_type in ('yellow', 'green')` and non-null `payment_type`, because FHV and FHVHV records do not carry rider payment type in this model.

Rider behavior differs across `paymentType` and `serviceType` using:

- `tripCount`
- `totalRevenue`
- `totalTipAmount`
- `avgFareAmount`
- `avgTotalAmount`
- `avgTipRatio`

Supported interactions:

- Filter by `serviceType`.
- Compare `paymentType` rows by volume, revenue, fare, amount, and tip ratio.

## Ontology Type Inventory

### Entity Types

#### `TaxiZone`

Kind: `ENTITY`

Source: `nyc_taxi_final.dim__taxi_zone`

Primary key: `locationId`

Title property: `zoneName`

Purpose: real-world TLC taxi pickup/dropoff zone used for relation traversal, ranking, and map joins.

Properties:

| API name | Source column | Type | Required | Purpose |
| --- | --- | --- | --- | --- |
| `locationId` | `location_id` | `INTEGER` | yes | TLC location identifier and ontology key |
| `borough` | `borough` | `STRING` | yes | NYC borough or EWR |
| `zoneName` | `zone_name` | `STRING` | yes | Human-readable zone name |
| `serviceZone` | `service_zone` | `STRING` | yes | TLC service zone grouping |

#### `TaxiTrip`

Kind: `ENTITY`

Source: `nyc_taxi_final.fct__trip`

Primary key: `tripId`

Title property: `tripId`

Purpose: row-level trip fact for drilldown and relation traversal to pickup/dropoff zones.

Properties:

| API name | Source column | Type | Required | Purpose |
| --- | --- | --- | --- | --- |
| `tripId` | `trip_id` | `STRING` | yes | Stable trip identifier |
| `serviceType` | `service_type` | `STRING` | yes | Yellow, green, FHV, or FHVHV service |
| `pickupAt` | `pickup_at` | `TIMESTAMP` | yes | Pickup timestamp |
| `dropoffAt` | `dropoff_at` | `TIMESTAMP` | yes | Dropoff timestamp |
| `pickupLocationId` | `pickup_location_id` | `INTEGER` | yes | FK to pickup `TaxiZone` |
| `dropoffLocationId` | `dropoff_location_id` | `INTEGER` | yes | FK to dropoff `TaxiZone` |
| `passengerCount` | `passenger_count` | `INTEGER` | no | Passenger count where available |
| `tripDistanceMiles` | `trip_distance_miles` | `DOUBLE` | no | Trip distance |
| `tripDurationSeconds` | `trip_duration_seconds` | `LONG` | no | Trip duration |
| `fareAmount` | `fare_amount` | `DOUBLE` | no | Fare amount |
| `tipAmount` | `tip_amount` | `DOUBLE` | no | Tip amount |
| `tollsAmount` | `tolls_amount` | `DOUBLE` | no | Toll amount |
| `totalAmount` | `total_amount` | `DOUBLE` | no | Total charged amount |
| `paymentType` | `payment_type` | `STRING` | no | Rider payment type |
| `sharedTripFlag` | `shared_trip_flag` | `BOOLEAN` | no | Shared trip indicator |
| `wavFlag` | `wav_flag` | `BOOLEAN` | no | Wheelchair-accessible vehicle indicator |

Excluded source columns:

- `vendor_id`: not needed for requested visualizations.
- `dispatching_base_num`: not needed for requested visualizations.
- `source_month`: pipeline partition metadata.
- `source_file`: pipeline lineage metadata.

#### `TripVolumeBucket`

Kind: `ENTITY`

Source: `nyc_taxi_final.mrt__trip_volume_timegrain`

Primary key: `bucketId`

Title property: `bucketId`

Purpose: grain-explicit time series fact for volume trends and peak demand.

Properties:

| API name | Source column | Type | Required | Purpose |
| --- | --- | --- | --- | --- |
| `bucketId` | `bucket_id` | `STRING` | yes | Stable aggregate key |
| `grain` | `grain` | `STRING` | yes | Explicit aggregation grain: hour/day/week |
| `bucketStart` | `bucket_start` | `TIMESTAMP` | yes | Start timestamp of the bucket |
| `serviceType` | `service_type` | `STRING` | yes | Service filter |
| `tripCount` | `trip_count` | `LONG` | yes | Demand metric |
| `totalRevenue` | `total_revenue` | `DOUBLE` | no | Revenue in bucket |
| `avgFareAmount` | `avg_fare_amount` | `DOUBLE` | no | Average fare in bucket |
| `avgTotalAmount` | `avg_total_amount` | `DOUBLE` | no | Average total amount in bucket |
| `avgTripDurationSeconds` | `avg_trip_duration_seconds` | `DOUBLE` | no | Average trip duration |

#### `PickupZoneMetric`

Kind: `ENTITY`

Source: `nyc_taxi_final.mrt__pickup_zone_metrics`

Primary key: `pickupZoneMetricId`

Title property: `pickupZoneName`

Purpose: pickup-zone revenue and demand ranking fact for table and map visualizations.

Properties:

| API name | Source column | Type | Required | Purpose |
| --- | --- | --- | --- | --- |
| `pickupZoneMetricId` | `pickup_zone_metric_id` | `STRING` | yes | Stable aggregate key |
| `serviceType` | `service_type` | `STRING` | yes | Service filter |
| `pickupLocationId` | `pickup_location_id` | `INTEGER` | yes | FK to `TaxiZone` |
| `pickupBorough` | `pickup_borough` | `STRING` | yes | Borough filter |
| `pickupZoneName` | `pickup_zone_name` | `STRING` | yes | Display name |
| `pickupServiceZone` | `pickup_service_zone` | `STRING` | yes | Service zone filter |
| `tripCount` | `trip_count` | `LONG` | yes | Demand metric |
| `totalRevenue` | `total_revenue` | `DOUBLE` | no | Revenue metric |
| `avgFareAmount` | `avg_fare_amount` | `DOUBLE` | no | Fare metric |
| `avgTotalAmount` | `avg_total_amount` | `DOUBLE` | no | Total amount metric |
| `avgTripDurationSeconds` | `avg_trip_duration_seconds` | `DOUBLE` | no | Duration context |
| `avgAmountPerMile` | `avg_amount_per_mile` | `DOUBLE` | no | Efficiency/context metric |

#### `PaymentMetric`

Kind: `ENTITY`

Source: `nyc_taxi_final.mrt__payment_metrics`

Primary key: `paymentMetricId`

Title property: `paymentType`

Purpose: payment behavior comparison by service and payment type.

Properties:

| API name | Source column | Type | Required | Purpose |
| --- | --- | --- | --- | --- |
| `paymentMetricId` | `payment_metric_id` | `STRING` | yes | Stable aggregate key |
| `serviceType` | `service_type` | `STRING` | yes | Service filter |
| `paymentType` | `payment_type` | `STRING` | yes | Payment behavior category |
| `tripCount` | `trip_count` | `LONG` | yes | Demand by payment type |
| `totalRevenue` | `total_revenue` | `DOUBLE` | no | Revenue by payment type |
| `totalTipAmount` | `total_tip_amount` | `DOUBLE` | no | Total tips by payment type |
| `avgFareAmount` | `avg_fare_amount` | `DOUBLE` | no | Fare behavior |
| `avgTotalAmount` | `avg_total_amount` | `DOUBLE` | no | Total amount behavior |
| `avgTipRatio` | `avg_tip_ratio` | `DOUBLE` | no | Tipping behavior |

## Event Types

No `EVENT` types are created.

Rejected event candidate:

- `TaxiTrip` could be interpreted as an event because it has `pickupAt` and `dropoffAt`, but the current visualization scope does not model a SPG event subject/object, causal consequences, or event-specific action semantics. Creating it as an event would risk the dangling event anti-pattern described in `ontology-pattern.md`.

Temporal handling:

- `TaxiTrip` keeps timestamp properties for drilldown.
- `TripVolumeBucket` is the explicit time-series aggregate used for hour/day/week analysis.

## Concept, Standard, and Fused Types

The pattern guide treats finite category domains as concepts, not opaque string enums. The following `CONCEPT` types are therefore part of the semantic design. They classify the entity/metric rows by deriving concept instances from already-curated string properties.

Implementation notes:

- `classifiesTypeId` points at the classified `ENTITY` type.
- `classificationRuleLisp` uses the derivable concept form so the concept instance is generated from the source value.
- Gsoftware auto-generates one `belongTo<ConceptType>` relation for each concept type when the concept is created.
- The scalar properties remain present because the dashboard and OSDK map need simple filtering/sorting fields.

### Concept Type Inventory

| API name | Kind | Classifies | Concept instances | Classification rule |
| --- | --- | --- | --- | --- |
| `TaxiTripServiceType` | `CONCEPT` | `TaxiTrip` | `yellow`, `green`, `fhv`, `fhvhv` | `(derive-concept :template "{serviceType}" :slots [serviceType])` |
| `TripVolumeBucketGrain` | `CONCEPT` | `TripVolumeBucket` | `hour`, `day`, `week` | `(derive-concept :template "{grain}" :slots [grain])` |
| `TripVolumeBucketServiceType` | `CONCEPT` | `TripVolumeBucket` | `yellow`, `green`, `fhv`, `fhvhv` | `(derive-concept :template "{serviceType}" :slots [serviceType])` |
| `PickupZoneMetricServiceType` | `CONCEPT` | `PickupZoneMetric` | `yellow`, `green`, `fhv`, `fhvhv` | `(derive-concept :template "{serviceType}" :slots [serviceType])` |
| `PaymentMetricServiceType` | `CONCEPT` | `PaymentMetric` | `yellow`, `green` | `(derive-concept :template "{serviceType}" :slots [serviceType])` |
| `PaymentMetricPaymentType` | `CONCEPT` | `PaymentMetric` | `unknown`, `credit_card`, `cash`, `no_charge`, `dispute`, `voided_trip` | `(derive-concept :template "{paymentType}" :slots [paymentType])` |
| `TaxiZoneBorough` | `CONCEPT` | `TaxiZone` | `Bronx`, `Brooklyn`, `EWR`, `Manhattan`, `N/A`, `Queens`, `Staten Island`, `Unknown` | `(derive-concept :template "{borough}" :slots [borough])` |
| `TaxiZoneServiceZone` | `CONCEPT` | `TaxiZone` | `Airports`, `Boro Zone`, `EWR`, `N/A`, `Yellow Zone` | `(derive-concept :template "{serviceZone}" :slots [serviceZone])` |

Concept deployment detail:

- Direct `createOntologyType` supports `typeKind = CONCEPT`, `classifiesTypeId`, and `classificationRuleLisp`.
- The draft validator also requires `hypernymPredicate` and `hypernymClassifiesTypeApiName` for `CONCEPT` types. If concept types are added through `deployOntologyDraft`, use the entity API name as `hypernymClassifiesTypeApiName` and a non-conflicting hypernym predicate name per concept. If concept types are added through direct GraphQL type creation, `classifiesTypeId` is sufficient and Gsoftware still auto-generates the `belongTo*` relation.

No `STANDARD` types are created.

- TLC location IDs and aggregate IDs are typed scalar identifiers. There is no current regex-backed standard or normalized value type requirement.

No `FUSED` types are created.

- The design uses one Spark/dbt source of truth. There is no multi-source entity resolution problem in scope.

## Relations

The real-world direction users care about is many aggregate metric rows pointing to one taxi zone. The Java domain enum supports `MANY_TO_ONE`, but the GraphQL relation enum currently exposes `ONE_TO_ONE`, `ONE_TO_MANY`, and `MANY_TO_MANY`. To preserve semantics through the available API, the bounded aggregate relation is created from `TaxiZone` outward with `ONE_TO_MANY`, and the desired metric-to-zone link is exposed as a generated reverse relation.

All source foreign-key relations use:

- `resolutionKind = FOREIGN_KEY`
- `exclusiveSource = false`
- `exclusiveTarget = false`
- `symmetric = false`
- `transitive = false`
- `reflexive = false`

### Source Foreign-Key Relation Inventory

| Created API name | Created source -> target | Reverse API name | Effective user link | Cardinality | FK property | FK side | Functional flags |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `taxiZonePickupMetrics` | `TaxiZone -> PickupZoneMetric` | `pickupZoneMetricTaxiZone` | `PickupZoneMetric -> TaxiZone` pickup zone | `ONE_TO_MANY` | `pickupLocationId` | `to` | created relation: `functional=false`, `inverseFunctional=true`; reverse relation: `functional=true`, `inverseFunctional=false` |

Direct pickup/dropoff trip relations were researched and rejected for the visualization workspace. They are semantically true, but the current ontology relation resolver eagerly derives relation rows during `TaxiZone` reads; with `TaxiTrip` backed by `nyc_taxi_final.fct__trip`, that turns a small map-zone lookup into a large Spark scan. The requested visualizations only require aggregate marts, so `TaxiTrip` remains available as a raw fact object without zone fanout relations.

### Concept Classification Relation Inventory

These relations are generated by Gsoftware when each `CONCEPT` type is created. They should not be hand-authored as source FK relations.

| Generated API name | Source -> target | Resolution | Cardinality | Purpose |
| --- | --- | --- | --- | --- |
| `belongToTaxiTripServiceType` | `TaxiTrip -> TaxiTripServiceType` | `LINK_TABLE` | `MANY_TO_MANY` | Classify raw trips by TLC service type |
| `belongToTripVolumeBucketGrain` | `TripVolumeBucket -> TripVolumeBucketGrain` | `LINK_TABLE` | `MANY_TO_MANY` | Classify time buckets by aggregation grain |
| `belongToTripVolumeBucketServiceType` | `TripVolumeBucket -> TripVolumeBucketServiceType` | `LINK_TABLE` | `MANY_TO_MANY` | Classify time buckets by service type |
| `belongToPickupZoneMetricServiceType` | `PickupZoneMetric -> PickupZoneMetricServiceType` | `LINK_TABLE` | `MANY_TO_MANY` | Classify pickup-zone aggregates by service type |
| `belongToPaymentMetricServiceType` | `PaymentMetric -> PaymentMetricServiceType` | `LINK_TABLE` | `MANY_TO_MANY` | Classify payment aggregates by service type |
| `belongToPaymentMetricPaymentType` | `PaymentMetric -> PaymentMetricPaymentType` | `LINK_TABLE` | `MANY_TO_MANY` | Classify payment aggregates by rider payment type |
| `belongToTaxiZoneBorough` | `TaxiZone -> TaxiZoneBorough` | `LINK_TABLE` | `MANY_TO_MANY` | Classify taxi zones by borough |
| `belongToTaxiZoneServiceZone` | `TaxiZone -> TaxiZoneServiceZone` | `LINK_TABLE` | `MANY_TO_MANY` | Classify taxi zones by TLC service zone |

No relation is created for `TripVolumeBucket`.

- It represents time-window aggregation, not a stable single-column FK relation to trips.

No relation is created for `PaymentMetric`.

- It represents grouped payment behavior by payment type/service type, not an entity-to-entity foreign key.

No user-authored link-table relations are created.

- There is no source many-to-many join table needed for the requested visualizations. The only `LINK_TABLE` relations in the design are Gsoftware-generated `belongTo*` concept-classification relations.

## Actions

No ontology actions are created.

Reasoning:

- `ActionEffectKind` and writeback modes are mutation/function/workflow concepts.
- The NYC taxi analytics use case is read-only.
- Filtering by hour/day/week, sorting pickup zones, comparing payment types, selecting map regions, and finding demand peaks are dashboard/query operations, not business write actions.
- No Spark direct-source writeback action is appropriate for this dbt-fed analytics model.

## Map Visualization Boundary

The ontology intentionally does not mark `TaxiZone` as geospatial because the dbt final model contains zone identifiers and names, not polygon geometry. The map visualization should use the local NYC taxi zone GeoJSON asset and join it to ontology metrics by:

- GeoJSON `location_id`
- `TaxiZone.locationId`
- `PickupZoneMetric.pickupLocationId`

This keeps geometry as a visualization asset while the ontology remains the federated semantic model over dbt/Spark facts.

## Validation Checklist

- `TripVolumeBucket.grain` defines the aggregation grain.
- `TripVolumeBucketGrain` provides the semantic concept view of the same grain values.
- `TripVolumeBucket.bucketStart` defines the trend axis.
- `TripVolumeBucket.tripCount` defines demand and peak detection.
- `PickupZoneMetric.totalRevenue`, `avgFareAmount`, and `tripCount` support pickup-zone ranking.
- `PickupZoneMetric.pickupLocationId` resolves to `TaxiZone.locationId`.
- `PaymentMetric.paymentType` and `serviceType` support rider behavior comparison for yellow/green services.
- `PaymentMetricPaymentType` and `PaymentMetricServiceType` provide typed concept classification for payment analysis.
- No event is created without subject/object/timestamp semantics.
- No action is created for read-only BI interactions.
- No source pipeline metadata is surfaced as business ontology properties.
