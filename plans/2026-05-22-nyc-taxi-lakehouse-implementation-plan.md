# NYC Taxi Lakehouse Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the approved dbt Spark + Soda + MinIO/Polaris NYC Taxi lakehouse with Docker Compose and Kubernetes runtimes.

**Architecture:** The implementation creates a root-level dbt project named `nyc_taxi_analytics` with raw, stage, and final medallion layers. Spark Thrift serves dbt SQL transformations, MinIO stores raw files and lakehouse tables, Polaris is the preferred Iceberg catalog, and Soda runs programmatic Spark DataFrame scans against raw/stage/final views.

**Tech Stack:** Python 3.11+, pytest, pyarrow, PySpark, dbt-core, dbt-spark, Soda Spark DataFrame integration, Apache Spark 3.5.x, MinIO, Polaris, Docker Compose, Kubernetes.

---

## File Structure

- Create `pyproject.toml` for local test configuration and dependencies.
- Create `tests/test_raw_parquet_contract.py` to assert the assigned Parquet schemas and file inventory.
- Create `tests/test_taxi_contracts.py` to drive the shared contract/helper module with TDD.
- Create `scripts/nyc_taxi_contracts.py` for service metadata, expected schemas, S3 paths, and conformed column contracts.
- Create `scripts/profile_raw_parquet.py` to query Parquet metadata and small samples for the raw phase.
- Create `scripts/load_raw_to_minio.py` to load local Parquet files into MinIO raw paths.
- Create `scripts/run_compose_pipeline.sh` and `scripts/run_kubernetes_pipeline.sh` for reproducible local execution.
- Create `nyc_taxi_analytics/` dbt project with raw, stage, and final models.
- Create `soda/` checks, runner, and sampler.
- Create `infra/docker/` Compose runtime and container build files.
- Create `infra/kubernetes/` manifests mirroring the Compose runtime.
- Update root `README.md` with run instructions and expected phase queries.
- Update `.gitignore` to exclude generated warehouses, artifacts, caches, and local data outputs.

## Task 1: Raw Parquet Contract Tests

**Files:**
- Create: `pyproject.toml`
- Create: `tests/test_raw_parquet_contract.py`

- [x] **Step 1: Write failing tests for raw file inventory and schemas**

```python
from pathlib import Path

import pyarrow.parquet as pq


RAW_DIR = Path("raw_parquet")


EXPECTED_FILES = {
    "yellow": {
        "count": 4,
        "columns": [
            "VendorID",
            "tpep_pickup_datetime",
            "tpep_dropoff_datetime",
            "passenger_count",
            "trip_distance",
            "RatecodeID",
            "store_and_fwd_flag",
            "PULocationID",
            "DOLocationID",
            "payment_type",
            "fare_amount",
            "extra",
            "mta_tax",
            "tip_amount",
            "tolls_amount",
            "improvement_surcharge",
            "total_amount",
            "congestion_surcharge",
            "Airport_fee",
            "cbd_congestion_fee",
        ],
    },
    "green": {
        "count": 4,
        "columns": [
            "VendorID",
            "lpep_pickup_datetime",
            "lpep_dropoff_datetime",
            "store_and_fwd_flag",
            "RatecodeID",
            "PULocationID",
            "DOLocationID",
            "passenger_count",
            "trip_distance",
            "fare_amount",
            "extra",
            "mta_tax",
            "tip_amount",
            "tolls_amount",
            "ehail_fee",
            "improvement_surcharge",
            "total_amount",
            "payment_type",
            "trip_type",
            "congestion_surcharge",
            "cbd_congestion_fee",
        ],
    },
    "fhv": {
        "count": 3,
        "columns": [
            "dispatching_base_num",
            "pickup_datetime",
            "dropOff_datetime",
            "PUlocationID",
            "DOlocationID",
            "SR_Flag",
            "Affiliated_base_number",
        ],
    },
    "fhvhv": {
        "count": 4,
        "columns": [
            "hvfhs_license_num",
            "dispatching_base_num",
            "originating_base_num",
            "request_datetime",
            "on_scene_datetime",
            "pickup_datetime",
            "dropoff_datetime",
            "PULocationID",
            "DOLocationID",
            "trip_miles",
            "trip_time",
            "base_passenger_fare",
            "tolls",
            "bcf",
            "sales_tax",
            "congestion_surcharge",
            "airport_fee",
            "tips",
            "driver_pay",
            "shared_request_flag",
            "shared_match_flag",
            "access_a_ride_flag",
            "wav_request_flag",
            "wav_match_flag",
            "cbd_congestion_fee",
        ],
    },
}


def files_for(service: str) -> list[Path]:
    if service == "fhvhv":
        return sorted(RAW_DIR.glob("fhvhv_tripdata_2026-*.parquet"))
    return sorted(RAW_DIR.glob(f"{service}_tripdata_2026-*.parquet"))


def test_assigned_raw_files_are_present():
    for service, contract in EXPECTED_FILES.items():
        assert len(files_for(service)) == contract["count"]


def test_raw_file_schemas_match_expected_columns():
    for service, contract in EXPECTED_FILES.items():
        for parquet_file in files_for(service):
            schema_names = pq.ParquetFile(parquet_file).schema_arrow.names
            assert schema_names == contract["columns"]
```

