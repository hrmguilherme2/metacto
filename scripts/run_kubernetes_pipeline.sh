#!/usr/bin/env bash
set -euo pipefail

NAMESPACE="${NYC_TAXI_NAMESPACE:-nyc-taxi}"

kubectl apply -f infra/kubernetes/namespace.yaml
kubectl apply -f infra/kubernetes/configmap.yaml
kubectl apply -f infra/kubernetes/secret.example.yaml
kubectl apply -f infra/kubernetes/minio.yaml
kubectl apply -f infra/kubernetes/polaris.yaml
kubectl apply -f infra/kubernetes/spark-thrift.yaml
kubectl apply -f infra/kubernetes/raw-loader-job.yaml
kubectl -n "${NAMESPACE}" wait --for=condition=complete job/raw-loader --timeout=20m
kubectl apply -f infra/kubernetes/dbt-build-job.yaml
kubectl -n "${NAMESPACE}" wait --for=condition=complete job/dbt-build --timeout=30m
kubectl apply -f infra/kubernetes/soda-scan-job.yaml
kubectl -n "${NAMESPACE}" wait --for=condition=complete job/soda-scan --timeout=20m
