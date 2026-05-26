from pathlib import Path

import yaml


PROJECT = Path("nyc_taxi_analytics")


EXPECTED_MODELS = {
    "raw": {
        "raw__yellow_trip.sql",
        "raw__green_trip.sql",
        "raw__fhv_trip.sql",
        "raw__fhvhv_trip.sql",
        "schema.yml",
    },
    "stage": {
        "stg__yellow_trip.sql",
        "stg__green_trip.sql",
        "stg__fhv_trip.sql",
        "stg__fhvhv_trip.sql",
        "stg__trip.sql",
        "schema.yml",
    },
    "final": {
        "dim__taxi_zone.sql",
        "fct__trip.sql",
        "mrt__daily_service_metrics.sql",
        "mrt__dropoff_zone_metrics.sql",
        "mrt__location_pair_metrics.sql",
        "mrt__payment_metrics.sql",
        "mrt__pickup_zone_metrics.sql",
        "mrt__trip_volume_timegrain.sql",
        "mrt__zone_hour_state.sql",
        "mrt__zone_pair_flow.sql",
        "mrt__zone_payment_state.sql",
        "schema.yml",
    },
}

RAW_TIMESTAMP_COLUMNS = {
    "raw__yellow_trip.sql": ["tpep_pickup_datetime", "tpep_dropoff_datetime"],
    "raw__green_trip.sql": ["lpep_pickup_datetime", "lpep_dropoff_datetime"],
    "raw__fhv_trip.sql": ["pickup_datetime", "dropOff_datetime"],
    "raw__fhvhv_trip.sql": [
        "request_datetime",
        "on_scene_datetime",
        "pickup_datetime",
        "dropoff_datetime",
    ],
}


def test_dbt_project_exists_with_required_layers():
    assert (PROJECT / "dbt_project.yml").exists()
    for layer in ["raw", "stage", "final"]:
        assert (PROJECT / "models" / layer).is_dir()


def test_taxi_zone_lookup_seed_exists():
    assert (PROJECT / "seeds" / "taxi_zone_lookup.csv").exists()


def test_dbt_project_contains_expected_model_files():
    for layer, expected in EXPECTED_MODELS.items():
        actual = {path.name for path in (PROJECT / "models" / layer).iterdir()}
        assert expected <= actual


def test_final_models_only_reference_stage_models():
    for model in (PROJECT / "models" / "final").glob("*.sql"):
        sql = model.read_text(encoding="utf-8")
        assert "ref('raw__" not in sql
        assert 'ref("raw__' not in sql
        assert "parquet.`" not in sql


def test_raw_models_read_from_configured_parquet_paths():
    for model in (PROJECT / "models" / "raw").glob("raw__*.sql"):
        sql = model.read_text(encoding="utf-8")
        assert "parquet.`{{ var(" in sql
        assert "input_file_name()" in sql
        assert "source_month" in sql


def test_raw_models_cast_parquet_timestamp_ntz_columns_for_hive_tables():
    for model_name, columns in RAW_TIMESTAMP_COLUMNS.items():
        sql = (PROJECT / "models" / "raw" / model_name).read_text(encoding="utf-8")
        for column in columns:
            assert f"cast({column} as timestamp) as {column}" in sql


def test_dbt_project_uses_raw_stage_final_tags():
    config = yaml.safe_load((PROJECT / "dbt_project.yml").read_text(encoding="utf-8"))
    models = config["models"]["nyc_taxi_analytics"]
    assert set(models) >= {"raw", "stage", "final"}
    assert models["raw"]["+tags"] == ["raw"]
    assert models["stage"]["+tags"] == ["stage"]
    assert models["final"]["+tags"] == ["final"]


def test_taxi_zone_seed_is_loaded_to_final_schema_without_quoted_columns():
    config = yaml.safe_load((PROJECT / "dbt_project.yml").read_text(encoding="utf-8"))
    seeds = config["seeds"]["nyc_taxi_analytics"]
    assert seeds["+schema"] == "final"
    assert seeds["+quote_columns"] is False


def test_medallion_materializations_avoid_rewriting_large_trip_layers():
    config = yaml.safe_load((PROJECT / "dbt_project.yml").read_text(encoding="utf-8"))
    models = config["models"]["nyc_taxi_analytics"]
    assert models["raw"]["+materialized"] == "view"
    assert models["stage"]["+materialized"] == "view"
    assert models["final"]["+materialized"] == "table"
    assert models["final"]["fct__trip"]["+materialized"] == "view"


def test_final_dbt_tables_are_written_as_parquet():
    config = yaml.safe_load((PROJECT / "dbt_project.yml").read_text(encoding="utf-8"))
    final_config = config["models"]["nyc_taxi_analytics"]["final"]
    assert final_config["+file_format"] == "parquet"


