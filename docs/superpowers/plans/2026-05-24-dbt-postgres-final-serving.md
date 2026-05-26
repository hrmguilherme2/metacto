# Dbt Postgres Final Serving Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Serve the NYC taxi final layer from local PostgreSQL through dbt project configuration, and make the ontology draft default to the PostgreSQL connection.

**Architecture:** Keep Spark/dbt-spark as the compute engine for raw, stage, and final transformations because those models read MinIO/S3 Parquet and Spark views. Add dbt macros plus a pipeline invocation that publish final dbt relations into `nyc_taxi_final` on localhost/Postgres using Spark JDBC, so the publication step is owned by the dbt project rather than `scripts/mirror_final_to_postgres.py`. Update the ontology deploy scripts so generated source configs use `connectionId=1059` and `databaseType=POSTGRESQL` by default.

**Tech Stack:** dbt Core 1.8, dbt-spark, Spark Thrift, Spark JDBC writer, PostgreSQL JDBC driver, Docker Compose, Node-based GSoftware ontology deployment scripts.

---

### Task 1: Contract Tests

**Files:**
- Modify: `tests/test_dbt_project_contract.py`
- Modify: `tests/test_infra_contract.py`

- [ ] **Step 1: Write failing dbt project contract tests**

Add tests asserting:
- `dbt_project.yml` declares PostgreSQL publishing vars and uses `+post-hook`/macro or an explicit dbt operation for final publishing.
- `nyc_taxi_analytics/macros/publish_final_to_postgres.sql` exists.
- The macro uses Spark JDBC and reads dbt vars for JDBC URL, schema, user, and password.

- [ ] **Step 2: Write failing infrastructure contract tests**

Add tests asserting:
- `scripts/run_compose_pipeline.sh` calls `dbt run-operation publish_final_layer_to_postgres`.
- The compose pipeline does not call `scripts/mirror_final_to_postgres.py`.
- `infra/docker/Dockerfile.spark` bundles a PostgreSQL JDBC driver.
- `infra/docker/docker-compose.yml`, `infra/docker/env.example`, and `infra/kubernetes/configmap.yaml` declare final PostgreSQL serving settings.

- [ ] **Step 3: Run tests to verify RED**

Run: `.venv/bin/pytest tests/test_dbt_project_contract.py tests/test_infra_contract.py -q`
Expected: FAIL because the macro, vars, JDBC driver, and dbt operation are not present yet.

### Task 2: dbt Final Publishing

**Files:**
- Create: `nyc_taxi_analytics/macros/publish_final_to_postgres.sql`
- Modify: `nyc_taxi_analytics/dbt_project.yml`
- Modify: `nyc_taxi_analytics/profiles.yml`
- Modify: `scripts/run_compose_pipeline.sh`

- [ ] **Step 1: Add the publishing macro**

Create a macro named `publish_final_layer_to_postgres` that:
- Creates the target PostgreSQL schema through Spark JDBC.
- Iterates over final-layer relations.
- Creates a temporary Spark JDBC table for each Postgres target table.
- Runs `INSERT OVERWRITE TABLE` from the Spark final relation into the JDBC table.
- Skips models configured with `meta.postgres_publish: false`.

- [ ] **Step 2: Add dbt vars and model metadata**

Update `dbt_project.yml` to declare:
- `postgres_jdbc_url`
- `postgres_host`
- `postgres_port`
- `postgres_database`
- `postgres_schema`
- `postgres_user`
- `postgres_password`
- `postgres_driver`

Keep `fct__trip` as a Spark view and set `meta.postgres_publish: false` for now because exporting the full fact table caused the original Spark/Thrift OOM path. The ontology-facing final marts remain published to Postgres.

- [ ] **Step 3: Add profile env documentation**

Update `profiles.yml` with a `config:` comment block or target metadata that documents the Postgres env vars consumed by dbt vars without changing the Spark execution adapter.

- [ ] **Step 4: Invoke publishing from the compose dbt lifecycle**

After `dbt run`, call:

```bash
docker compose -f "${COMPOSE_FILE}" run --rm dbt-runner dbt run-operation publish_final_layer_to_postgres "${DBT_ARGS[@]}"
```

### Task 3: Infrastructure Wiring

**Files:**
- Modify: `infra/docker/Dockerfile.spark`
- Modify: `infra/docker/docker-compose.yml`
- Modify: `infra/docker/env.example`
- Modify: `infra/kubernetes/configmap.yaml`

- [ ] **Step 1: Bundle the PostgreSQL JDBC driver**

Add `postgresql-42.7.4.jar` to `/opt/spark/jars`.

- [ ] **Step 2: Expose PostgreSQL serving env vars**

Add local defaults:
- `NYC_TAXI_POSTGRES_HOST=postgres` for Docker Compose.
- `NYC_TAXI_POSTGRES_HOST=localhost` for host/env docs.
- `NYC_TAXI_POSTGRES_PORT=5432`
- `NYC_TAXI_POSTGRES_DATABASE=gsoftware`
- `NYC_TAXI_POSTGRES_SCHEMA=nyc_taxi_final`
- `NYC_TAXI_POSTGRES_USER=postgres`
- `NYC_TAXI_POSTGRES_PASSWORD=postgres`
- `NYC_TAXI_POSTGRES_DRIVER=org.postgresql.Driver`

### Task 4: Ontology Defaults

**Files:**
- Modify outside this repo with approval: `/Users/guilherme/Documents/gsoftware/osdk-ts/packages/e2e.sandbox.nyctaxi/scripts/nyctaxiOntologyDraft.mjs`
- Modify outside this repo with approval: `/Users/guilherme/Documents/gsoftware/osdk-ts/packages/e2e.sandbox.nyctaxi/scripts/deploy-ontology-draft.mjs`

- [ ] **Step 1: Parameterize the ontology database type**

Change the draft builder to accept `databaseType` and pass it into every `sourceConfig`.

- [ ] **Step 2: Default NYC taxi ontology to Postgres**

Set defaults to:
- `connectionId: 1059`
- `databaseType: "POSTGRESQL"`
- `schemaName: "nyc_taxi_final"`

- [ ] **Step 3: Make deploy env vars explicit**

Make `deploy-ontology-draft.mjs` read `GSOFTWARE_CONNECTION_ID` and `GSOFTWARE_DATABASE_TYPE`, defaulting to `1059` and `POSTGRESQL`.

### Task 5: Verification

**Files:**
- No production edits.

- [ ] **Step 1: Verify focused contract tests pass**

Run: `.venv/bin/pytest tests/test_dbt_project_contract.py tests/test_infra_contract.py -q`
Expected: PASS.

- [ ] **Step 2: Verify dbt parses the macro and project**

Run: `.venv/bin/dbt parse --project-dir nyc_taxi_analytics --profiles-dir nyc_taxi_analytics --target local`
Expected: PASS.

- [ ] **Step 3: Verify generated ontology source configs target Postgres**

Run a Node check against the NYC taxi draft scripts and assert generated source configs use `connectionId=1059` and `databaseType=POSTGRESQL`.

- [ ] **Step 4: Verify local runtime state**

If Docker/GSoftware services are running, query Postgres row counts and ontology datasource rows to confirm the final serving layer is Postgres-backed.
