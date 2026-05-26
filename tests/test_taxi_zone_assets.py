import csv
from pathlib import Path

from scripts.fetch_taxi_zone_assets import (
    DEFAULT_GEOMETRY_PATH,
    DEFAULT_LOOKUP_PATH,
    EXPECTED_LOCATION_IDS,
    EXPECTED_GEOMETRY_LOCATION_IDS,
    GEOMETRY_COLUMNS,
    LOOKUP_COLUMNS,
    MAX_DBT_SEED_FIELD_LENGTH,
    build_geometry_rows,
    build_lookup_rows,
    normalize_feature_properties,
    parse_lookup_csv,
    write_geometry_csv,
    write_lookup_csv,
)


def build_complete_lookup_csv(
    *,
    duplicate_location_id: int | None = None,
    missing_location_id: int | None = None,
    unexpected_location_id: int | None = None,
) -> str:
    lines = ["LocationID,Borough,Zone,service_zone"]

    for location_id in EXPECTED_LOCATION_IDS:
        if location_id == missing_location_id:
            continue

        lines.append(
            f"{location_id},Borough {location_id},Zone {location_id},Service Zone"
        )

    if duplicate_location_id is not None:
        lines.append(
            f"{duplicate_location_id},Duplicate Borough,Duplicate Zone,Duplicate Service Zone"
        )

    if unexpected_location_id is not None:
        lines.append(
            f"{unexpected_location_id},Unexpected Borough,Unexpected Zone,Unexpected Service Zone"
        )

    return "\n".join(lines) + "\n"


def test_normalize_feature_properties_accepts_socrata_and_alternate_keys():
    assert normalize_feature_properties(
        {
            "location_id": "7",
            "zone": "Astoria",
            "borough": "Queens",
            "service_zone": "Boro Zone",
        }
    ) == {
        "location_id": 7,
        "borough": "Queens",
        "zone_name": "Astoria",
        "service_zone": "Boro Zone",
    }

    assert normalize_feature_properties(
        {
            "LocationID": "132",
            "Zone": "JFK Airport",
            "Borough": "Queens",
            "service zone": "Airports",
        }
    ) == {
        "location_id": 132,
        "borough": "Queens",
        "zone_name": "JFK Airport",
        "service_zone": "Airports",
    }

    assert normalize_feature_properties(
        {
            "locationid": 1,
            "zone_name": "Newark Airport",
            "borough": "EWR",
            "servicezone": "EWR",
        }
    ) == {
        "location_id": 1,
        "borough": "EWR",
        "zone_name": "Newark Airport",
        "service_zone": "EWR",
    }


def test_normalize_feature_properties_requires_all_fields():
    properties = {
        "location_id": "7",
        "zone": "Astoria",
        "borough": "Queens",
    }

    try:
        normalize_feature_properties(properties)
    except ValueError as error:
        assert "service_zone" in str(error)
    else:
        raise AssertionError("Expected ValueError for missing service zone")


def test_parse_lookup_csv_accepts_official_tlc_headers():
    lookup_csv = (
        "LocationID,Borough,Zone,service_zone\n"
        "132,Queens,JFK Airport,Airports\n"
        "7,Queens,Astoria,Boro Zone\n"
    )

    assert parse_lookup_csv(lookup_csv, validate_complete=False) == [
        {
            "location_id": 132,
            "borough": "Queens",
            "zone_name": "JFK Airport",
            "service_zone": "Airports",
        },
        {
            "location_id": 7,
            "borough": "Queens",
            "zone_name": "Astoria",
            "service_zone": "Boro Zone",
        },
    ]


def test_build_lookup_rows_merges_socrata_geojson_without_service_zone():
    geojson = {
        "features": [
            {
                "properties": {
                    "locationid": "132",
                    "zone": "JFK Airport",
                    "borough": "Queens",
                }
            },
            {
                "properties": {
                    "locationid": "7",
                    "zone": "Astoria",
                    "borough": "Queens",
                }
            },
        ]
    }
    lookup_rows = parse_lookup_csv(
        "LocationID,Borough,Zone,service_zone\n"
        "132,Queens,JFK Airport,Airports\n"
        "7,Queens,Astoria,Boro Zone\n",
        validate_complete=False,
    )

    assert build_lookup_rows(lookup_rows, geojson, validate_complete=False) == [
        {
            "location_id": 7,
            "borough": "Queens",
            "zone_name": "Astoria",
            "service_zone": "Boro Zone",
        },
        {
            "location_id": 132,
            "borough": "Queens",
            "zone_name": "JFK Airport",
            "service_zone": "Airports",
        },
    ]


def test_build_lookup_rows_sorts_lookup_rows_without_geojson():
    lookup_rows = parse_lookup_csv(
        "LocationID,Borough,Zone,service_zone\n"
        "132,Queens,JFK Airport,Airports\n"
        "7,Queens,Astoria,Boro Zone\n",
        validate_complete=False,
    )

    assert [
        row["location_id"]
        for row in build_lookup_rows(lookup_rows, validate_complete=False)
    ] == [7, 132]