def test_final_layer_declares_dbt_level_postgres_serving_operation():
    config = yaml.safe_load((PROJECT / "dbt_project.yml").read_text(encoding="utf-8"))
    vars_config = config["vars"]

    for var_name in [
        "postgres_jdbc_url",
        "postgres_schema",
        "postgres_user",
        "postgres_password",
        "postgres_driver",
        "postgres_publish_models",
        "postgres_compatibility_models",
    ]:
        assert var_name in vars_config

    assert vars_config["postgres_schema"] == "{{ env_var('NYC_TAXI_POSTGRES_SCHEMA', 'nyc_taxi_final') }}"
    assert vars_config["postgres_driver"] == "{{ env_var('NYC_TAXI_POSTGRES_DRIVER', 'org.postgresql.Driver') }}"

    publish_models = set(vars_config["postgres_publish_models"])
    expected_publish_models = {
        "dim__taxi_zone",
        "mrt__daily_service_metrics",
        "mrt__dropoff_zone_metrics",
        "mrt__location_pair_metrics",
        "mrt__payment_metrics",
        "mrt__pickup_zone_metrics",
        "mrt__trip_volume_timegrain",
        "mrt__zone_hour_state",
        "mrt__zone_pair_flow",
        "mrt__zone_payment_state",
        "fct__trip",
    }
    assert expected_publish_models <= publish_models
    assert vars_config["postgres_compatibility_models"] == []
    assert "compatibility_schema_only" not in str(config["models"]["nyc_taxi_analytics"]["final"].get("fct__trip", {}))


def test_postgres_publish_macro_uses_spark_jdbc_not_mirror_script():
    macro = PROJECT / "macros" / "publish_final_to_postgres.sql"

    assert macro.exists()

    sql = macro.read_text(encoding="utf-8")
    assert "macro publish_final_layer_to_postgres" in sql
    assert "USING org.apache.spark.sql.jdbc" in sql
    assert "CREATE TABLE" in sql
    assert "var('postgres_jdbc_url')" in sql
    assert "var('postgres_schema')" in sql
    assert "var('postgres_user')" in sql
    assert "var('postgres_password')" in sql
    assert "var('postgres_write_partitions'" in sql
    assert "COALESCE(" in sql
    assert "scripts/mirror_final_to_postgres.py" not in sql


def test_trip_volume_timegrain_declares_visualization_grains():
    sql = (PROJECT / "models" / "final" / "mrt__trip_volume_timegrain.sql").read_text(encoding="utf-8")
    assert "'hour' as grain" in sql
    assert "'day' as grain" in sql
    assert "'week' as grain" in sql


def test_pickup_zone_metrics_requires_zone_enrichment():
    sql = (PROJECT / "models" / "final" / "mrt__pickup_zone_metrics.sql").read_text(encoding="utf-8").lower()
    assert "left join" not in sql
    assert "join {{ ref('dim__taxi_zone') }} zone" in sql

    schema = yaml.safe_load((PROJECT / "models" / "final" / "schema.yml").read_text(encoding="utf-8"))
    pickup_zone_metrics = next(
        model for model in schema["models"] if model["name"] == "mrt__pickup_zone_metrics"
    )
    columns = {column["name"]: column for column in pickup_zone_metrics["columns"]}

    relationship_tests = columns["pickup_location_id"]["tests"]
    assert any(
        isinstance(test, dict)
        and "relationships" in test
        and test["relationships"]["field"] == "location_id"
        for test in relationship_tests
    )

    for column_name in ["pickup_borough", "pickup_zone_name", "pickup_service_zone"]:
        assert "not_null" in columns[column_name]["tests"]


def test_final_trip_id_uses_memory_bounded_uniqueness_check():
    schema = yaml.safe_load((PROJECT / "models" / "final" / "schema.yml").read_text(encoding="utf-8"))
    fct_trip = next(model for model in schema["models"] if model["name"] == "fct__trip")
    trip_id = next(column for column in fct_trip["columns"] if column["name"] == "trip_id")
    tests = trip_id["tests"]
    assert "unique" not in tests
    assert any("approx_unique_ratio" in test for test in tests if isinstance(test, dict))
    assert any(test.get("approx_unique_ratio", {}).get("rsd") == 0.01 for test in tests if isinstance(test, dict))
    macro = (PROJECT / "macros" / "approx_unique_ratio.sql").read_text(encoding="utf-8")
    assert "approx_count_distinct" in macro


def test_decision_marts_are_final_layer_and_geometry_backed():
    final_models = PROJECT / "models" / "final"
    dim_sql = (final_models / "dim__taxi_zone.sql").read_text(encoding="utf-8").lower()

    assert "taxi_zone_geometry" in dim_sql
    assert "geometry_geojson" in dim_sql
    assert "centroid_longitude" in dim_sql
    assert "centroid_latitude" in dim_sql
    assert "left join {{ ref('taxi_zone_geometry') }} geometry" in dim_sql

    for model_name in [
        "mrt__dropoff_zone_metrics.sql",
        "mrt__zone_pair_flow.sql",
        "mrt__zone_hour_state.sql",
        "mrt__zone_payment_state.sql",
    ]:
        sql = (final_models / model_name).read_text(encoding="utf-8").lower()
        assert "ref('stg__trip')" in sql
        assert "ref('raw__" not in sql
        assert "parquet.`" not in sql


def test_stage_and_final_schema_yml_document_models():
    for layer in ["stage", "final"]:
        schema = yaml.safe_load((PROJECT / "models" / layer / "schema.yml").read_text(encoding="utf-8"))
        model_names = {item["name"] for item in schema["models"]}
        for model_file in EXPECTED_MODELS[layer]:
            if model_file.endswith(".sql"):
                assert model_file.removesuffix(".sql") in model_names
