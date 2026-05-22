from scripts.nyc_taxi_contracts import (
    CONFORMED_TRIP_COLUMNS,
    SERVICE_SPECS,
    expected_raw_files,
    infer_service,
    raw_s3_prefix,
    source_month_from_name,
)


def test_infer_service_uses_specific_fhvhv_prefix_before_fhv():
    assert infer_service("fhvhv_tripdata_2026-04.parquet") == "fhvhv"
    assert infer_service("fhv_tripdata_2026-03.parquet") == "fhv"


def test_each_service_has_raw_glob_and_source_columns():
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


def test_source_month_from_name_matches_tlc_file_names():
    assert source_month_from_name("yellow_tripdata_2026-01.parquet") == "2026-01"
    assert source_month_from_name("fhvhv_tripdata_2026-04.parquet") == "2026-04"


def test_expected_raw_files_cover_assigned_months():
    assert expected_raw_files("yellow") == [
        "yellow_tripdata_2026-01.parquet",
        "yellow_tripdata_2026-02.parquet",
        "yellow_tripdata_2026-03.parquet",
        "yellow_tripdata_2026-04.parquet",
    ]
    assert expected_raw_files("fhv") == [
        "fhv_tripdata_2026-01.parquet",
        "fhv_tripdata_2026-02.parquet",
        "fhv_tripdata_2026-03.parquet",
    ]
