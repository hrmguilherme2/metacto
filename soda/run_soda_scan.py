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


RAW_PATH_TEMPLATES = {
    "yellow": "s3a://{bucket}/raw/yellow/*.parquet",
    "green": "s3a://{bucket}/raw/green/*.parquet",
    "fhv": "s3a://{bucket}/raw/fhv/*.parquet",
    "fhvhv": "s3a://{bucket}/raw/fhvhv/*.parquet",
}

FINAL_MART_VIEWS = {
    "dim__taxi_zone": "dim_taxi_zone",
    "mrt__daily_service_metrics": "mrt_daily_service_metrics",
    "mrt__dropoff_zone_metrics": "mrt_dropoff_zone_metrics",
    "mrt__location_pair_metrics": "mrt_location_pair_metrics",
    "mrt__payment_metrics": "mrt_payment_metrics",
    "mrt__pickup_zone_metrics": "mrt_pickup_zone_metrics",
    "mrt__trip_volume_timegrain": "mrt_trip_volume_timegrain",
    "mrt__zone_hour_state": "mrt_zone_hour_state",
    "mrt__zone_pair_flow": "mrt_zone_pair_flow",
    "mrt__zone_payment_state": "mrt_zone_payment_state",
}


def build_spark_session(app_name: str = "nyc-taxi-soda-scan") -> SparkSession:
    minio_endpoint = os.getenv("MINIO_ENDPOINT", "http://localhost:9000")
    access_key = os.getenv("MINIO_ACCESS_KEY", "minioadmin")
    secret_key = os.getenv("MINIO_SECRET_KEY", "minioadmin")
    warehouse = os.getenv("SPARK_WAREHOUSE_DIR", "s3a://nyc-taxi-lakehouse/warehouse")
    driver_memory = os.getenv("SPARK_DRIVER_MEMORY", "6g")
    executor_memory = os.getenv("SPARK_EXECUTOR_MEMORY", driver_memory)
    shuffle_partitions = os.getenv("SPARK_SQL_SHUFFLE_PARTITIONS", "64")
    spark_local_dir = os.getenv("SPARK_LOCAL_DIRS", "/tmp/spark-local")
    extra_jars = os.getenv(
        "SPARK_EXTRA_JARS",
        ",".join(
            [
                "/opt/spark-extra-jars/hadoop-aws-3.3.4.jar",
                "/opt/spark-extra-jars/aws-java-sdk-bundle-1.12.262.jar",
            ]
        ),
    )

    return (
        SparkSession.builder.appName(app_name)
        .master(os.getenv("SPARK_MASTER", "local[4]"))
        .config("spark.sql.warehouse.dir", warehouse)
        .config("spark.jars", extra_jars)
        .config("spark.driver.memory", driver_memory)
        .config("spark.executor.memory", executor_memory)
        .config("spark.local.dir", spark_local_dir)
        .config("spark.sql.shuffle.partitions", shuffle_partitions)
        .config("spark.sql.adaptive.enabled", "true")
        .config("spark.sql.adaptive.coalescePartitions.enabled", "true")
        .config("spark.sql.adaptive.skewJoin.enabled", "true")
        .config("spark.hadoop.fs.s3a.endpoint", minio_endpoint)
        .config("spark.hadoop.fs.s3a.access.key", access_key)
        .config("spark.hadoop.fs.s3a.secret.key", secret_key)
        .config("spark.hadoop.fs.s3a.path.style.access", "true")
        .config("spark.hadoop.fs.s3a.connection.ssl.enabled", "false")
        .getOrCreate()
    )


def raw_path(bucket: str, service_type: str) -> str:
    return RAW_PATH_TEMPLATES[service_type].format(bucket=bucket)


def warehouse_relation_path(warehouse: str, schema: str, relation: str) -> str:
    return f"{warehouse.rstrip('/')}/{schema}.db/{relation}"


def generate_trip_id_expr(columns: list[str]) -> str:
    values = ", ".join(f"coalesce(cast({column} as string), '')" for column in columns)
    return f"md5(concat_ws('|', {values}))"


