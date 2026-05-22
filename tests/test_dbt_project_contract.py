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
        "fct__trip.sql",
        "mrt__daily_service_metrics.sql",
        "mrt__location_pair_metrics.sql",
        "mrt__payment_metrics.sql",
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


def test_stage_and_final_schema_yml_document_models():
    for layer in ["stage", "final"]:
        schema = yaml.safe_load((PROJECT / "models" / layer / "schema.yml").read_text(encoding="utf-8"))
        model_names = {item["name"] for item in schema["models"]}
        for model_file in EXPECTED_MODELS[layer]:
            if model_file.endswith(".sql"):
                assert model_file.removesuffix(".sql") in model_names