def test_build_geometry_rows_keeps_geometry_and_centroid_from_geojson():
    geojson = {
        "features": [
            {
                "geometry": {
                    "type": "Polygon",
                    "coordinates": [
                        [[-74.0, 40.0], [-73.0, 40.0], [-73.0, 41.0], [-74.0, 40.0]]
                    ],
                },
                "properties": {
                    "locationid": "7",
                    "zone": "Astoria",
                    "borough": "Queens",
                },
            }
        ]
    }

    assert build_geometry_rows(geojson) == [
        {
            "location_id": 7,
            "geometry_geojson": '{"coordinates":[[[-74.0,40.0],[-73.0,40.0],[-73.0,41.0],[-74.0,40.0]]],"type":"Polygon"}',
            "centroid_longitude": -73.5,
            "centroid_latitude": 40.25,
        }
    ]


def test_parse_lookup_csv_requires_service_zone():
    lookup_csv = (
        "LocationID,Borough,Zone,service_zone\n"
        "7,Queens,Astoria,\n"
    )

    try:
        parse_lookup_csv(lookup_csv, validate_complete=False)
    except ValueError as error:
        assert "service_zone" in str(error)
        assert "LocationID 7" in str(error)
    else:
        raise AssertionError("Expected ValueError for missing service zone")


def test_parse_lookup_csv_rejects_header_only_lookup():
    lookup_csv = "LocationID,Borough,Zone,service_zone\n"

    try:
        parse_lookup_csv(lookup_csv)
    except ValueError as error:
        assert "empty" in str(error)
        assert "265" in str(error)
    else:
        raise AssertionError("Expected ValueError for header-only lookup")


def test_parse_lookup_csv_rejects_duplicate_location_ids():
    lookup_csv = build_complete_lookup_csv(duplicate_location_id=7)

    try:
        parse_lookup_csv(lookup_csv)
    except ValueError as error:
        assert "Duplicate" in str(error)
        assert "LocationID 7" in str(error)
    else:
        raise AssertionError("Expected ValueError for duplicate location ID")


def test_parse_lookup_csv_rejects_missing_location_ids():
    lookup_csv = build_complete_lookup_csv(missing_location_id=7)

    try:
        parse_lookup_csv(lookup_csv)
    except ValueError as error:
        assert "Missing" in str(error)
        assert "LocationID 7" in str(error)
    else:
        raise AssertionError("Expected ValueError for missing location ID")


def test_parse_lookup_csv_rejects_unexpected_location_ids():
    lookup_csv = build_complete_lookup_csv(unexpected_location_id=999)

    try:
        parse_lookup_csv(lookup_csv)
    except ValueError as error:
        assert "Unexpected" in str(error)
        assert "LocationID 999" in str(error)
    else:
        raise AssertionError("Expected ValueError for unexpected location ID")


def test_generated_seed_file_has_expected_shape():
    seed_path = Path(__file__).parents[1] / DEFAULT_LOOKUP_PATH
    seed_lines = seed_path.read_text().splitlines()

    assert seed_lines[0] == ",".join(LOOKUP_COLUMNS)
    assert len(seed_lines) == len(EXPECTED_LOCATION_IDS) + 1

    seed_rows = parse_lookup_csv(seed_path.read_text())

    assert [row["location_id"] for row in seed_rows] == list(EXPECTED_LOCATION_IDS)


def test_generated_geometry_seed_file_has_expected_shape():
    seed_path = Path(__file__).parents[1] / DEFAULT_GEOMETRY_PATH
    seed_lines = seed_path.read_text().splitlines()

    assert seed_lines[0] == ",".join(GEOMETRY_COLUMNS)
    assert len(seed_lines) == len(EXPECTED_GEOMETRY_LOCATION_IDS) + 1


def test_generated_geometry_seed_stays_within_dbt_csv_field_limit():
    seed_path = Path(__file__).parents[1] / DEFAULT_GEOMETRY_PATH
    previous_limit = csv.field_size_limit()

    try:
        csv.field_size_limit(MAX_DBT_SEED_FIELD_LENGTH)
        seed_rows = list(csv.DictReader(seed_path.open()))
    finally:
        csv.field_size_limit(previous_limit)

    assert max(
        len(row["geometry_geojson"])
        for row in seed_rows
    ) < MAX_DBT_SEED_FIELD_LENGTH


def test_write_lookup_csv_writes_exact_seed_columns_and_content(tmp_path: Path):
    output_path = tmp_path / "seeds" / "taxi_zone_lookup.csv"
    rows = [
        {
            "location_id": 7,
            "borough": "Queens",
            "zone_name": "Astoria",
            "service_zone": "Boro Zone",
        },
        {
            "location_id": 132,
            "borough": "Queens",
            "zone_name": "JFK Airport",
            "service_zone": "Airports",
        },
    ]

    write_lookup_csv(output_path, rows)

    assert output_path.read_text() == (
        ",".join(LOOKUP_COLUMNS)
        + "\n"
        + "7,Queens,Astoria,Boro Zone\n"
        + "132,Queens,JFK Airport,Airports\n"
    )


def test_write_geometry_csv_writes_exact_seed_columns(tmp_path: Path):
    output_path = tmp_path / "seeds" / "taxi_zone_geometry.csv"

    write_geometry_csv(
        output_path,
        [
            {
                "location_id": 7,
                "geometry_geojson": '{"type":"Polygon","coordinates":[]}',
                "centroid_longitude": -73.5,
                "centroid_latitude": 40.25,
            }
        ],
    )

    assert output_path.read_text().splitlines()[0] == ",".join(GEOMETRY_COLUMNS)