def payment_type_expr(column_name: str) -> str:
    return f"""
case cast({column_name} as int)
  when 0 then 'unknown'
  when 1 then 'credit_card'
  when 2 then 'cash'
  when 3 then 'no_charge'
  when 4 then 'dispute'
  when 5 then 'unknown'
  when 6 then 'voided_trip'
  else null
end
"""


def create_temp_view(spark: SparkSession, view_name: str, query: str) -> None:
    spark.sql(f"CREATE OR REPLACE TEMP VIEW {view_name} AS\n{query}")


def register_raw_views(spark: SparkSession, bucket: str) -> None:
    create_temp_view(
        spark,
        "raw_yellow_trip",
        f"""
select
  VendorID,
  cast(tpep_pickup_datetime as timestamp) as tpep_pickup_datetime,
  cast(tpep_dropoff_datetime as timestamp) as tpep_dropoff_datetime,
  passenger_count,
  trip_distance,
  RatecodeID,
  store_and_fwd_flag,
  PULocationID,
  DOLocationID,
  payment_type,
  fare_amount,
  extra,
  mta_tax,
  tip_amount,
  tolls_amount,
  improvement_surcharge,
  total_amount,
  congestion_surcharge,
  Airport_fee,
  cbd_congestion_fee,
  input_file_name() as source_file,
  'yellow' as service_type,
  regexp_extract(input_file_name(), '_([0-9]{{4}}-[0-9]{{2}})\\\\.parquet$', 1) as source_month,
  current_timestamp() as ingested_at
from parquet.`{raw_path(bucket, "yellow")}`
""",
    )
    create_temp_view(
        spark,
        "raw_green_trip",
        f"""
select
  VendorID,
  cast(lpep_pickup_datetime as timestamp) as lpep_pickup_datetime,
  cast(lpep_dropoff_datetime as timestamp) as lpep_dropoff_datetime,
  store_and_fwd_flag,
  RatecodeID,
  PULocationID,
  DOLocationID,
  passenger_count,
  trip_distance,
  fare_amount,
  extra,
  mta_tax,
  tip_amount,
  tolls_amount,
  ehail_fee,
  improvement_surcharge,
  total_amount,
  payment_type,
  trip_type,
  congestion_surcharge,
  cbd_congestion_fee,
  input_file_name() as source_file,
  'green' as service_type,
  regexp_extract(input_file_name(), '_([0-9]{{4}}-[0-9]{{2}})\\\\.parquet$', 1) as source_month,
  current_timestamp() as ingested_at
from parquet.`{raw_path(bucket, "green")}`
""",
    )
    create_temp_view(
        spark,
        "raw_fhv_trip",
        f"""
select
  dispatching_base_num,
  cast(pickup_datetime as timestamp) as pickup_datetime,
  cast(dropOff_datetime as timestamp) as dropOff_datetime,
  PUlocationID,
  DOlocationID,
  SR_Flag,
  Affiliated_base_number,
  input_file_name() as source_file,
  'fhv' as service_type,
  regexp_extract(input_file_name(), '_([0-9]{{4}}-[0-9]{{2}})\\\\.parquet$', 1) as source_month,
  current_timestamp() as ingested_at
from parquet.`{raw_path(bucket, "fhv")}`
""",
    )
    create_temp_view(
        spark,
        "raw_fhvhv_trip",
        f"""
select
  hvfhs_license_num,
  dispatching_base_num,
  originating_base_num,
  cast(request_datetime as timestamp) as request_datetime,
  cast(on_scene_datetime as timestamp) as on_scene_datetime,
  cast(pickup_datetime as timestamp) as pickup_datetime,
  cast(dropoff_datetime as timestamp) as dropoff_datetime,
  PULocationID,
  DOLocationID,
  trip_miles,
  trip_time,
  base_passenger_fare,
  tolls,
  bcf,
  sales_tax,
  congestion_surcharge,
  airport_fee,
  tips,
  driver_pay,
  shared_request_flag,
  shared_match_flag,
  access_a_ride_flag,
  wav_request_flag,
  wav_match_flag,
  cbd_congestion_fee,
  input_file_name() as source_file,
  'fhvhv' as service_type,
  regexp_extract(input_file_name(), '_([0-9]{{4}}-[0-9]{{2}})\\\\.parquet$', 1) as source_month,
  current_timestamp() as ingested_at
from parquet.`{raw_path(bucket, "fhvhv")}`
""",
    )


