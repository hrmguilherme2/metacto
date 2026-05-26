# Postgres Ontology Mirror Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mirror dashboard-safe NYC taxi final tables from the MinIO/Spark warehouse into Docker Postgres and redeploy the ontology source config away from Spark Thrift.

**Architecture:** Keep the lakehouse build unchanged. Add a focused host-side Python utility that reads Parquet datasets from MinIO with PyArrow, streams rows into the existing `server-postgres-1` container through `psql COPY`, creates indexes for OSDK filters, and optionally emits a Postgres-oriented ontology draft by rewriting source configs from Spark to PostgreSQL.

**Tech Stack:** Python 3.11, PyArrow, Docker CLI, PostgreSQL `psql`, existing dbt final table contract tests.

---

### Task 1: Contract Table Inventory

**Files:**
- Modify: `tests/test_infra_contract.py`
- Create: `scripts/mirror_final_to_postgres.py`

- [x] **Step 1: Write the failing tests**

Add tests asserting the mirror script defines the approved table list, primary keys, and PostgreSQL database type rewrite.

- [ ] **Step 2: Run test to verify it fails**

Run: `.venv/bin/python -m pytest tests/test_infra_contract.py -q`
Expected: FAIL because `scripts/mirror_final_to_postgres.py` does not exist yet.

- [ ] **Step 3: Implement the mirror utility**

Create `scripts/mirror_final_to_postgres.py` with table metadata, SQL identifier quoting, PyArrow-to-Postgres type mapping, `docker exec psql` helpers, COPY streaming, and index creation.

- [ ] **Step 4: Run test to verify it passes**

Run: `.venv/bin/python -m pytest tests/test_infra_contract.py -q`
Expected: PASS.

### Task 2: Runtime Mirror

**Files:**
- Execute: `scripts/mirror_final_to_postgres.py`

- [ ] **Step 1: Mirror the approved final tables**

Run: `.venv/bin/python scripts/mirror_final_to_postgres.py --postgres-container server-postgres-1 --postgres-database gsoftware --postgres-user postgres --target-schema nyc_taxi_final`
Expected: each approved final table reports copied row counts and indexes are created.

- [ ] **Step 2: Verify Postgres row counts**

Run: `docker exec server-postgres-1 psql -U postgres -d gsoftware -c "select schemaname, tablename from pg_tables where schemaname = 'nyc_taxi_final' order by tablename;"`
Expected: eight mirrored tables are listed.

### Task 3: Ontology Source Repoint

**Files:**
- Create: `scripts/deploy_postgres_ontology.py` only if the existing Gsoftware deploy script cannot be parameterized without writing outside this repo.

- [ ] **Step 1: Locate or create a PostgreSQL connection**

Use Gsoftware GraphQL/API introspection or existing connection APIs to find a connection id for `server-postgres-1` / `postgres:5432` / database `gsoftware`.

- [ ] **Step 2: Deploy a PostgreSQL source-config draft**

Use the existing NYC taxi ontology draft as the source, rewrite `connectionId` and every `sourceConfig.databaseType` to `POSTGRESQL`, then call `deployOntologyDraft`.

- [ ] **Step 3: Verify OSDK reads use Postgres**

Run a bounded object query for `ZoneHourState`, `TripVolumeBucket`, and `TaxiZone`; confirm Spark Thrift no longer receives those reads and Postgres returns rows.

