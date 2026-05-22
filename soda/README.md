# Soda Data Quality

Soda checks are split by lakehouse layer:

- `checks/raw_checks.yml`
- `checks/stage_checks.yml`
- `checks/final_checks.yml`

Run the scan after dbt has built the lakehouse relations:

```bash
python soda/run_soda_scan.py --checks-dir soda/checks --artifacts-dir soda-artifacts
```

The runner creates a tuned Spark session, registers raw/stage/fact temporary views from the same lake paths and SQL logic used by dbt, reads final aggregate marts from the dbt warehouse path, executes SodaCL checks, writes scan logs, and stores failed-row samples as CSV.

Trip-id uniqueness checks use Spark `APPROX_COUNT_DISTINCT` ratios instead of Soda `duplicate_percent` so local scans avoid expensive exact full-table duplicate shuffles over the 100M-row trip views. Docker and Kubernetes expose `SPARK_DRIVER_MEMORY`, `SPARK_EXECUTOR_MEMORY`, `SPARK_SQL_SHUFFLE_PARTITIONS`, and `SPARK_MASTER` for tuning.
