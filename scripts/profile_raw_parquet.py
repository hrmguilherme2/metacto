from __future__ import annotations

import argparse
from datetime import date, datetime
from decimal import Decimal
import json
from pathlib import Path
import sys
from typing import Any

import pyarrow.parquet as pq

if __package__ in (None, ""):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from scripts.nyc_taxi_contracts import SERVICE_SPECS, infer_service


KEY_COLUMNS = {
    "yellow": [
        "tpep_pickup_datetime",
        "tpep_dropoff_datetime",
        "PULocationID",
        "DOLocationID",
        "passenger_count",
        "trip_distance",
        "fare_amount",
        "total_amount",
        "payment_type",
    ],
    "green": [
        "lpep_pickup_datetime",
        "lpep_dropoff_datetime",
        "PULocationID",
        "DOLocationID",
        "passenger_count",
        "trip_distance",
        "fare_amount",
        "total_amount",
        "payment_type",
    ],
    "fhv": [
        "pickup_datetime",
        "dropOff_datetime",
        "PUlocationID",
        "DOlocationID",
        "dispatching_base_num",
        "SR_Flag",
    ],
    "fhvhv": [
        "request_datetime",
        "pickup_datetime",
        "dropoff_datetime",
        "PULocationID",
        "DOLocationID",
        "trip_miles",
        "trip_time",
        "base_passenger_fare",
        "tips",
        "driver_pay",
        "shared_request_flag",
        "wav_request_flag",
    ],
}


def _json_value(value: Any) -> Any:
    if isinstance(value, datetime | date):
        return value.isoformat()
    if isinstance(value, Decimal):
        return float(value)
    if isinstance(value, bytes):
        return value.decode("utf-8")
    return value


def _column_statistics(parquet_file: pq.ParquetFile, column_name: str) -> dict[str, Any]:
    names = parquet_file.schema_arrow.names
    if column_name not in names:
        return {}

    column_index = names.index(column_name)
    mins: list[Any] = []
    maxs: list[Any] = []
    null_count = 0

    for row_group_index in range(parquet_file.metadata.num_row_groups):
        stats = parquet_file.metadata.row_group(row_group_index).column(column_index).statistics
        if stats is None:
            continue
        if stats.has_min_max:
            mins.append(stats.min)
            maxs.append(stats.max)
        if stats.null_count is not None:
            null_count += stats.null_count

    result: dict[str, Any] = {"nulls": null_count}
    if mins and maxs:
        result["min"] = _json_value(min(mins))
        result["max"] = _json_value(max(maxs))
    return result


def build_file_profile(path: Path) -> dict[str, Any]:
    parquet_file = pq.ParquetFile(path)
    service = infer_service(path)
    columns = {field.name: str(field.type) for field in parquet_file.schema_arrow}
    statistics = {
        column: _column_statistics(parquet_file, column)
        for column in KEY_COLUMNS[service]
        if column in columns
    }

    return {
        "file": path.name,
        "service": service,
        "rows": parquet_file.metadata.num_rows,
        "row_groups": parquet_file.metadata.num_row_groups,
        "columns": columns,
        "statistics": statistics,
    }


def build_service_profiles(raw_dir: Path) -> dict[str, dict[str, Any]]:
    profiles: dict[str, dict[str, Any]] = {}
    for service, spec in SERVICE_SPECS.items():
        file_profiles = [build_file_profile(path) for path in sorted(raw_dir.glob(spec.raw_glob))]
        profiles[service] = {
            "file_count": len(file_profiles),
            "total_rows": sum(profile["rows"] for profile in file_profiles),
            "files": file_profiles,
        }
    return profiles


def main() -> int:
    parser = argparse.ArgumentParser(description="Profile NYC TLC raw Parquet files using metadata.")
    parser.add_argument("--raw-dir", type=Path, default=Path("raw_parquet"))
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()

    profiles = build_service_profiles(args.raw_dir)
    text = json.dumps(profiles, indent=2, sort_keys=True)
    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(text + "\n", encoding="utf-8")
    else:
        print(text)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