- [x] **Step 2: Run tests to verify they fail before test config exists**

Run: `python3 -m pytest tests/test_raw_parquet_contract.py -q`

Expected: FAIL because pytest project configuration/dependencies are not declared yet or because the test file is newly added and drives the expected schema contract.

- [x] **Step 3: Add minimal pytest configuration**

```toml
[project]
name = "metacto-nyc-taxi-lakehouse"
version = "0.1.0"
requires-python = ">=3.11,<3.12"
dependencies = [
  "pyarrow>=16,<20",
  "pandas>=2.2,<3",
  "pytest>=8,<9",
  "pyyaml>=6,<7",
]

[tool.pytest.ini_options]
testpaths = ["tests"]
pythonpath = ["."]
addopts = "-q"
```

- [x] **Step 4: Run raw contract tests to verify they pass**

Run: `python3 -m pytest tests/test_raw_parquet_contract.py -q`

Expected: PASS.

## Task 2: Shared Taxi Contracts

**Files:**
- Create: `tests/test_taxi_contracts.py`
- Create: `scripts/nyc_taxi_contracts.py`

- [x] **Step 1: Write failing tests for service metadata and conformed schema**

```python
from scripts.nyc_taxi_contracts import (
    CONFORMED_TRIP_COLUMNS,
    SERVICE_SPECS,
    infer_service,
    raw_s3_prefix,
)


def test_infer_service_uses_specific_fhvhv_prefix_before_fhv():
    assert infer_service("fhvhv_tripdata_2026-04.parquet") == "fhvhv"
    assert infer_service("fhv_tripdata_2026-03.parquet") == "fhv"


def test_each_service_has_raw_glob_and_source_month_regex():
    assert SERVICE_SPECS["yellow"].raw_glob == "yellow_tripdata_2026-*.parquet"
    assert SERVICE_SPECS["green"].pickup_column == "lpep_pickup_datetime"
    assert SERVICE_SPECS["fhv"].dropoff_column == "dropOff_datetime"
    assert SERVICE_SPECS["fhvhv"].distance_column == "trip_miles"


def test_raw_s3_prefix_is_service_scoped():
    assert raw_s3_prefix("nyc-taxi-lakehouse", "yellow") == "s3a://nyc-taxi-lakehouse/raw/yellow/"


def test_conformed_trip_columns_are_ordered_for_dbt_and_soda():
    assert CONFORMED_TRIP_COLUMNS[:5] == [
        "trip_id",
        "service_type",
        "vendor_id",
        "dispatching_base_num",
        "pickup_at",
    ]
    assert CONFORMED_TRIP_COLUMNS[-2:] == ["source_month", "source_file"]
```

- [x] **Step 2: Run tests to verify red**

Run: `python3 -m pytest tests/test_taxi_contracts.py -q`

