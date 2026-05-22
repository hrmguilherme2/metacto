# NYC Taxi Lakehouse Analytics Platform Spec

Date: 2026-05-22
Status: Approved design

## Goal

Build a local, reproducible NYC Taxi and Limousine Commission Trip Record analytics platform that demonstrates a modern medallion lakehouse: raw ingestion, staged cleaning/conformance, final analytics marts, validation, and presentation-ready outputs.

The implementation must be an actual dbt project that can run locally with Docker Compose and Kubernetes. Transformations run on Apache Spark. Data quality runs through Soda using SodaCL YAML checks and the programmatic Spark DataFrame integration.

## Approved Direction

Use dbt Spark with a Spark Thrift SQL endpoint, Iceberg tables, MinIO object storage, and Polaris as the Iceberg catalog where available.

This was selected because:

- `dbt-spark` supports local Spark through a Thrift endpoint, commonly on port `10000`.
- Soda's Spark DataFrame integration is programmatic, so scans can register Spark DataFrames as temp views and run SodaCL checks against those views.
- The current local machine already has MinIO, Polaris, Postgres, and Spark Connect containers, so the platform should reuse existing services when configured instead of always creating duplicates.
- Docker Compose and Kubernetes can share the same object-storage and catalog architecture when MinIO and Polaris are first-class components.

Reference docs:

- dbt Spark local Thrift setup: https://pypi.org/project/dbt-spark/1.10.1/
- Soda Spark DataFrame scans: https://docs.soda.io/soda-documentation/soda-v3/data-source-reference/connect-spark
- Spark on Kubernetes: https://spark.apache.org/docs/3.5.6/running-on-kubernetes.html

## Existing Repository Context

The repository currently contains:

- `raw_parquet/`: local NYC TLC Parquet input files.
- `dbt_omop_rxn_gold/`: reference dbt project with source, staging, and gold patterns.
- `CLAUDE.md`: project guidance describing medallion architecture and dbt conventions.

The repository does not currently contain Docker Compose or Kubernetes manifests.

Observed local Docker infrastructure:

- `server-minio-1`: MinIO on host ports `9000` and `9001`.
- `server-polaris-1`: Polaris on host ports `8181` and `8182`.
- `server-postgres-1`: Postgres on host port `5432`.
- `server-spark-connect-server-1`: Spark Connect on host port `15002`.

Observed Kubernetes context:

- Current context: `docker-desktop`.
- Existing namespaces: `spark`, `spark-batch-test`, and standard system namespaces.
- No active Spark services were present in the `spark` namespace at inspection time.

The implementation must therefore be able to run in two modes:

- Reuse mode: point to existing MinIO, Polaris, and supporting services.
- Self-contained mode: create missing services through project-owned Compose or Kubernetes manifests.

## Source Data

The assigned dataset is NYC TLC Trip Record Data already present under `raw_parquet/`.

Input files:

- Yellow taxi trips: `yellow_tripdata_2026-01.parquet` through `yellow_tripdata_2026-04.parquet`.
- Green taxi trips: `green_tripdata_2026-01.parquet` through `green_tripdata_2026-04.parquet`.
- FHV trips: `fhv_tripdata_2026-01.parquet` through `fhv_tripdata_2026-03.parquet`.
- HVFHV trips: `fhvhv_tripdata_2026-01.parquet` through `fhvhv_tripdata_2026-04.parquet`.

The platform must not mutate these local source files. It must copy or upload them into the lakehouse raw zone.

## Lakehouse Storage Architecture

Object storage uses MinIO with S3-compatible paths.

Default bucket layout:

- `s3a://nyc-taxi-lakehouse/raw/`: immutable source-aligned files.
- `s3a://nyc-taxi-lakehouse/stage/`: cleaned and conformed Iceberg tables.
- `s3a://nyc-taxi-lakehouse/final/`: analytics-ready Iceberg tables and marts.
- `s3a://nyc-taxi-lakehouse/dbt-artifacts/`: dbt logs, target artifacts, and docs artifacts when exported.
- `s3a://nyc-taxi-lakehouse/soda-artifacts/`: Soda logs, failed-row samples, and scan reports.

Catalog:

- Preferred: Polaris Iceberg REST catalog.
- Fallback for purely local development: Spark SQL catalog configuration that still writes tables to MinIO.

