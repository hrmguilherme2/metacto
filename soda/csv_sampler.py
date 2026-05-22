from __future__ import annotations

from datetime import date, datetime
from decimal import Decimal
import json
from pathlib import Path
import re

import pandas as pd
from soda.sampler.sample_context import SampleContext
from soda.sampler.sample_ref import SampleRef
from soda.sampler.sampler import Sampler


DEFAULT_SAMPLES_DIR = Path("soda-artifacts/samples")


class CsvSampler(Sampler):
    def __init__(self, samples_dir: Path = DEFAULT_SAMPLES_DIR) -> None:
        self.samples_dir = samples_dir

    @staticmethod
    def json_serializer(value):
        if isinstance(value, datetime | date):
            return value.isoformat()
        if isinstance(value, Decimal):
            return float(value)
        raise TypeError(f"Type {type(value)} is not JSON serializable")

    def store_sample(self, sample_context: SampleContext) -> SampleRef:
        check_name = sample_context.check_name or sample_context.sample_name
        rows = sample_context.sample.get_rows()
        schema = sample_context.sample.get_schema()
        columns = [column["name"] for column in schema.get_dict()]
        json_data = json.dumps(rows, default=self.json_serializer)
        exceptions_df = pd.read_json(json_data) if rows else pd.DataFrame(columns=columns)
        exceptions_df.columns = columns
        exceptions_df.insert(0, "Failed Check", check_name)

        self.samples_dir.mkdir(parents=True, exist_ok=True)
        sample_path = self.samples_dir / f"{self._slugify(check_name)}.csv"
        exceptions_df.to_csv(sample_path, index=False, encoding="utf-8")

        return SampleRef(
            name=check_name,
            schema=schema,
            total_row_count=len(rows),
            stored_row_count=len(rows),
            type="csv",
            link=str(sample_path),
            link_text=str(sample_path),
        )

    @staticmethod
    def _slugify(value: str) -> str:
        slug = re.sub(r"[^a-zA-Z0-9]+", "_", value.strip().lower()).strip("_")
        return slug or "sample"