Expected: FAIL with `ModuleNotFoundError: No module named 'scripts.nyc_taxi_contracts'`.

- [x] **Step 3: Implement minimal contract module**

Create `scripts/nyc_taxi_contracts.py` with a frozen `ServiceSpec` dataclass, `SERVICE_SPECS`, `CONFORMED_TRIP_COLUMNS`, `infer_service()`, and `raw_s3_prefix()`.

- [x] **Step 4: Run tests to verify green**

Run: `python3 -m pytest tests/test_taxi_contracts.py -q`

Expected: PASS.

## Task 3: Raw Profiling and Loader Utilities

**Files:**
- Create: `tests/test_profile_and_loader.py`
- Create: `scripts/profile_raw_parquet.py`
- Create: `scripts/load_raw_to_minio.py`

- [x] **Step 1: Write failing tests for metadata profiling and object key generation**

```python
from pathlib import Path

from scripts.load_raw_to_minio import object_key_for_raw_file
from scripts.profile_raw_parquet import build_file_profile


def test_object_key_for_raw_file_keeps_service_and_filename():
    path = Path("raw_parquet/yellow_tripdata_2026-01.parquet")
    assert object_key_for_raw_file(path) == "raw/yellow/yellow_tripdata_2026-01.parquet"


def test_build_file_profile_reads_schema_without_full_scan():
    profile = build_file_profile(Path("raw_parquet/green_tripdata_2026-01.parquet"))
    assert profile["service"] == "green"
    assert profile["rows"] > 0
    assert "lpep_pickup_datetime" in profile["columns"]
```

- [x] **Step 2: Run tests to verify red**

Run: `python3 -m pytest tests/test_profile_and_loader.py -q`

Expected: FAIL because the profiling and loader modules do not exist.

- [x] **Step 3: Implement utilities**

`profile_raw_parquet.py` must read Parquet metadata with pyarrow, summarize row counts, schema, row groups, and min/max/null stats for configured key columns.

`load_raw_to_minio.py` must support:

- dry-run mode for tests and local validation
- configurable endpoint, bucket, access key, secret key, and raw directory
- key format `raw/<service>/<filename>`
- no mutation of `raw_parquet/`

- [x] **Step 4: Run tests to verify green**

Run: `python3 -m pytest tests/test_profile_and_loader.py -q`

Expected: PASS.

## Task 4: dbt Project and Transformation SQL

**Files:**
- Create: `nyc_taxi_analytics/dbt_project.yml`
- Create: `nyc_taxi_analytics/packages.yml`
- Create: `nyc_taxi_analytics/profiles.yml`
- Create: `nyc_taxi_analytics/README.md`
- Create: `nyc_taxi_analytics/models/sources.yml`
- Create: all SQL/YAML files under `nyc_taxi_analytics/models/raw`, `models/stage`, and `models/final`
- Create: `nyc_taxi_analytics/macros/generate_trip_id.sql`
- Create: `nyc_taxi_analytics/macros/standardize_payment_type.sql`
- Create: `nyc_taxi_analytics/tests/generic/test__non_negative.sql`
- Create: `nyc_taxi_analytics/tests/generic/test__timestamp_order.sql`
- Create: `tests/test_dbt_project_contract.py`

- [x] **Step 1: Write failing tests for dbt structure and layer boundaries**

```python
from pathlib import Path

import yaml


PROJECT = Path("nyc_taxi_analytics")


def test_dbt_project_exists_with_required_layers():
    assert (PROJECT / "dbt_project.yml").exists()
    for layer in ["raw", "stage", "final"]:
        assert (PROJECT / "models" / layer).is_dir()


def test_final_models_only_reference_stage_models():
    for model in (PROJECT / "models" / "final").glob("*.sql"):
        sql = model.read_text()
        assert "ref('raw__" not in sql
        assert 'ref("raw__' not in sql
        assert "parquet.`" not in sql


def test_dbt_project_uses_raw_stage_final_tags():
    config = yaml.safe_load((PROJECT / "dbt_project.yml").read_text())
    models = config["models"]["nyc_taxi_analytics"]
    assert set(models) >= {"raw", "stage", "final"}
