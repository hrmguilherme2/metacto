from __future__ import annotations

import argparse
import os
from pathlib import Path
import sys

from pyspark.sql import SparkSession
from soda.scan import Scan

SODA_DIR = Path(__file__).resolve().parent
if str(SODA_DIR) not in sys.path:
    sys.path.insert(0, str(SODA_DIR))

from csv_sampler import CsvSampler


TABLE_VIEWS = {
    "nyc_taxi_raw.raw__yellow_trip": "raw_yellow_trip",
    "nyc_taxi_raw.raw__green_trip": "raw_green_trip",
    "nyc_taxi_raw.raw__fhv_trip": "raw_fhv_trip",
    "nyc_taxi_raw.raw__fhvhv_trip": "raw_fhvhv_trip",
    "nyc_taxi_stage.stg__yellow_trip": "stg_yellow_trip",
    "nyc_taxi_stage.stg__green_trip": "stg_green_trip",
    "nyc_taxi_stage.stg__fhv_trip": "stg_fhv_trip",
    "nyc_taxi_stage.stg__fhvhv_trip": "stg_fhvhv_trip",
    "nyc_taxi_stage.stg__trip": "stg_trip",
    "nyc_taxi_final.fct__trip": "fct_trip",
    "nyc_taxi_final.mrt__daily_service_metrics": "mrt_daily_service_metrics",
    "nyc_taxi_final.mrt__location_pair_metrics": "mrt_location_pair_metrics",
    "nyc_taxi_final.mrt__payment_metrics": "mrt_payment_metrics",
}


def build_spark_session(app_name: str = "nyc-taxi-soda-scan") -> SparkSession:
    minio_endpoint = os.getenv("MINIO_ENDPOINT", "http://localhost:9000")
    access_key = os.getenv("MINIO_ACCESS_KEY", "minioadmin")
    secret_key = os.getenv("MINIO_SECRET_KEY", "minioadmin")
    warehouse = os.getenv("SPARK_WAREHOUSE_DIR", "s3a://nyc-taxi-lakehouse/warehouse")

    return (
        SparkSession.builder.appName(app_name)
        .config("spark.sql.warehouse.dir", warehouse)
        .config("spark.hadoop.fs.s3a.endpoint", minio_endpoint)
        .config("spark.hadoop.fs.s3a.access.key", access_key)
        .config("spark.hadoop.fs.s3a.secret.key", secret_key)
        .config("spark.hadoop.fs.s3a.path.style.access", "true")
        .config("spark.hadoop.fs.s3a.connection.ssl.enabled", "false")
        .enableHiveSupport()
        .getOrCreate()
    )


def register_views(spark: SparkSession, table_views: dict[str, str] = TABLE_VIEWS) -> None:
    for table_name, view_name in table_views.items():
        spark.table(table_name).createOrReplaceTempView(view_name)


def execute_scan(spark: SparkSession, checks_dir: Path, artifacts_dir: Path) -> int:
    scan = Scan()
    scan.add_spark_session(spark, data_source_name="nyc_taxi_lakehouse")
    scan.set_data_source_name("nyc_taxi_lakehouse")

    for checks_file in sorted(checks_dir.glob("*.yml")):
        scan.add_sodacl_yaml_file(str(checks_file))

    artifacts_dir.mkdir(parents=True, exist_ok=True)
    scan.sampler = CsvSampler(artifacts_dir / "samples")
    scan._configuration.samples_limit = int(os.getenv("SODA_SAMPLES_LIMIT", "20"))

    status = scan.execute()
    logs_text = scan.get_logs_text()
    (artifacts_dir / "soda_scan.log").write_text(logs_text, encoding="utf-8")
    return int(status)


def main() -> int:
    parser = argparse.ArgumentParser(description="Run Soda checks against NYC taxi Spark tables.")
    parser.add_argument("--checks-dir", type=Path, default=Path("soda/checks"))
    parser.add_argument("--artifacts-dir", type=Path, default=Path("soda-artifacts"))
    args = parser.parse_args()

    spark = build_spark_session()
    try:
        register_views(spark)
        return execute_scan(spark, args.checks_dir, args.artifacts_dir)
    finally:
        spark.stop()


if __name__ == "__main__":
    raise SystemExit(main())
