# NYC Taxi Lakehouse Analytics

## Overview

NYC Taxi Analytics empowers operations teams to streamline taxi-fleet decisions,
enhance demand forecasting, and potentially reduce operational blind spots by
intelligently transforming high-volume TLC trip records into curated business
signals. Using a medallion lakehouse and an ontology layer, this platform
surfaces zone-level operational improvements and executes investigation actions
while maintaining human-in-the-loop on complex decisions.

Operations teams often struggle with improving zone-level service due to the
volume and update frequency of trip records — making manual scenario testing
across yellow, green, FHV, and HVFHV services strenuous and unreliable.
Improving these processes typically involves complicated business logic
(demand tiering, operating-state classification, payment-anomaly detection)
that is difficult to encode into ad-hoc SQL alone.

Given the large downstream impact of zone-level process changes (driver
incentives, investigation queues, priority overrides), there needs to be
accessible and configurable guardrails (dbt tests, Soda Core checks),
granular and traceable audits (dbt docs lineage, Postgres mirror), and
justifications on decisions made (ontology action reasons captured on
`createZoneInvestigation` and `setZonePriority`).

This application includes components to address common pain points and
streamline operational analytics — impacting KPIs such as cost per active
zone-hour, demand-shock response time, and payment anomaly detection rate.

### Key Features

- **Efficient Trip-Log Mining**: Rapidly extract value from raw TLC parquet
  logs to uncover hidden inefficiencies across zones, hours, and service
  types — enabling root-cause analysis through `TaxiZone`-anchored
  visualizations and a customizable, user-friendly mining experience powered
  by `mrt__zone_hour_state`, `mrt__zone_pair_flow`, and
  `mrt__trip_volume_timegrain`.

- **Intelligent Task Automation**: Deploy ontology actions
  (`createZoneInvestigation`, `setZonePriority`) to autonomously surface and
  route zone-level operational tasks to operators, effectively scaling
  operations and reducing errors — while operators stay focused on the
  highest-impact zones flagged by `DemandShockEvent`.

- **Continuous Process Improvement**: Analyze trip logs from yellow, green,
  FHV, and HVFHV source systems to identify bottlenecks, compute
  performance metrics (`avg_tip_ratio`, `avg_amount_per_mile`, `demand_tier`,
  `operating_state`), and optimize service through data-driven corrective
  actions that propagate from the dbt final layer into the Ontology.

![NYC Taxi Lakehouse Analytics](assets/image.png)

## Implementation

The platform is organized as five sequential stages — **Dataset → Pipeline →
Ontology → Function · Application** — that mirror the implementation cards
shown in the reference workspaces. The diagram below is laid out
**right → left**: upstream stages (Dataset) sit on the right, and downstream
consumers (Function, Application) sit on the left.


![NYC Taxi Lakehouse Analytics](assets/application.png)

| Stage | Implements |
|---|---|
| **Dataset** | Static TLC parquet (`raw_parquet/yellow,green,fhv,fhvhv_tripdata_*.parquet`) plus zone reference assets (`taxi_zone_lookup.csv`, `taxi_zones.geojson`) loaded into MinIO under `s3://nyc-taxi-lakehouse/raw/`. |
| **Pipeline** | `nyc_taxi_analytics` dbt project on Spark Thrift — `raw` (views) → `stage` (views) → `final` (Parquet marts). Quality gates via dbt tests and 51 SodaCL checks. `publish_final_to_postgres` macro mirrors the final layer. |
| **Ontology** | 9 entity types, 1 event type (`DemandShockEvent`), 2 value types, and FK-backed relations federated over `nyc_taxi_final`. `TaxiZone` exposes `tripCountSeries` and `totalRevenueSeries` timeseries. |
| **Function** | Derived properties — `service_type_label`, `payment_type_label`, `demand_tier`, `operating_state`, `recommended_action`, and economics rollups — materialized in the final layer for the Ontology to expose. |
| **Application** | NYC Taxi Operations Workspace (choropleth, demand time series, OD pairs, payment analytics) and the Zone Investigation Workflow driven by `createZoneInvestigation` / `setZonePriority` ontology actions. |

---

## Architecture

Data flow:

```text
raw_parquet/ -> MinIO raw/ -> dbt raw -> dbt stage -> dbt final -> Soda quality reports
```

Runtime services:

- MinIO stores raw files, Spark tables, dbt artifacts, and Soda artifacts.
- Spark Thrift exposes Spark SQL to `dbt-spark`.
- Polaris is included as the preferred Iceberg catalog service when available.
- dbt builds the raw, stage, and final layers.
- Soda runs Spark DataFrame checks against temp views registered from raw lake paths and dbt-built final marts.

The dbt project lives in `nyc_taxi_analytics/`.

## Data Layers

- `raw`: source-aligned models for yellow, green, FHV, and HVFHV Parquet files.
- `stage`: cleaned and conformed trip models, including `stg__trip`.
- `final`: analytics models including `fct__trip`, `mrt__daily_service_metrics`, `mrt__location_pair_metrics`, and `mrt__payment_metrics`.

Final models only consume stage models. They do not read raw paths directly.
The large raw, stage, and `fct__trip` relations are views to keep local runs bounded; final aggregate marts are Parquet-backed tables.