def register_stage_views(spark: SparkSession) -> None:
    create_temp_view(
        spark,
        "stg_yellow_trip",
        f"""
with source as (
  select * from raw_yellow_trip
)

select
  {generate_trip_id_expr(["service_type", "source_file", "tpep_pickup_datetime", "tpep_dropoff_datetime", "PULocationID", "DOLocationID", "total_amount"])} as trip_id,
  service_type,
  cast(VendorID as int) as vendor_id,
  cast(null as string) as dispatching_base_num,
  cast(tpep_pickup_datetime as timestamp) as pickup_at,
  cast(tpep_dropoff_datetime as timestamp) as dropoff_at,
  cast(PULocationID as int) as pickup_location_id,
  cast(DOLocationID as int) as dropoff_location_id,
  cast(passenger_count as int) as passenger_count,
  cast(trip_distance as double) as trip_distance_miles,
  cast(unix_timestamp(tpep_dropoff_datetime) - unix_timestamp(tpep_pickup_datetime) as bigint) as trip_duration_seconds,
  cast(fare_amount as double) as fare_amount,
  cast(tip_amount as double) as tip_amount,
  cast(tolls_amount as double) as tolls_amount,
  cast(total_amount as double) as total_amount,
  {payment_type_expr("payment_type")} as payment_type,
  cast(null as boolean) as shared_trip_flag,
  cast(null as boolean) as wav_flag,
  cast(source_month as string) as source_month,
  cast(source_file as string) as source_file
from source
""",
    )
    create_temp_view(
        spark,
        "stg_green_trip",
        f"""
with source as (
  select * from raw_green_trip
)

select
  {generate_trip_id_expr(["service_type", "source_file", "lpep_pickup_datetime", "lpep_dropoff_datetime", "PULocationID", "DOLocationID", "total_amount"])} as trip_id,
  service_type,
  cast(VendorID as int) as vendor_id,
  cast(null as string) as dispatching_base_num,
  cast(lpep_pickup_datetime as timestamp) as pickup_at,
  cast(lpep_dropoff_datetime as timestamp) as dropoff_at,
  cast(PULocationID as int) as pickup_location_id,
  cast(DOLocationID as int) as dropoff_location_id,
  cast(passenger_count as int) as passenger_count,
  cast(trip_distance as double) as trip_distance_miles,
  cast(unix_timestamp(lpep_dropoff_datetime) - unix_timestamp(lpep_pickup_datetime) as bigint) as trip_duration_seconds,
  cast(fare_amount as double) as fare_amount,
  cast(tip_amount as double) as tip_amount,
  cast(tolls_amount as double) as tolls_amount,
  cast(total_amount as double) as total_amount,
  {payment_type_expr("payment_type")} as payment_type,
  cast(null as boolean) as shared_trip_flag,
  cast(null as boolean) as wav_flag,
  cast(source_month as string) as source_month,
  cast(source_file as string) as source_file
from source
""",
    )
    create_temp_view(
        spark,
        "stg_fhv_trip",
        f"""
with source as (
  select * from raw_fhv_trip
)

select
  {generate_trip_id_expr(["service_type", "source_file", "pickup_datetime", "dropOff_datetime", "dispatching_base_num", "PUlocationID", "DOlocationID"])} as trip_id,
  service_type,
  cast(null as int) as vendor_id,
  cast(dispatching_base_num as string) as dispatching_base_num,
  cast(pickup_datetime as timestamp) as pickup_at,
  cast(dropOff_datetime as timestamp) as dropoff_at,
  cast(PUlocationID as int) as pickup_location_id,
  cast(DOlocationID as int) as dropoff_location_id,
  cast(null as int) as passenger_count,
  cast(null as double) as trip_distance_miles,
  cast(unix_timestamp(dropOff_datetime) - unix_timestamp(pickup_datetime) as bigint) as trip_duration_seconds,
  cast(null as double) as fare_amount,
  cast(null as double) as tip_amount,
  cast(null as double) as tolls_amount,
  cast(null as double) as total_amount,
  cast(null as string) as payment_type,
  case
    when cast(SR_Flag as int) = 1 then true
    when cast(SR_Flag as int) = 0 then false
    else null
  end as shared_trip_flag,
  cast(null as boolean) as wav_flag,
  cast(source_month as string) as source_month,
  cast(source_file as string) as source_file
from source
""",
    )
    create_temp_view(
        spark,
        "stg_fhvhv_trip",
        f"""
with source as (
  select * from raw_fhvhv_trip
)

select
  {generate_trip_id_expr(["service_type", "source_file", "pickup_datetime", "dropoff_datetime", "dispatching_base_num", "PULocationID", "DOLocationID", "trip_time"])} as trip_id,
  service_type,
  cast(null as int) as vendor_id,
  cast(dispatching_base_num as string) as dispatching_base_num,
  cast(pickup_datetime as timestamp) as pickup_at,
  cast(dropoff_datetime as timestamp) as dropoff_at,
  cast(PULocationID as int) as pickup_location_id,
  cast(DOLocationID as int) as dropoff_location_id,
  cast(null as int) as passenger_count,
  cast(trip_miles as double) as trip_distance_miles,
  cast(trip_time as bigint) as trip_duration_seconds,
  cast(base_passenger_fare as double) as fare_amount,
  cast(tips as double) as tip_amount,
  cast(tolls as double) as tolls_amount,
  cast(
    coalesce(base_passenger_fare, 0)
    + coalesce(tolls, 0)
    + coalesce(bcf, 0)
    + coalesce(sales_tax, 0)
    + coalesce(congestion_surcharge, 0)
    + coalesce(airport_fee, 0)
    + coalesce(tips, 0)
    + coalesce(cbd_congestion_fee, 0)
    as double
  ) as total_amount,
  cast(null as string) as payment_type,
  case
    when upper(shared_request_flag) = 'Y' then true
    when upper(shared_request_flag) = 'N' then false
    else null
  end as shared_trip_flag,
  case
    when upper(wav_request_flag) = 'Y' then true
    when upper(wav_request_flag) = 'N' then false
    else null
  end as wav_flag,
  cast(source_month as string) as source_month,
  cast(source_file as string) as source_file
from source
""",
    )
    create_temp_view(
        spark,
        "stg_trip",
        """
with unioned as (
  select * from stg_yellow_trip
  union all
  select * from stg_green_trip
  union all
  select * from stg_fhv_trip
  union all
  select * from stg_fhvhv_trip
)

select *
from unioned
where pickup_at is not null
  and dropoff_at is not null
  and dropoff_at >= pickup_at
  and pickup_location_id is not null
  and dropoff_location_id is not null
""",
    )