The raw zone is file-oriented and source-aligned. Stage and final zones are table-oriented and should be written as Iceberg tables.

## Runtime Architecture

### Docker Compose

Compose must provide a local path to run the whole platform.

Services:

- `minio`: object store, optional if `USE_EXISTING_MINIO=true`.
- `minio-bootstrap`: creates buckets and uploads `raw_parquet/` into `raw/`.
- `polaris`: Iceberg catalog, optional if `USE_EXISTING_POLARIS=true`.
- `spark-thrift`: Spark SQL endpoint for dbt on port `10000`.
- `dbt-runner`: image with dbt project and `dbt-spark`.
- `soda-runner`: image with PySpark, Soda Spark packages, SodaCL, and scan runner.

The default Compose network should not conflict with the existing `server_default` network. Reuse mode may attach to an external network through an environment variable such as `EXTERNAL_DOCKER_NETWORK=server_default`.

### Kubernetes

Kubernetes manifests must mirror the Compose architecture.

Resources:

- Namespace, default `nyc-taxi`.
- ConfigMaps for Spark/dbt/Soda configuration.
- Secrets for MinIO and Polaris credentials.
- MinIO Deployment and Service, optional.
- Polaris Deployment and Service, optional.
- Spark Thrift Deployment and Service.
- `raw-loader` Job to copy local or mounted Parquet files into MinIO.
- `dbt-build` Job to run `dbt deps`, `dbt parse`, and `dbt build`.
- `soda-scan` Job to run programmatic Soda scans.

Kubernetes reuse mode must allow pointing to existing services with env vars instead of creating new MinIO or Polaris resources.

## Project Structure

Create a root-level dbt project separate from the reference OMOP project.

Planned structure:

```text
nyc_taxi_analytics/
  dbt_project.yml
  packages.yml
  profiles.yml
  README.md
  models/
    sources.yml
    raw/
      raw__yellow_trip.sql
      raw__green_trip.sql
      raw__fhv_trip.sql
      raw__fhvhv_trip.sql
      schema.yml
    stage/
      stg__yellow_trip.sql
      stg__green_trip.sql
      stg__fhv_trip.sql
      stg__fhvhv_trip.sql
      stg__trip.sql
      schema.yml
    final/
      fct__trip.sql
      mrt__daily_service_metrics.sql
      mrt__location_pair_metrics.sql
      mrt__payment_metrics.sql
      schema.yml
  macros/
    generate_trip_id.sql
    standardize_payment_type.sql
  tests/
    generic/
      test__non_negative.sql
      test__timestamp_order.sql
soda/
  checks/
    raw_checks.yml
    stage_checks.yml
    final_checks.yml
  run_soda_scan.py
  sampler.py
  README.md
infra/
  docker/
    docker-compose.yml
    Dockerfile.dbt
    Dockerfile.spark
    Dockerfile.soda
    env.example
  kubernetes/
    namespace.yaml
    configmap.yaml
    secret.example.yaml
    minio.yaml
    polaris.yaml
    spark-thrift.yaml
    raw-loader-job.yaml
    dbt-build-job.yaml
    soda-scan-job.yaml
scripts/
  load_raw_to_minio.py
  run_compose_pipeline.sh
  run_kubernetes_pipeline.sh
plans/
  2026-05-22-nyc-taxi-lakehouse-spec.md
```

## dbt Layer Design

The dbt project follows the requested layer names: raw, stage, final.

### Raw Layer

Purpose: source-aligned, minimal transformation, one model per TLC service type.

Models:

- `raw__yellow_trip`
- `raw__green_trip`
- `raw__fhv_trip`
- `raw__fhvhv_trip`

Rules:

- Preserve source columns where possible.
- Add metadata columns:
  - `source_file`
  - `service_type`
  - `source_month`
  - `ingested_at`
- Do not apply business filters except malformed file/path exclusion.
- Raw models should read from MinIO raw paths, not from local `raw_parquet/`.

### Stage Layer

Purpose: clean, type, normalize, deduplicate, and conform service-specific records.

Service-specific stage models:

- `stg__yellow_trip`
- `stg__green_trip`
- `stg__fhv_trip`
- `stg__fhvhv_trip`

Conformed model:

- `stg__trip`

Standard conformed columns:

- `trip_id`
- `service_type`
- `vendor_id`
- `dispatching_base_num`
- `pickup_at`
- `dropoff_at`
- `pickup_location_id`
- `dropoff_location_id`
- `passenger_count`
- `trip_distance_miles`
- `trip_duration_seconds`
- `fare_amount`
- `tip_amount`
- `tolls_amount`
- `total_amount`
- `payment_type`
- `shared_trip_flag`
- `wav_flag`
- `source_month`
- `source_file`

Stage rules:

- Standardize column casing and naming.
- Normalize pickup/dropoff timestamp columns across yellow, green, FHV, and HVFHV sources.
- Calculate duration in seconds from timestamps when source duration is absent.
- Use HVFHV `trip_time` where appropriate, but still validate against pickup/dropoff timestamps.
- Normalize missing numeric values to null, not zero, unless zero is a meaningful source value.
- Remove records with impossible core facts from the conformed model:
  - missing pickup/dropoff timestamps
  - dropoff before pickup
  - missing pickup or dropoff location
- Keep service-specific models broad enough for auditability.
- Keep conformed `stg__trip` focused on cross-service analytical grain.

### Final Layer

Purpose: business-facing marts that consume only stage models.

Models:

- `fct__trip`: one row per conformed trip.
- `mrt__daily_service_metrics`: daily metrics by service type.
- `mrt__location_pair_metrics`: pickup/dropoff pair metrics by service type.
- `mrt__payment_metrics`: payment behavior metrics for taxi services with payment fields.

Final rules:

- Final models may only reference `stage` models.
- No final model may reference raw models or raw paths.
- Final models use business-friendly column names and documented grains.
- Aggregates should include enough metrics to demonstrate analytics value:
  - trip count
  - passenger count
  - total distance
  - total fare
  - total tips
  - total amount
  - average trip duration
  - average speed
  - average fare per mile

## dbt Documentation and Tests

Each model must have a YAML description.

Core tests:

- Primary keys:
  - `fct__trip.trip_id`: `not_null`, `unique`.
- Required conformed fields:
  - `service_type`: `not_null`, accepted values `yellow`, `green`, `fhv`, `fhvhv`.
  - `pickup_at`: `not_null`.
  - `dropoff_at`: `not_null`.
  - `pickup_location_id`: `not_null`.
  - `dropoff_location_id`: `not_null`.
- Generic custom tests:
  - `test__non_negative` for distances, durations, fares where negative values are invalid.
  - `test__timestamp_order` for pickup/dropoff ordering.
- Relationships:
  - Final marts should relate back to `fct__trip` dimensions where practical.

## Soda Data Quality Design

Soda checks live in YAML under `soda/checks/`.

Soda must run through Python because Spark DataFrame scans require a Spark session and temp views.

Runner behavior:

1. Create or connect to a Spark session with S3A and Iceberg/Polaris config.
2. Load raw, stage, and final tables into Spark DataFrames.
3. Register DataFrames as temp views with names matching SodaCL datasets.
4. Execute Soda scans with `Scan.add_spark_session(...)`.
5. Write scan logs and failed-row samples under `soda-artifacts`.

Required quality dimensions:

- Completeness:
  - pickup/dropoff timestamps are present in stage/final trip datasets.
  - location IDs are present for conformed trips.
  - `service_type` is present.
- Validity:
  - `service_type` belongs to the approved values.
  - payment types are valid where available.
  - location IDs are positive numeric identifiers.
- Consistency:
  - pickup timestamp is before or equal to dropoff timestamp.
  - duration derived from timestamps is compatible with source duration when present.
- Reasonableness:
  - trip distance is non-negative.
  - fare and total amounts are within configured bounds.
  - average speed is within configured operating limits.
- Uniqueness:
  - final trip IDs are unique.
  - duplicate percentage for source natural keys stays below a configured threshold.
- Freshness/currentness:
  - source months match the expected 2026-01 through 2026-04 assignment range.
- Reconciliation:
  - final trip count should not exceed conformed stage trip count.
  - raw-to-stage drop counts should be reported.

Soda sampler:

- Implement a custom sampler that writes failed-row samples as CSV.
- Include failed check name as the first column.
- Store outputs in `soda-artifacts/samples/`.

## Configuration Contract

Use environment variables for runtime portability.

Core variables:

