from __future__ import annotations

import argparse
from pathlib import Path
import sys
from typing import Any

if __package__ in (None, ""):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from scripts.nyc_taxi_contracts import infer_service


def object_key_for_raw_file(path: Path) -> str:
    service = infer_service(path)
    return f"raw/{service}/{path.name}"


def plan_uploads(raw_dir: Path) -> list[dict[str, Any]]:
    uploads: list[dict[str, Any]] = []
    for path in sorted(raw_dir.rglob("*.parquet")):
        try:
            key = object_key_for_raw_file(path)
        except ValueError:
            continue

        uploads.append({"source": path, "key": key})
    return uploads


def upload_file(
    *,
    endpoint_url: str,
    bucket: str,
    access_key: str,
    secret_key: str,
    source: Path,
    key: str,
) -> None:
    import boto3

    client = boto3.client(
        "s3",
        endpoint_url=endpoint_url,
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
    )
    existing_buckets = {item["Name"] for item in client.list_buckets()["Buckets"]}
    if bucket not in existing_buckets:
        client.create_bucket(Bucket=bucket)
    client.upload_file(str(source), bucket, key)


def main() -> int:
    parser = argparse.ArgumentParser(description="Load local NYC TLC raw Parquet files into MinIO.")
    parser.add_argument("--raw-dir", type=Path, default=Path("raw_parquet"))
    parser.add_argument("--endpoint-url", default="http://localhost:9000")
    parser.add_argument("--bucket", default="nyc-taxi-lakehouse")
    parser.add_argument("--access-key", default="minioadmin")
    parser.add_argument("--secret-key", default="minioadmin")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    uploads = plan_uploads(args.raw_dir)
    if not uploads:
        raise FileNotFoundError(f"No NYC TLC Parquet files found under {args.raw_dir}")

    for item in uploads:
        source = item["source"]
        key = item["key"]
        print(f"{source} -> s3://{args.bucket}/{key}")
        if not args.dry_run:
            upload_file(
                endpoint_url=args.endpoint_url,
                bucket=args.bucket,
                access_key=args.access_key,
                secret_key=args.secret_key,
                source=source,
                key=key,
            )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
