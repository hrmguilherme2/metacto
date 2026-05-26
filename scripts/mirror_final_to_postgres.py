#!/usr/bin/env python3
from __future__ import annotations

import argparse
import copy
import csv
import json
import os
import subprocess
import sys
from dataclasses import dataclass
from datetime import date, datetime, time
from decimal import Decimal
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

import pyarrow as pa
import pyarrow.dataset as ds
import pyarrow.fs as pafs

try:
    import psycopg2  # type: ignore
except ImportError:  # pragma: no cover - optional dependency
    psycopg2 = None  # type: ignore


NULL_SENTINEL = r"\N"

_PSYCOPG_CONN = None


def _psycopg_connection(args: argparse.Namespace):
    """Return a cached psycopg2 connection bound to args.pg_dsn."""
    global _PSYCOPG_CONN
    if psycopg2 is None:
        raise RuntimeError(
            "--pg-dsn requires psycopg2 to be installed on the host "
            "(pip install psycopg2-binary)."
        )
    if _PSYCOPG_CONN is None or _PSYCOPG_CONN.closed:
        _PSYCOPG_CONN = psycopg2.connect(args.pg_dsn)
        _PSYCOPG_CONN.autocommit = True
    return _PSYCOPG_CONN


@dataclass(frozen=True)
class TableSpec:
    name: str
    primary_key: str
    indexes: tuple[tuple[str, ...], ...] = ()


@dataclass(frozen=True)
class ColumnSpec:
    name: str
    postgres_type: str
    not_null: bool = False


@dataclass(frozen=True)
class CompatibilityTableSpec:
    name: str
    columns: tuple[ColumnSpec, ...]
    primary_key: str | None = None
    indexes: tuple[tuple[str, ...], ...] = ()


APPROVED_TABLES: tuple[TableSpec, ...] = (
    TableSpec("dim__taxi_zone", "location_id", (("borough",), ("service_zone",))),
    TableSpec(
        "mrt__trip_volume_timegrain",
        "bucket_id",
        (("bucket_start",), ("grain",), ("service_type",)),
    ),
    TableSpec(
        "mrt__pickup_zone_metrics",
        "pickup_zone_metric_id",
        (("pickup_location_id",), ("service_type",), ("demand_tier",)),
    ),
    TableSpec(
        "mrt__dropoff_zone_metrics",
        "dropoff_zone_metric_id",
        (("dropoff_location_id",), ("service_type",)),
    ),
    TableSpec("mrt__payment_metrics", "payment_metric_id", (("service_type",), ("payment_type",))),
    TableSpec(
        "mrt__zone_hour_state",
        "zone_hour_state_id",
        (("bucket_start",), ("pickup_location_id",), ("service_type",), ("operating_state",)),
    ),
    TableSpec(
        "mrt__zone_pair_flow",
        "zone_pair_flow_id",
        (("pickup_location_id",), ("dropoff_location_id",), ("service_type",)),
    ),
    TableSpec(
        "mrt__zone_payment_state",
        "zone_payment_state_id",
        (("pickup_location_id",), ("service_type",), ("payment_type",), ("payment_state",)),
    ),
)

COMPATIBILITY_TABLES: tuple[CompatibilityTableSpec, ...] = (
    CompatibilityTableSpec(
        name="fct__trip",
        primary_key="trip_id",
        indexes=(("pickup_at",), ("pickup_location_id",), ("dropoff_location_id",), ("service_type",)),
        columns=(
            ColumnSpec("trip_id", "text", not_null=True),
            ColumnSpec("service_type", "text"),
            ColumnSpec("service_type_label", "text"),
            ColumnSpec("vendor_id", "integer"),
            ColumnSpec("dispatching_base_num", "text"),
            ColumnSpec("pickup_at", "timestamp"),
            ColumnSpec("dropoff_at", "timestamp"),
            ColumnSpec("pickup_location_id", "integer"),
            ColumnSpec("dropoff_location_id", "integer"),
            ColumnSpec("passenger_count", "integer"),
            ColumnSpec("trip_distance_miles", "double precision"),
            ColumnSpec("trip_duration_seconds", "bigint"),
            ColumnSpec("fare_amount", "double precision"),
            ColumnSpec("tip_amount", "double precision"),
            ColumnSpec("tolls_amount", "double precision"),
            ColumnSpec("total_amount", "double precision"),
            ColumnSpec("payment_type", "text"),
            ColumnSpec("payment_type_label", "text"),
            ColumnSpec("shared_trip_flag", "boolean"),
            ColumnSpec("wav_flag", "boolean"),
            ColumnSpec("source_month", "text"),
            ColumnSpec("source_file", "text"),
        ),
    ),
)