- `NYC_TAXI_BUCKET=nyc-taxi-lakehouse`
- `MINIO_ENDPOINT=http://minio:9000`
- `MINIO_ACCESS_KEY=minioadmin`
- `MINIO_SECRET_KEY=minioadmin`
- `AWS_REGION=us-east-1`
- `POLARIS_ENDPOINT=http://polaris:8181`
- `POLARIS_REALM=gsoftware`
- `SPARK_THRIFT_HOST=spark-thrift`
- `SPARK_THRIFT_PORT=10000`
- `DBT_PROFILES_DIR=/app/nyc_taxi_analytics`
- `DBT_TARGET=local`
- `USE_EXISTING_MINIO=false`
- `USE_EXISTING_POLARIS=false`

Docker reuse variables:

- `EXTERNAL_DOCKER_NETWORK=server_default`
- `EXISTING_MINIO_ENDPOINT=http://minio:9000`
- `EXISTING_POLARIS_ENDPOINT=http://polaris:8181`

Kubernetes reuse variables:

- `EXISTING_MINIO_SERVICE`
- `EXISTING_POLARIS_SERVICE`
- `NYC_TAXI_NAMESPACE=nyc-taxi`

## Error Handling

Pipeline scripts must fail fast and print actionable context.

Expected handling:

- Missing raw files: stop before dbt and report the missing pattern.
- MinIO unavailable: stop with endpoint and credential context, without printing secrets.
- Spark Thrift unavailable: retry for a bounded period, then fail.
- dbt compile failure: surface dbt logs and leave artifacts available.
- Soda failures: write the report and samples, then exit non-zero if any check fails at failure severity.

## Local Execution Contract

Expected Docker Compose flow:

```bash
cp infra/docker/env.example .env
docker compose -f infra/docker/docker-compose.yml up -d minio polaris spark-thrift
docker compose -f infra/docker/docker-compose.yml run --rm minio-bootstrap
docker compose -f infra/docker/docker-compose.yml run --rm dbt-runner dbt build
docker compose -f infra/docker/docker-compose.yml run --rm soda-runner python /app/soda/run_soda_scan.py
```

Expected Kubernetes flow:

```bash
kubectl apply -f infra/kubernetes/namespace.yaml
kubectl apply -f infra/kubernetes/configmap.yaml
kubectl apply -f infra/kubernetes/secret.example.yaml
kubectl apply -f infra/kubernetes/
kubectl -n nyc-taxi wait --for=condition=complete job/raw-loader --timeout=20m
kubectl -n nyc-taxi wait --for=condition=complete job/dbt-build --timeout=30m
kubectl -n nyc-taxi wait --for=condition=complete job/soda-scan --timeout=20m
```

The implementation can refine exact commands, but the contract must remain: bootstrap raw data, build dbt models, run Soda validation.

## Presentation Outputs

The platform should produce analytics-ready final models that can be queried through Spark SQL.

Minimum useful outputs:

- Daily trips and revenue by service type.
- Location-pair demand and fare metrics.
- Payment behavior for yellow and green taxis.
- Data quality report with pass/fail/warn checks and failed-row samples.

The README must explain how to inspect these outputs using dbt docs, Spark SQL, or exported artifacts.

## Acceptance Criteria

The implementation is complete when:

- A root-level dbt project exists for NYC Taxi analytics.
- Docker Compose can run the platform locally.
- Kubernetes manifests can run the same logical pipeline locally on Docker Desktop Kubernetes.
- Raw files are loaded into MinIO without mutating `raw_parquet/`.
- dbt raw, stage, and final layers compile and build against Spark.
- Final models consume only stage models.
- Soda scans run programmatically against Spark DataFrames/temp views.
- Soda logs and failed-row samples are persisted.
- Project README documents Compose and Kubernetes usage.
- Verification commands are documented and run successfully, or any environmental blocker is recorded.

## Implementation Notes

- Prefer reusing the existing `server-minio-1`, `server-polaris-1`, and Docker network when configured.
- Add a Spark Thrift endpoint even if Spark Connect is already running, because dbt Spark local operation is Thrift-based.
- Avoid writing final marts directly from raw models.
- Keep raw models thin and source-aligned.
- Keep stage transformations deterministic and reviewable.
- Keep final models business-facing and easy to query.
- Keep generated data, local warehouses, artifacts, and large copied files out of git.

