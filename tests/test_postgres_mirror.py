import pyarrow as pa

from scripts.mirror_final_to_postgres import (
    APPROVED_TABLES,
    COMPATIBILITY_TABLES,
    create_compatibility_table_sql,
    postgres_identifier,
    postgres_type_for_arrow,
    rewrite_draft_source_configs,
)


def test_postgres_mirror_uses_approved_dashboard_safe_tables():
    assert [table.name for table in APPROVED_TABLES] == [
        "dim__taxi_zone",
        "mrt__trip_volume_timegrain",
        "mrt__pickup_zone_metrics",
        "mrt__dropoff_zone_metrics",
        "mrt__payment_metrics",
        "mrt__zone_hour_state",
        "mrt__zone_pair_flow",
        "mrt__zone_payment_state",
    ]
    assert {table.name: table.primary_key for table in APPROVED_TABLES}["mrt__zone_hour_state"] == (
        "zone_hour_state_id"
    )
    assert "fct__trip" not in [table.name for table in APPROVED_TABLES]


def test_postgres_mirror_declares_empty_fact_compatibility_table():
    assert [table.name for table in COMPATIBILITY_TABLES] == ["fct__trip"]
    fct_trip = COMPATIBILITY_TABLES[0]

    assert fct_trip.primary_key == "trip_id"
    assert {column.name for column in fct_trip.columns} >= {
        "trip_id",
        "service_type",
        "pickup_at",
        "dropoff_at",
        "pickup_location_id",
        "dropoff_location_id",
        "payment_type_label",
    }


def test_compatibility_table_sql_is_idempotent_and_empty():
    sql = create_compatibility_table_sql("nyc_taxi_final", COMPATIBILITY_TABLES[0])

    assert "CREATE TABLE IF NOT EXISTS" in sql
    assert '"fct__trip"' in sql
    assert '"trip_id" text NOT NULL' in sql
    assert "PRIMARY KEY" in sql
    assert "INSERT" not in sql


def test_rewrite_draft_source_configs_targets_postgresql_connection_without_mutating_input():
    draft = {
        "connectionId": 1058,
        "databaseType": "SPARK",
        "types": [
            {
                "properties": [
                    {
                        "sourceKind": "EXTERNAL",
                        "sourceConfig": {
                            "connectionId": 1058,
                            "databaseType": "SPARK",
                            "schemaName": "nyc_taxi_final",
                            "tableName": "mrt__zone_hour_state",
                            "columnName": "zone_hour_state_id",
                            "idColumn": "zone_hour_state_id",
                        },
                    },
                    {
                        "sourceKind": "COMPUTED",
                        "sourceConfig": {"sourceObjectTypeApiName": "ZoneHourState"},
                    },
                ],
            }
        ],
    }

    rewritten = rewrite_draft_source_configs(draft, connection_id=2001)

    assert rewritten["connectionId"] == 2001
    assert rewritten["databaseType"] == "POSTGRESQL"
    assert rewritten["types"][0]["properties"][0]["sourceConfig"]["connectionId"] == 2001
    assert rewritten["types"][0]["properties"][0]["sourceConfig"]["databaseType"] == "POSTGRESQL"
    assert rewritten["types"][0]["properties"][1]["sourceConfig"] == {"sourceObjectTypeApiName": "ZoneHourState"}
    assert draft["connectionId"] == 1058
    assert draft["types"][0]["properties"][0]["sourceConfig"]["databaseType"] == "SPARK"


def test_postgres_identifier_quotes_sql_names():
    assert postgres_identifier("mrt__zone_hour_state") == '"mrt__zone_hour_state"'
    assert postgres_identifier('bad"name') == '"bad""name"'


def test_arrow_types_map_to_postgres_types():
    assert postgres_type_for_arrow(pa.field("x", pa.string())) == "text"
    assert postgres_type_for_arrow(pa.field("x", pa.int32())) == "integer"
    assert postgres_type_for_arrow(pa.field("x", pa.int64())) == "bigint"
    assert postgres_type_for_arrow(pa.field("x", pa.float64())) == "double precision"
    assert postgres_type_for_arrow(pa.field("x", pa.timestamp("us"))) == "timestamp"
    assert postgres_type_for_arrow(pa.field("x", pa.bool_())) == "boolean"
