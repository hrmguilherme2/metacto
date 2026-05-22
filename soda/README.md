# Soda Data Quality

Soda checks are split by lakehouse layer:

- `checks/raw_checks.yml`
- `checks/stage_checks.yml`
- `checks/final_checks.yml`

Run the scan after dbt has built raw, stage, and final tables:

```bash
python soda/run_soda_scan.py --checks-dir soda/checks --artifacts-dir soda-artifacts
```

The runner creates a Spark session, registers dbt-built tables as temporary views, executes SodaCL checks, writes scan logs, and stores failed-row samples as CSV.
