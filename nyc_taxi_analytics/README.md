# NYC Taxi Analytics dbt Project

This dbt project transforms NYC TLC trip Parquet files into raw, stage, and final lakehouse layers on Spark.

The raw layer reads service-scoped Parquet files from MinIO paths. The stage layer normalizes service-specific schemas into a conformed trip grain. The final layer exposes fact and mart models for analytics.
