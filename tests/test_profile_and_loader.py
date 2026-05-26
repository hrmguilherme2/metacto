from pathlib import Path
import subprocess
import sys

from scripts.load_raw_to_minio import object_key_for_raw_file, plan_uploads
from scripts.profile_raw_parquet import build_file_profile, build_service_profiles


def test_object_key_for_raw_file_keeps_service_and_filename():
    path = Path("raw_parquet/yellow_tripdata_2026-01.parquet")
    assert object_key_for_raw_file(path) == "raw/yellow/yellow_tripdata_2026-01.parquet"


def test_plan_uploads_covers_assigned_files_without_mutating_source():
    uploads = plan_uploads(Path("raw_parquet"))
    keys = [item["key"] for item in uploads]
    assert "raw/fhvhv/fhvhv_tripdata_2026-04.parquet" in keys
    assert "raw/fhv/fhv_tripdata_2026-03.parquet" in keys
    assert all(item["source"].exists() for item in uploads)


def test_plan_uploads_recurses_into_month_folders_for_supported_services():
    uploads = plan_uploads(Path("raw_parquet"))
    keys = {item["key"] for item in uploads}

    assert "raw/yellow/yellow_tripdata_2025-01.parquet" in keys
    assert "raw/green/green_tripdata_2025-02.parquet" in keys
    assert "raw/fhv/fhv_tripdata_2025-03.parquet" in keys
    assert "raw/fhvhv/fhvhv_tripdata_2025-03.parquet" in keys


def test_build_file_profile_reads_schema_without_full_scan():
    profile = build_file_profile(Path("raw_parquet/green_tripdata_2026-01.parquet"))
    assert profile["service"] == "green"
    assert profile["rows"] > 0
    assert profile["row_groups"] == 1
    assert "lpep_pickup_datetime" in profile["columns"]
    assert "lpep_pickup_datetime" in profile["statistics"]


def test_build_service_profiles_summarizes_total_rows():
    profiles = build_service_profiles(Path("raw_parquet"))
    assert profiles["yellow"]["file_count"] == 4
    assert profiles["green"]["total_rows"] == 166091


def test_profile_cli_can_run_as_direct_script():
    result = subprocess.run(
        [sys.executable, "scripts/profile_raw_parquet.py", "--raw-dir", "raw_parquet"],
        check=False,
        capture_output=True,
        text=True,
    )
    assert result.returncode == 0, result.stderr
    assert '"yellow"' in result.stdout


def test_loader_cli_can_run_as_direct_script_dry_run():
    result = subprocess.run(
        [sys.executable, "scripts/load_raw_to_minio.py", "--raw-dir", "raw_parquet", "--dry-run"],
        check=False,
        capture_output=True,
        text=True,
    )
    assert result.returncode == 0, result.stderr
    assert "raw/yellow/yellow_tripdata_2026-01.parquet" in result.stdout