def postgres_identifier(name: str) -> str:
    return f'"{name.replace(chr(34), chr(34) * 2)}"'


def postgres_qualified_name(schema: str, table: str) -> str:
    return f"{postgres_identifier(schema)}.{postgres_identifier(table)}"


def postgres_type_for_arrow(field: pa.Field) -> str:
    field_type = field.type
    if pa.types.is_dictionary(field_type):
        field_type = field_type.value_type

    if pa.types.is_string(field_type) or pa.types.is_large_string(field_type):
        return "text"
    if pa.types.is_boolean(field_type):
        return "boolean"
    if pa.types.is_int8(field_type) or pa.types.is_int16(field_type) or pa.types.is_int32(field_type):
        return "integer"
    if pa.types.is_int64(field_type):
        return "bigint"
    if pa.types.is_uint8(field_type) or pa.types.is_uint16(field_type) or pa.types.is_uint32(field_type):
        return "bigint"
    if pa.types.is_uint64(field_type):
        return "numeric(20,0)"
    if pa.types.is_float32(field_type):
        return "real"
    if pa.types.is_float64(field_type):
        return "double precision"
    if pa.types.is_decimal(field_type):
        return f"numeric({field_type.precision},{field_type.scale})"
    if pa.types.is_timestamp(field_type):
        return "timestamp with time zone" if field_type.tz else "timestamp"
    if pa.types.is_date(field_type):
        return "date"
    if pa.types.is_time(field_type):
        return "time"
    if pa.types.is_binary(field_type) or pa.types.is_large_binary(field_type):
        return "bytea"
    return "text"


def rewrite_draft_source_configs(
    draft: dict[str, Any],
    *,
    connection_id: int,
    database_type: str = "POSTGRESQL",
) -> dict[str, Any]:
    rewritten = copy.deepcopy(draft)
    rewritten["connectionId"] = connection_id
    rewritten["databaseType"] = database_type

    def rewrite_node(node: Any) -> None:
        if isinstance(node, list):
            for item in node:
                rewrite_node(item)
            return

        if not isinstance(node, dict):
            return

        source_config = node.get("sourceConfig")
        if isinstance(source_config, dict) and _is_external_table_source_config(source_config):
            source_config["connectionId"] = connection_id
            source_config["databaseType"] = database_type

        for value in node.values():
            rewrite_node(value)

    rewrite_node(rewritten)
    return rewritten


def _is_external_table_source_config(config: dict[str, Any]) -> bool:
    return any(key in config for key in ("schemaName", "tableName", "columnName", "idColumn"))


def table_uri(warehouse_uri: str, schema: str, table_name: str) -> str:
    return f"{warehouse_uri.rstrip('/')}/{schema}.db/{table_name}"


def filesystem_and_path_for_uri(uri: str, args: argparse.Namespace) -> tuple[pafs.FileSystem | None, str]:
    parsed = urlparse(uri)
    if parsed.scheme in {"s3", "s3a"}:
        bucket_and_path = f"{parsed.netloc}{parsed.path}"
        return s3_filesystem(args), bucket_and_path.lstrip("/")
    if parsed.scheme in {"", "file"}:
        return None, str(Path(parsed.path if parsed.scheme == "file" else uri))
    raise ValueError(f"Unsupported source URI scheme for {uri!r}")


def s3_filesystem(args: argparse.Namespace) -> pafs.S3FileSystem:
    parsed = urlparse(args.s3_endpoint)
    scheme = parsed.scheme or "http"
    endpoint_override = parsed.netloc if parsed.netloc else args.s3_endpoint
    return pafs.S3FileSystem(
        access_key=args.s3_access_key,
        secret_key=args.s3_secret_key,
        endpoint_override=endpoint_override,
        scheme=scheme,
        region=args.s3_region,
    )


def open_table_dataset(spec: TableSpec, args: argparse.Namespace) -> ds.Dataset:
    uri = table_uri(args.warehouse_uri, args.source_schema, spec.name)
    filesystem, dataset_path = filesystem_and_path_for_uri(uri, args)
    return ds.dataset(dataset_path, filesystem=filesystem, format="parquet", partitioning="hive")