## Local Dependencies

Use Python 3.11 for local checks. The base machine Python may be newer than Soda supports, so create or use a Python 3.11 environment.

```bash
/opt/miniconda3/envs/End2End-Data-Pipeline-main/bin/python -m venv .venv
.venv/bin/python -m pip install -e .
```

Verify local contracts:

```bash
.venv/bin/python -m pytest -q
cd nyc_taxi_analytics
/Users/guilherme/Documents/metacto/.venv/bin/dbt parse --profiles-dir . --target local
```

## dbt Project Lifecycle

The committed dbt project is `nyc_taxi_analytics/`. It follows the scaffold produced by `dbt init`, with project-specific models, tests, macros, profiles, and docs added for the NYC Taxi lakehouse. Do not run `dbt init nyc_taxi_analytics` over the committed directory unless you intend to replace the project scaffold.

Use this non-destructive init check when validating a fresh dbt install:

```bash
mkdir -p /private/tmp/dbt-init-check
cd /private/tmp/dbt-init-check
/Users/guilherme/Documents/metacto/.venv/bin/dbt init nyc_taxi_init_check --skip-profile-setup --profiles-dir /private/tmp/dbt-init-check-profiles
```

Use these commands from `nyc_taxi_analytics/` to validate and operate the project against Spark Thrift:

```bash
/Users/guilherme/Documents/metacto/.venv/bin/dbt debug --profiles-dir . --target local
/Users/guilherme/Documents/metacto/.venv/bin/dbt run --profiles-dir . --target local
/Users/guilherme/Documents/metacto/.venv/bin/dbt test --profiles-dir . --target local
/Users/guilherme/Documents/metacto/.venv/bin/dbt build --profiles-dir . --target local
/Users/guilherme/Documents/metacto/.venv/bin/dbt docs generate --profiles-dir . --target local
/Users/guilherme/Documents/metacto/.venv/bin/dbt docs serve --profiles-dir . --target local --host 0.0.0.0 --port 8080
```

## Raw Profiling

Profile Parquet metadata without scanning the full dataset:

```bash
.venv/bin/python scripts/profile_raw_parquet.py --raw-dir raw_parquet
```

Preview MinIO upload keys without uploading:

```bash
.venv/bin/python scripts/load_raw_to_minio.py --raw-dir raw_parquet --dry-run
```

## Docker Compose

Render and validate Compose:

```bash
docker compose -f infra/docker/docker-compose.yml config
```

Run the local pipeline:

```bash
cp infra/docker/env.example .env
scripts/run_compose_pipeline.sh
```

The script starts MinIO, Polaris, and Spark Thrift, uploads `raw_parquet/` into MinIO, runs `dbt build`, and runs Soda.
The dbt lifecycle inside the script is explicit: `dbt debug`, `dbt run`, `dbt test`, `dbt build`, and `dbt docs generate`.
Soda uses Spark approximate distinct metrics for trip-id uniqueness and exposes memory/shuffle tuning through `SODA_SPARK_*` values in `infra/docker/env.example`.

Default host ports intentionally avoid common existing services:

- MinIO API: `19000`
- MinIO console: `19001`
- Polaris API: `18181`
- Polaris management: `18182`
- Spark Thrift: `11000`
- Spark UI: `14040`

Inside Compose, services still use `minio:9000`, `polaris:8181`, and `spark-thrift:10000`.

To reuse an existing Docker network such as `server_default`, set:

```bash
EXTERNAL_DOCKER_NETWORK=server_default
```

## Kubernetes

Validate manifests without creating resources:

```bash
kubectl apply --dry-run=client -f infra/kubernetes/
```

Run the Kubernetes pipeline on Docker Desktop Kubernetes:

```bash
scripts/run_kubernetes_pipeline.sh
```

The Kubernetes raw loader uses a Docker Desktop `hostPath` for:

```text
/Users/guilherme/Documents/metacto/raw_parquet
```

Adjust `infra/kubernetes/configmap.yaml` and `raw-loader-job.yaml` if the repository path changes.

## Phase Queries

After dbt builds, query expected phase outputs through Spark SQL or dbt-connected clients:

```sql
select service_type, count(*) as trips
from nyc_taxi_stage.stg__trip
group by service_type;

select service_date, service_type, trip_count, total_amount
from nyc_taxi_final.mrt__daily_service_metrics
order by service_date, service_type;

select service_type, pickup_location_id, dropoff_location_id, trip_count
from nyc_taxi_final.mrt__location_pair_metrics
order by trip_count desc;
```

## Soda

Soda checks are under `soda/checks/`.

Run after dbt build:

```bash
.venv/bin/python soda/run_soda_scan.py --checks-dir soda/checks --artifacts-dir soda-artifacts
```

For local Docker runs, tune Soda Spark with:

```bash
SODA_SPARK_MASTER=local[4]
SODA_SPARK_DRIVER_MEMORY=6g
SODA_SPARK_EXECUTOR_MEMORY=6g
SODA_SPARK_SQL_SHUFFLE_PARTITIONS=64
```

Expected artifacts:

- `soda-artifacts/soda_scan.log`
- `soda-artifacts/samples/*.csv`
