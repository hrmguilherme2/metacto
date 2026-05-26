#!/usr/bin/env bash
set -euo pipefail

COMPOSE_FILE="${COMPOSE_FILE:-infra/docker/docker-compose.yml}"
DBT_TARGET="${DBT_TARGET:-local}"
DBT_ARGS=(--profiles-dir . --target "${DBT_TARGET}")
LOCAL_IMAGE_SERVICES=(minio-bootstrap dbt-runner soda-runner spark-thrift)

wait_for_spark_thrift() {
  local host="${SPARK_THRIFT_READY_HOST:-localhost}"
  local port="${SPARK_THRIFT_HOST_PORT:-11000}"
  local attempt

  for attempt in {1..60}; do
    if (: >"/dev/tcp/${host}/${port}") >/dev/null 2>&1; then
      return 0
    fi

    sleep 2
  done

  echo "Timed out waiting for Spark Thrift at ${host}:${port}" >&2
  return 1
}

docker compose -f "${COMPOSE_FILE}" build "${LOCAL_IMAGE_SERVICES[@]}"
docker compose -f "${COMPOSE_FILE}" up -d minio polaris spark-thrift
wait_for_spark_thrift
docker compose -f "${COMPOSE_FILE}" run --rm minio-bootstrap
docker compose -f "${COMPOSE_FILE}" run --rm dbt-runner dbt debug "${DBT_ARGS[@]}"
docker compose -f "${COMPOSE_FILE}" run --rm dbt-runner dbt seed "${DBT_ARGS[@]}"
docker compose -f "${COMPOSE_FILE}" run --rm dbt-runner dbt run "${DBT_ARGS[@]}"
docker compose -f "${COMPOSE_FILE}" run --rm dbt-runner dbt test "${DBT_ARGS[@]}"
docker compose -f "${COMPOSE_FILE}" run --rm dbt-runner dbt build "${DBT_ARGS[@]}"
docker compose -f "${COMPOSE_FILE}" run --rm dbt-runner dbt run-operation publish_final_layer_to_postgres "${DBT_ARGS[@]}"
docker compose -f "${COMPOSE_FILE}" run --rm dbt-runner dbt docs generate "${DBT_ARGS[@]}"
docker compose -f "${COMPOSE_FILE}" run --rm soda-runner python soda/run_soda_scan.py --checks-dir soda/checks --artifacts-dir soda-artifacts