```

- [x] **Step 2: Run tests to verify red**

Run: `python3 -m pytest tests/test_dbt_project_contract.py -q`

Expected: FAIL because `nyc_taxi_analytics/` does not exist.

- [x] **Step 3: Implement dbt scaffold**

Use `dbt-spark` profile type `spark`, method `thrift`, host from `SPARK_THRIFT_HOST`, port from `SPARK_THRIFT_PORT`, schema `nyc_taxi`.

Configure models:

- raw: materialized view, tagged `raw`
- stage: materialized view, tagged `stage`
- final: aggregate marts materialized as Parquet tables, tagged `final`
- `fct__trip`: materialized view over `stg__trip` to avoid rewriting the full 100M-row trip layer locally

- [x] **Step 4: Implement raw models**

Each raw model reads from `parquet.\`{{ var('raw_<service>_path') }}\`` and adds `source_file`, `service_type`, `source_month`, and `ingested_at`.

- [x] **Step 5: Implement stage models**

Each stage model aliases source-specific names into conformed names and keeps service-specific audit fields.

`stg__trip` unions service-specific stage models and filters impossible core facts:

- pickup/dropoff timestamps not null
- dropoff >= pickup
- pickup/dropoff locations not null

- [x] **Step 6: Implement final models**

`fct__trip` selects one row per conformed trip from `stg__trip`.

Marts:

- daily service metrics
- location-pair metrics
- payment metrics

- [x] **Step 7: Run dbt project contract tests**

Run: `python3 -m pytest tests/test_dbt_project_contract.py -q`

Expected: PASS.

## Task 5: Soda Checks and Runner

**Files:**
- Create: `soda/checks/raw_checks.yml`
- Create: `soda/checks/stage_checks.yml`
- Create: `soda/checks/final_checks.yml`
- Create: `soda/run_soda_scan.py`
- Create: `soda/csv_sampler.py`
- Create: `soda/README.md`
- Create: `tests/test_soda_contract.py`

- [x] **Step 1: Write failing tests for Soda checks and runner contract**

```python
from pathlib import Path


def test_soda_checks_cover_raw_stage_and_final():
    for name in ["raw_checks.yml", "stage_checks.yml", "final_checks.yml"]:
        assert (Path("soda/checks") / name).exists()


def test_soda_runner_registers_expected_views():
    text = Path("soda/run_soda_scan.py").read_text()
    for view in ["raw_yellow_trip", "stg_trip", "fct_trip", "mrt_daily_service_metrics"]:
        assert view in text
    assert "add_spark_session" in text


def test_sampler_writes_failed_check_column():
    text = Path("soda/csv_sampler.py").read_text()
    assert '"Failed Check"' in text
```

- [x] **Step 2: Run tests to verify red**

Run: `python3 -m pytest tests/test_soda_contract.py -q`

Expected: FAIL because the Soda files do not exist.

- [x] **Step 3: Implement SodaCL files**

Add checks for:

- row count greater than zero
- missing counts on required fields
- service accepted values
- timestamp order
- non-negative distances and durations
- approximate trip-id uniqueness ratios with Spark `APPROX_COUNT_DISTINCT`
- reconciliation between stage and final

- [x] **Step 4: Implement Soda runner and sampler**

The runner creates a tuned Spark session, registers raw/stage/fact temp views from raw lake paths and dbt-equivalent SQL, reads final marts from the dbt warehouse path, adds all SodaCL files, attaches the Spark session with `scan.add_spark_session`, writes logs, and exits non-zero on failed checks.

- [x] **Step 5: Run Soda contract tests**

Run: `python3 -m pytest tests/test_soda_contract.py -q`

Expected: PASS.

## Task 6: Docker Compose Runtime

**Files:**
- Create: `infra/docker/docker-compose.yml`
- Create: `infra/docker/Dockerfile.dbt`
- Create: `infra/docker/Dockerfile.spark`
- Create: `infra/docker/Dockerfile.soda`
- Create: `infra/docker/env.example`
- Create: `tests/test_infra_contract.py`