def create_table_sql(schema: str, table: str, fields: list[pa.Field]) -> str:
    columns = ",\n  ".join(
        f"{postgres_identifier(field.name)} {postgres_type_for_arrow(field)}" for field in fields
    )
    qualified = postgres_qualified_name(schema, table)
    return f"""
CREATE SCHEMA IF NOT EXISTS {postgres_identifier(schema)};
DROP TABLE IF EXISTS {qualified};
CREATE TABLE {qualified} (
  {columns}
);
"""


def post_copy_sql(schema: str, spec: TableSpec, fields: list[pa.Field]) -> str:
    field_names = {field.name for field in fields}
    qualified = postgres_qualified_name(schema, spec.name)
    statements = [
        f"ALTER TABLE {qualified} ALTER COLUMN {postgres_identifier(spec.primary_key)} SET NOT NULL;",
        f"ALTER TABLE {qualified} ADD PRIMARY KEY ({postgres_identifier(spec.primary_key)});",
    ]
    for index_columns in spec.indexes:
        if not set(index_columns) <= field_names:
            continue
        index_name = f"{spec.name}_{'_'.join(index_columns)}_idx"
        quoted_columns = ", ".join(postgres_identifier(column) for column in index_columns)
        statements.append(
            f"CREATE INDEX {postgres_identifier(index_name[:60])} ON {qualified} ({quoted_columns});"
        )
    statements.append(f"ANALYZE {qualified};")
    return "\n".join(statements) + "\n"


def create_compatibility_table_sql(schema: str, spec: CompatibilityTableSpec) -> str:
    qualified = postgres_qualified_name(schema, spec.name)
    column_lines = [
        f"{postgres_identifier(column.name)} {column.postgres_type}{' NOT NULL' if column.not_null else ''}"
        for column in spec.columns
    ]
    constraints: list[str] = []
    if spec.primary_key is not None:
        constraints.append(f"PRIMARY KEY ({postgres_identifier(spec.primary_key)})")
    table_items = ",\n  ".join(column_lines + constraints)
    statements = [
        f"CREATE SCHEMA IF NOT EXISTS {postgres_identifier(schema)};",
        f"CREATE TABLE IF NOT EXISTS {qualified} (\n  {table_items}\n);",
    ]
    for index_columns in spec.indexes:
        index_name = f"{spec.name}_{'_'.join(index_columns)}_idx"
        quoted_columns = ", ".join(postgres_identifier(column) for column in index_columns)
        statements.append(
            f"CREATE INDEX IF NOT EXISTS {postgres_identifier(index_name[:60])} "
            f"ON {qualified} ({quoted_columns});"
        )
    statements.append(f"ANALYZE {qualified};")
    return "\n".join(statements) + "\n"


def create_compatibility_tables(args: argparse.Namespace) -> int:
    for spec in COMPATIBILITY_TABLES:
        print(f"creating compatibility table {args.target_schema}.{spec.name}")
        sql = create_compatibility_table_sql(args.target_schema, spec)
        if args.dry_run:
            print(sql)
            continue
        run_psql(sql, args)
    return 0


def run_psql(sql: str, args: argparse.Namespace) -> None:
    if getattr(args, "pg_dsn", None):
        conn = _psycopg_connection(args)
        with conn.cursor() as cur:
            cur.execute(sql)
        return
    result = subprocess.run(
        psql_command(args),
        check=False,
        input=sql,
        text=True,
        capture_output=True,
    )
    if result.returncode != 0:
        raise RuntimeError(
            "psql failed\n"
            f"stdout:\n{result.stdout}\n"
            f"stderr:\n{result.stderr}\n"
            f"sql:\n{sql}"
        )


def psql_command(args: argparse.Namespace) -> list[str]:
    if getattr(args, "pg_dsn", None):
        return [
            "docker",
            "run",
            "--rm",
            "-i",
            "-e",
            f"PGPASSWORD={args.pg_password}",
            args.pg_client_image,
            "psql",
            args.pg_dsn,
            "-v",
            "ON_ERROR_STOP=1",
            "-q",
        ]
    return [
        "docker",
        "exec",
        "-i",
        "-e",
        f"PGPASSWORD={args.pg_password}",
        args.pg_container,
        "psql",
        "-v",
        "ON_ERROR_STOP=1",
        "-U",
        args.pg_user,
        "-d",
        args.pg_database,
        "-q",
    ]


