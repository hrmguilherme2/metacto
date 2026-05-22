from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
import re


ASSIGNED_MONTHS_BY_SERVICE = {
    "yellow": ["2026-01", "2026-02", "2026-03", "2026-04"],
    "green": ["2026-01", "2026-02", "2026-03", "2026-04"],
    "fhv": ["2026-01", "2026-02", "2026-03"],
    "fhvhv": ["2026-01", "2026-02", "2026-03", "2026-04"],
}


@dataclass(frozen=True)
class ServiceSpec:
    service_type: str
    raw_glob: str
    file_prefix: str
    pickup_column: str
    dropoff_column: str
    pickup_location_column: str
    dropoff_location_column: str
    distance_column: str | None = None
    duration_column: str | None = None
    fare_column: str | None = None
    tip_column: str | None = None
    tolls_column: str | None = None
    total_column: str | None = None
    vendor_column: str | None = None
    payment_column: str | None = None
    dispatching_base_column: str | None = None
    shared_flag_column: str | None = None
    wav_flag_column: str | None = None


SERVICE_SPECS = {
    "yellow": ServiceSpec(
        service_type="yellow",
        raw_glob="yellow_tripdata_2026-*.parquet",
        file_prefix="yellow_tripdata",
        pickup_column="tpep_pickup_datetime",
        dropoff_column="tpep_dropoff_datetime",
        pickup_location_column="PULocationID",
        dropoff_location_column="DOLocationID",
        distance_column="trip_distance",
        fare_column="fare_amount",
        tip_column="tip_amount",
        tolls_column="tolls_amount",
        total_column="total_amount",
        vendor_column="VendorID",
        payment_column="payment_type",
    ),
    "green": ServiceSpec(
        service_type="green",
        raw_glob="green_tripdata_2026-*.parquet",
        file_prefix="green_tripdata",
        pickup_column="lpep_pickup_datetime",
        dropoff_column="lpep_dropoff_datetime",
        pickup_location_column="PULocationID",
        dropoff_location_column="DOLocationID",
        distance_column="trip_distance",
        fare_column="fare_amount",
        tip_column="tip_amount",
        tolls_column="tolls_amount",
        total_column="total_amount",
        vendor_column="VendorID",
        payment_column="payment_type",
    ),
    "fhv": ServiceSpec(
        service_type="fhv",
        raw_glob="fhv_tripdata_2026-*.parquet",
        file_prefix="fhv_tripdata",
        pickup_column="pickup_datetime",
        dropoff_column="dropOff_datetime",
        pickup_location_column="PUlocationID",
        dropoff_location_column="DOlocationID",
        dispatching_base_column="dispatching_base_num",
        shared_flag_column="SR_Flag",
    ),
    "fhvhv": ServiceSpec(
        service_type="fhvhv",
        raw_glob="fhvhv_tripdata_2026-*.parquet",
        file_prefix="fhvhv_tripdata",
        pickup_column="pickup_datetime",
        dropoff_column="dropoff_datetime",
        pickup_location_column="PULocationID",
        dropoff_location_column="DOLocationID",
        distance_column="trip_miles",
        duration_column="trip_time",
        fare_column="base_passenger_fare",
        tip_column="tips",
        tolls_column="tolls",
        total_column="base_passenger_fare",
        dispatching_base_column="dispatching_base_num",
        shared_flag_column="shared_request_flag",
        wav_flag_column="wav_request_flag",
    ),
}


CONFORMED_TRIP_COLUMNS = [
    "trip_id",
    "service_type",
    "vendor_id",
    "dispatching_base_num",
    "pickup_at",
    "dropoff_at",
    "pickup_location_id",
    "dropoff_location_id",
    "passenger_count",
    "trip_distance_miles",
    "trip_duration_seconds",
    "fare_amount",
    "tip_amount",
    "tolls_amount",
    "total_amount",
    "payment_type",
    "shared_trip_flag",
    "wav_flag",
    "source_month",
    "source_file",
]


def infer_service(file_name: str | Path) -> str:
    name = Path(file_name).name
    for service in ("fhvhv", "yellow", "green", "fhv"):
        if name.startswith(f"{SERVICE_SPECS[service].file_prefix}_"):
            return service
    raise ValueError(f"Unsupported NYC TLC file name: {name}")


def source_month_from_name(file_name: str | Path) -> str:
    name = Path(file_name).name
    match = re.search(r"_(\d{4}-\d{2})\.parquet$", name)
    if not match:
        raise ValueError(f"Cannot infer source month from file name: {name}")
    return match.group(1)


def expected_raw_files(service: str) -> list[str]:
    spec = SERVICE_SPECS[service]
    return [f"{spec.file_prefix}_{month}.parquet" for month in ASSIGNED_MONTHS_BY_SERVICE[service]]


def raw_s3_prefix(bucket: str, service: str) -> str:
    if service not in SERVICE_SPECS:
        raise ValueError(f"Unsupported service: {service}")
    return f"s3a://{bucket}/raw/{service}/"
