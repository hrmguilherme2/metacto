#!/usr/bin/env bash
set -euo pipefail

COMPOSE_FILE="${COMPOSE_FILE:-infra/docker/docker-compose.yml}"
DBT_TARGET="${DBT_TARGET:-local}"
DBT_ARGS=(--profiles-dir . --target "${DBT_TARGET}")

docker compose -f "${COMPOSE_FILE}" up -d minio polaris spark-thrift
docker compose -f "${COMPOSE_FILE}" run --rm minio-bootstrap
docker compose -f "${COMPOSE_FILE}" run --rm dbt-runner dbt debug "${DBT_ARGS[@]}"
docker compose -f "${COMPOSE_FILE}" run --rm dbt-runner dbt run "${DBT_ARGS[@]}"
docker compose -f "${COMPOSE_FILE}" run --rm dbt-runner dbt test "${DBT_ARGS[@]}"
docker compose -f "${COMPOSE_FILE}" run --rm dbt-runner dbt build "${DBT_ARGS[@]}"
docker compose -f "${COMPOSE_FILE}" run --rm dbt-runner dbt docs generate "${DBT_ARGS[@]}"
docker compose -f "${COMPOSE_FILE}" run --rm soda-runner python soda/run_soda_scan.py --checks-dir soda/checks --artifacts-dir soda-artifacts