def copy_dataset_to_postgres(dataset: ds.Dataset, spec: TableSpec, args: argparse.Namespace) -> int:
    fields = list(dataset.schema)
    columns = [field.name for field in fields]
    qualified = postgres_qualified_name(args.target_schema, spec.name)
    copy_sql = (
        f"COPY {qualified} ({', '.join(postgres_identifier(column) for column in columns)}) "
        f"FROM STDIN WITH (FORMAT csv, NULL '{NULL_SENTINEL}')"
    )

    if getattr(args, "pg_dsn", None):
        return _copy_dataset_via_psycopg(dataset, spec, args, columns, copy_sql)

    process = subprocess.Popen(
        psql_command(args) + ["-c", copy_sql],
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    assert process.stdin is not None
    writer = csv.writer(process.stdin, lineterminator="\n")
    rows = 0
    try:
        for batch in dataset.to_batches(batch_size=args.batch_size):
            for row in batch.to_pylist():
                writer.writerow([copy_value(row[column]) for column in columns])
                rows += 1
    except BrokenPipeError:
        pass
    finally:
        try:
            process.stdin.close()
        except BrokenPipeError:
            pass
        process.stdin = None
    stdout, stderr = process.communicate()
    if process.returncode != 0:
        raise RuntimeError(
            f"COPY failed for {spec.name} after streaming {rows} rows\n"
            f"stdout:\n{stdout}\nstderr:\n{stderr}"
        )
    return rows


def _copy_dataset_via_psycopg(
    dataset: ds.Dataset,
    spec: TableSpec,
    args: argparse.Namespace,
    columns: list[str],
    copy_sql: str,
) -> int:
    """Stream CSV rows into Postgres COPY through a single persistent psycopg2 cursor.

    The chunk reader buffers one Arrow batch at a time, encodes it as CSV bytes,
    and feeds those bytes to psycopg2.copy_expert on demand. Memory stays bounded
    to one batch (~args.batch_size rows) while the COPY runs over the wire.
    """
    import io

    conn = _psycopg_connection(args)
    rows = 0

    class _ChunkReader:
        """File-like producing UTF-8 CSV bytes from row batches on demand."""

        def __init__(self) -> None:
            self._chunks: list[bytes] = []
            self._chunk_index = 0
            self._chunk_pos = 0
            self._batches = iter(dataset.to_batches(batch_size=args.batch_size))
            self._exhausted = False

        def _produce_next_chunk(self) -> bool:
            try:
                batch = next(self._batches)
            except StopIteration:
                self._exhausted = True
                return False
            text_buf = io.StringIO()
            w = csv.writer(text_buf, lineterminator="\n")
            nonlocal rows
            for row in batch.to_pylist():
                w.writerow([copy_value(row[column]) for column in columns])
                rows += 1
            self._chunks.append(text_buf.getvalue().encode("utf-8"))
            return True

        def read(self, size: int = -1) -> bytes:
            if size is None or size < 0:
                out_parts: list[bytes] = []
                while self._chunk_index < len(self._chunks) or not self._exhausted:
                    if self._chunk_index >= len(self._chunks):
                        if not self._produce_next_chunk():
                            break
                        continue
                    chunk = self._chunks[self._chunk_index]
                    out_parts.append(chunk[self._chunk_pos :])
                    self._chunk_index += 1
                    self._chunk_pos = 0
                return b"".join(out_parts)

            out = bytearray()
            remaining = size
            while remaining > 0:
                if self._chunk_index >= len(self._chunks):
                    if not self._produce_next_chunk():
                        break
                    continue
                chunk = self._chunks[self._chunk_index]
                available = chunk[self._chunk_pos :]
                take = min(len(available), remaining)
                out += available[:take]
                self._chunk_pos += take
                remaining -= take
                if self._chunk_pos >= len(chunk):
                    self._chunk_index += 1
                    self._chunk_pos = 0
            return bytes(out)

        def readline(self, size: int = -1) -> bytes:  # pragma: no cover - copy_expert uses read()
            return self.read(size if size and size > 0 else 65536)

    reader = _ChunkReader()
    with conn.cursor() as cur:
        cur.copy_expert(copy_sql, reader)
    return rows


def copy_value(value: Any) -> Any:
    if value is None:
        return NULL_SENTINEL
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, datetime):
        return value.isoformat(sep=" ")
    if isinstance(value, (date, time)):
        return value.isoformat()
    if isinstance(value, bytes):
        return "\\x" + value.hex()
    if isinstance(value, Decimal):
        return str(value)
    if isinstance(value, (dict, list)):
        return json.dumps(value, separators=(",", ":"))
    return value


