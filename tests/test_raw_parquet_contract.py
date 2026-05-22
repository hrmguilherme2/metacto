from pathlib import Path

import pyarrow.parquet as pq
import tomllib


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


def test_project_declares_raw_contract_test_dependencies():
    config = tomllib.loads(Path("pyproject.toml").read_text())
    dependencies = set(config["project"]["dependencies"])
    assert "pyarrow>=16,<20" in dependencies
    assert "pytest>=8,<9" in dependencies
    assert config["tool"]["setuptools"]["py-modules"] == []