def register_final_views(spark: SparkSession, warehouse: str, dbt_schema: str) -> None:
    create_temp_view(
        spark,
        "fct_trip",
        """
select
  trip_id,
  service_type,
  vendor_id,
  dispatching_base_num,
  pickup_at,
  dropoff_at,
  pickup_location_id,
  dropoff_location_id,
  passenger_count,
  trip_distance_miles,
  trip_duration_seconds,
  fare_amount,
  tip_amount,
  tolls_amount,
  total_amount,
  payment_type,
  shared_trip_flag,
  wav_flag,
  source_month,
  source_file
from stg_trip
""",
    )

    final_schema = f"{dbt_schema}_final"
    for relation, view_name in FINAL_MART_VIEWS.items():
        spark.read.parquet(warehouse_relation_path(warehouse, final_schema, relation)).createOrReplaceTempView(view_name)


def register_views(spark: SparkSession) -> None:
    bucket = os.getenv("NYC_TAXI_BUCKET", "nyc-taxi-lakehouse")
    warehouse = os.getenv("SPARK_WAREHOUSE_DIR", "s3a://nyc-taxi-lakehouse/warehouse")
    dbt_schema = os.getenv("DBT_SCHEMA", "nyc_taxi")

    register_raw_views(spark, bucket)
    register_stage_views(spark)
    register_final_views(spark, warehouse, dbt_schema)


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