def mirror_table(spec: TableSpec, args: argparse.Namespace) -> int:
    dataset = open_table_dataset(spec, args)
    fields = list(dataset.schema)
    field_names = {field.name for field in fields}
    if spec.primary_key not in field_names:
        raise ValueError(f"{spec.name} is missing primary key column {spec.primary_key}")

    print(f"mirroring {spec.name} from {table_uri(args.warehouse_uri, args.source_schema, spec.name)}")
    if args.dry_run:
        print(create_table_sql(args.target_schema, spec.name, fields))
        print(post_copy_sql(args.target_schema, spec, fields))
        return 0

    run_psql(create_table_sql(args.target_schema, spec.name, fields), args)
    rows = copy_dataset_to_postgres(dataset, spec, args)
    run_psql(post_copy_sql(args.target_schema, spec, fields), args)
    print(f"mirrored {spec.name}: {rows} rows")
    return rows


def selected_table_specs(table_names: list[str] | None) -> list[TableSpec]:
    if not table_names:
        return list(APPROVED_TABLES)
    by_name = {table.name: table for table in APPROVED_TABLES}
    unknown = sorted(set(table_names) - set(by_name))
    if unknown:
        raise ValueError(f"Unknown or unapproved table(s): {', '.join(unknown)}")
    return [by_name[name] for name in table_names]


def parse_args(argv: list[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Mirror approved NYC taxi final Parquet tables into Postgres.")
    parser.add_argument(
        "--warehouse-uri",
        default=os.environ.get("NYC_TAXI_WAREHOUSE_URI", "s3://nyc-taxi-lakehouse/warehouse"),
        help="Source warehouse URI. Default: s3://nyc-taxi-lakehouse/warehouse",
    )
    parser.add_argument("--source-schema", default=os.environ.get("NYC_TAXI_SOURCE_SCHEMA", "nyc_taxi_final"))
    parser.add_argument("--target-schema", default=os.environ.get("NYC_TAXI_TARGET_SCHEMA", "nyc_taxi_final"))
    parser.add_argument("--table", action="append", dest="tables", help="Approved table to mirror. Repeatable.")
    parser.add_argument("--batch-size", type=int, default=int(os.environ.get("POSTGRES_MIRROR_BATCH_SIZE", "65536")))
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument(
        "--compatibility-only",
        action="store_true",
        help="Only create lightweight compatibility tables needed by the deployed ontology.",
    )
    parser.add_argument(
        "--skip-compatibility-tables",
        action="store_true",
        help="Skip creating lightweight compatibility tables after mirroring.",
    )
    parser.add_argument("--s3-endpoint", default=os.environ.get("NYC_TAXI_S3_ENDPOINT", "http://localhost:19000"))
    parser.add_argument("--s3-access-key", default=os.environ.get("AWS_ACCESS_KEY_ID", "minioadmin"))
    parser.add_argument("--s3-secret-key", default=os.environ.get("AWS_SECRET_ACCESS_KEY", "minioadmin"))
    parser.add_argument("--s3-region", default=os.environ.get("AWS_REGION", "us-east-1"))
    parser.add_argument("--pg-container", default=os.environ.get("POSTGRES_CONTAINER", "server-postgres-1"))
    parser.add_argument("--pg-database", default=os.environ.get("POSTGRES_DB", "gsoftware"))
    parser.add_argument("--pg-user", default=os.environ.get("POSTGRES_USER", "postgres"))
    parser.add_argument("--pg-password", default=os.environ.get("POSTGRES_PASSWORD", "postgres"))
    parser.add_argument(
        "--pg-dsn",
        default=os.environ.get("POSTGRES_DSN"),
        help=(
            "Full PostgreSQL connection URI (e.g. postgresql://user:pass@host:5432/db). "
            "When set, the script runs psql in an ephemeral `docker run` container against "
            "that DSN instead of `docker exec` against --pg-container. Use the session-mode "
            "pooler (port 5432) for Supabase, not the transaction pooler."
        ),
    )
    parser.add_argument(
        "--pg-client-image",
        default=os.environ.get("POSTGRES_CLIENT_IMAGE", "postgres:16"),
        help="Docker image with a `psql` client used when --pg-dsn is provided.",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv if argv is not None else sys.argv[1:])
    if args.compatibility_only:
        create_compatibility_tables(args)
        print("total mirrored rows: 0")
        return 0

    total_rows = 0
    for spec in selected_table_specs(args.tables):
        total_rows += mirror_table(spec, args)
    if not args.skip_compatibility_tables:
        create_compatibility_tables(args)
    print(f"total mirrored rows: {total_rows}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
