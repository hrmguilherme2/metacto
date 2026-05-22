# NYC Taxi Lakehouse Analytics

This repository contains a local analytics platform for NYC Taxi and Limousine Commission Trip Record Data. It implements a medallion lakehouse with dbt transformations on Spark and Soda data quality checks.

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

## Plans

Implementation details are documented under `plans/`:

- `plans/2026-05-22-nyc-taxi-lakehouse-spec.md`
- `plans/2026-05-22-nyc-taxi-lakehouse-implementation-plan.md`