- [x] **Step 1: Write failing tests for Compose services**

```python
from pathlib import Path

import yaml


def test_compose_defines_required_services():
    compose = yaml.safe_load(Path("infra/docker/docker-compose.yml").read_text())
    assert set(compose["services"]) >= {
        "minio",
        "minio-bootstrap",
        "polaris",
        "spark-thrift",
        "dbt-runner",
        "soda-runner",
    }


def test_env_example_declares_reuse_switches():
    env = Path("infra/docker/env.example").read_text()
    assert "USE_EXISTING_MINIO" in env
    assert "USE_EXISTING_POLARIS" in env
    assert "EXTERNAL_DOCKER_NETWORK" in env
```

- [x] **Step 2: Run tests to verify red**

Run: `python3 -m pytest tests/test_infra_contract.py -q`

Expected: FAIL because Docker infra does not exist.

- [x] **Step 3: Implement Docker runtime**

Compose must define MinIO, Polaris, Spark Thrift, dbt runner, Soda runner, and raw loader. Dockerfiles must include dependencies for dbt Spark, PySpark, pyarrow, pandas, and Soda Spark DataFrame scans.

- [x] **Step 4: Run infra contract tests**

Run: `python3 -m pytest tests/test_infra_contract.py -q`

Expected: PASS for Docker assertions.

## Task 7: Kubernetes Runtime

**Files:**
- Create all files under `infra/kubernetes/`
- Modify: `tests/test_infra_contract.py`

- [x] **Step 1: Extend failing tests for Kubernetes manifests**

```python
from pathlib import Path


def test_kubernetes_manifests_exist_for_pipeline_jobs():
    for name in [
        "namespace.yaml",
        "configmap.yaml",
        "secret.example.yaml",
        "spark-thrift.yaml",
        "raw-loader-job.yaml",
        "dbt-build-job.yaml",
        "soda-scan-job.yaml",
    ]:
        assert (Path("infra/kubernetes") / name).exists()
```

- [x] **Step 2: Run tests to verify red**

Run: `python3 -m pytest tests/test_infra_contract.py -q`

Expected: FAIL because Kubernetes manifests do not exist.

- [x] **Step 3: Implement Kubernetes manifests**

Add namespace, config, secrets example, optional MinIO/Polaris deployments, Spark Thrift deployment/service, and loader/dbt/Soda jobs.

- [x] **Step 4: Run infra tests to verify green**

Run: `python3 -m pytest tests/test_infra_contract.py -q`

Expected: PASS.

## Task 8: Documentation, Ignore Rules, and Verification

**Files:**
- Modify: `README.md`
- Create: `.gitignore`
- Modify: `plans/2026-05-22-nyc-taxi-lakehouse-implementation-plan.md` as checkboxes are completed

- [ ] **Step 1: Add documentation**

Document:

- architecture
- raw profiling command
- Docker Compose run path
- Kubernetes run path
- expected dbt phase queries
- expected Soda artifacts

- [ ] **Step 2: Add ignore rules**

Ignore:

- Python caches
- pytest cache
- dbt `target/`, `logs/`, `dbt_packages/`
- local Spark warehouse and Hive metastore folders
- Soda artifacts
- copied lakehouse data

- [ ] **Step 3: Run unit and contract tests**

Run: `python3 -m pytest -q`

Expected: PASS.

- [ ] **Step 4: Run dbt parse when dependencies are available**

Run: `cd nyc_taxi_analytics && dbt parse --profiles-dir . --target local`

Expected: PASS if `dbt-core` and `dbt-spark` are installed and Spark profile dependencies are available. If local dependencies are unavailable, verify through the `dbt-runner` container.

- [ ] **Step 5: Validate Compose config**

Run: `docker compose -f infra/docker/docker-compose.yml config`

Expected: PASS with rendered service configuration.

- [ ] **Step 6: Validate Kubernetes YAML client-side**

Run: `kubectl apply --dry-run=client -f infra/kubernetes/`

Expected: PASS.
