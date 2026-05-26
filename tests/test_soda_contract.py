from pathlib import Path

import yaml


CHECK_DIR = Path("soda/checks")


def test_soda_checks_cover_raw_stage_and_final():
    for name in ["raw_checks.yml", "stage_checks.yml", "final_checks.yml"]:
        assert (CHECK_DIR / name).exists()
        assert yaml.safe_load((CHECK_DIR / name).read_text(encoding="utf-8"))


def test_soda_runner_registers_expected_views():
    text = Path("soda/run_soda_scan.py").read_text(encoding="utf-8")
    for view in ["raw_yellow_trip", "stg_trip", "fct_trip", "mrt_daily_service_metrics"]:
        assert view in text
    for view in [
        "mrt_dropoff_zone_metrics",
        "mrt_zone_pair_flow",
        "mrt_zone_hour_state",
        "mrt_zone_payment_state",
    ]:
        assert view in text
    assert "add_spark_session" in text
    assert "createOrReplaceTempView" in text
    assert "CREATE OR REPLACE TEMP VIEW {view_name}" in text
    assert "register_raw_views" in text
    assert "register_stage_views" in text
    assert "register_final_views" in text
    assert "s3a://{bucket}/raw/yellow/*.parquet" in text
    assert "warehouse_relation_path" in text
    assert "spark.table(" not in text


def test_sampler_writes_failed_check_column():
    text = Path("soda/csv_sampler.py").read_text(encoding="utf-8")
    assert '"Failed Check"' in text
    assert "to_csv" in text


def test_soda_checks_include_expected_quality_dimensions():
    all_checks = "\n".join(path.read_text(encoding="utf-8") for path in CHECK_DIR.glob("*.yml"))
    for expected in [
        "missing_count(pickup_at)",
        "invalid_count(service_type)",
        "stage_trip_id_unique_ratio",
        "final_trip_id_unique_ratio",
        "APPROX_COUNT_DISTINCT",
        "avg_speed_mph",
        "final_trip_count_not_above_stage",
        "pickup_zone_locations_resolve",
        "zone_hour_state_geometry_present",
        "zone_pair_flow_locations_resolve",
        "zone_payment_state_pickup_locations_resolve",
    ]:
        assert expected in all_checks
    assert "duplicate_percent(trip_id)" not in all_checks
