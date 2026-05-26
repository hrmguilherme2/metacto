import argparse
import csv
import io
import json
import math
from pathlib import Path
from urllib.request import urlopen


ZONE_GEOJSON_URL = "https://data.cityofnewyork.us/resource/8meu-9t5y.geojson?$limit=5000"
TLC_LOOKUP_CSV_URL = "https://d37ci6vzurychx.cloudfront.net/misc/taxi_zone_lookup.csv"
LOOKUP_COLUMNS = ["location_id", "borough", "zone_name", "service_zone"]
GEOMETRY_COLUMNS = [
    "location_id",
    "geometry_geojson",
    "centroid_longitude",
    "centroid_latitude",
]
MAX_DBT_SEED_FIELD_LENGTH = 131072
GEOMETRY_COORDINATE_PRECISION = 6
GEOMETRY_SIMPLIFICATION_TOLERANCE = 0.00001
EXPECTED_LOCATION_IDS = tuple(range(1, 266))
NON_GEOSPATIAL_LOCATION_IDS = (57, 104, 105, 264, 265)
EXPECTED_GEOMETRY_LOCATION_IDS = tuple(
    location_id
    for location_id in EXPECTED_LOCATION_IDS
    if location_id not in NON_GEOSPATIAL_LOCATION_IDS
)

DEFAULT_LOOKUP_PATH = Path("nyc_taxi_analytics/seeds/taxi_zone_lookup.csv")
DEFAULT_GEOMETRY_PATH = Path("nyc_taxi_analytics/seeds/taxi_zone_geometry.csv")

FIELD_ALIASES = {
    "location_id": ("location_id", "LocationID", "locationid"),
    "zone_name": ("zone", "Zone", "zone_name"),
    "borough": ("borough", "Borough"),
    "service_zone": ("service_zone", "servicezone", "service zone"),
}


def _property_value(properties: dict, field_name: str, *, required: bool = True) -> object:
    for alias in FIELD_ALIASES[field_name]:
        if alias in properties:
            return properties[alias]

    if not required:
        return None

    raise ValueError(f"Missing required taxi zone field: {field_name}")


def _normalize_location_identity(properties: dict) -> dict:
    return {
        "location_id": int(_property_value(properties, "location_id")),
        "borough": str(_property_value(properties, "borough")),
        "zone_name": str(_property_value(properties, "zone_name")),
    }


def normalize_feature_properties(properties: dict) -> dict:
    return {
        **_normalize_location_identity(properties),
        "service_zone": str(_property_value(properties, "service_zone")),
    }


def fetch_geojson(url: str = ZONE_GEOJSON_URL) -> dict:
    with urlopen(url) as response:
        return json.load(response)


def fetch_lookup_csv(url: str = TLC_LOOKUP_CSV_URL) -> str:
    with urlopen(url) as response:
        return response.read().decode("utf-8-sig")


def _validate_complete_lookup_rows(rows: list[dict]) -> None:
    if len(rows) == 0:
        raise ValueError(
            f"TLC lookup CSV is empty; expected {len(EXPECTED_LOCATION_IDS)} rows"
        )

    location_ids = [row["location_id"] for row in rows]
    duplicate_location_ids = sorted(
        {
            location_id
            for location_id in location_ids
            if location_ids.count(location_id) > 1
        }
    )

    if duplicate_location_ids:
        formatted_location_ids = ", ".join(
            f"LocationID {location_id}"
            for location_id in duplicate_location_ids
        )

        raise ValueError(f"Duplicate TLC lookup rows for {formatted_location_ids}")

    actual_location_ids = set(location_ids)
    expected_location_ids = set(EXPECTED_LOCATION_IDS)
    missing_location_ids = sorted(expected_location_ids - actual_location_ids)
    unexpected_location_ids = sorted(actual_location_ids - expected_location_ids)

    if missing_location_ids:
        formatted_location_ids = ", ".join(
            f"LocationID {location_id}"
            for location_id in missing_location_ids
        )

        raise ValueError(f"Missing TLC lookup rows for {formatted_location_ids}")

    if unexpected_location_ids:
        formatted_location_ids = ", ".join(
            f"LocationID {location_id}"
            for location_id in unexpected_location_ids
        )

        raise ValueError(f"Unexpected TLC lookup rows for {formatted_location_ids}")

    if len(rows) != len(EXPECTED_LOCATION_IDS):
        raise ValueError(
            f"TLC lookup CSV has {len(rows)} rows; expected {len(EXPECTED_LOCATION_IDS)}"
        )


def parse_lookup_csv(lookup_csv: str, *, validate_complete: bool = True) -> list[dict]:
    rows = []

    for raw_row in csv.DictReader(io.StringIO(lookup_csv)):
        row = normalize_feature_properties(raw_row)

        if row["service_zone"].strip() == "":
            location_id = row["location_id"]

            raise ValueError(
                f"Missing required taxi zone field: service_zone for LocationID {location_id}"
            )

        rows.append(row)

    if validate_complete:
        _validate_complete_lookup_rows(rows)

    return rows


def _validate_geojson_locations(lookup_rows: list[dict], geojson: dict) -> None:
    lookup_location_ids = {row["location_id"] for row in lookup_rows}

    for feature in geojson.get("features", []):
        location_identity = _normalize_location_identity(feature["properties"])
        location_id = location_identity["location_id"]

        if location_id not in lookup_location_ids:
            raise ValueError(
                f"Missing TLC lookup row for Socrata LocationID {location_id}"
            )


def build_lookup_rows(
    lookup_rows: list[dict],
    geojson: dict | None = None,
    *,
    validate_complete: bool = True,
) -> list[dict]:
    if validate_complete:
        _validate_complete_lookup_rows(lookup_rows)

    if geojson is not None:
        _validate_geojson_locations(lookup_rows, geojson)

    return sorted(lookup_rows, key=lambda row: row["location_id"])


def _geometry_positions(geometry: dict) -> list[list[float]]:
    geometry_type = geometry.get("type")

    if geometry_type == "Polygon":
        return [
            position
            for ring in geometry.get("coordinates", [])
            for position in ring
        ]

    if geometry_type == "MultiPolygon":
        return [
            position
            for polygon in geometry.get("coordinates", [])
            for ring in polygon
            for position in ring
        ]

    return []


def _round_position(position: list[float]) -> list[float]:
    return [
        round(float(position[0]), GEOMETRY_COORDINATE_PRECISION),
        round(float(position[1]), GEOMETRY_COORDINATE_PRECISION),
    ]


def _perpendicular_distance(
    position: list[float],
    start_position: list[float],
    end_position: list[float],
) -> float:
    longitude, latitude = position
    start_longitude, start_latitude = start_position
    end_longitude, end_latitude = end_position
    delta_longitude = end_longitude - start_longitude
    delta_latitude = end_latitude - start_latitude

    if delta_longitude == 0 and delta_latitude == 0:
        return math.hypot(
            longitude - start_longitude,
            latitude - start_latitude,
        )

    numerator = abs(
        delta_latitude * longitude
        - delta_longitude * latitude
        + end_longitude * start_latitude
        - end_latitude * start_longitude
    )

    return numerator / math.hypot(delta_longitude, delta_latitude)


def _simplify_line(
    positions: list[list[float]],
    tolerance: float = GEOMETRY_SIMPLIFICATION_TOLERANCE,
) -> list[list[float]]:
    if len(positions) <= 2:
        return positions

    start_position = positions[0]
    end_position = positions[-1]
    largest_distance = -1.0
    largest_distance_index = 0

    for index, position in enumerate(positions[1:-1], start=1):
        distance = _perpendicular_distance(
            position,
            start_position,
            end_position,
        )

        if distance > largest_distance:
            largest_distance = distance
            largest_distance_index = index

    if largest_distance <= tolerance:
        return [start_position, end_position]

    left_positions = _simplify_line(
        positions[: largest_distance_index + 1],
        tolerance,
    )
    right_positions = _simplify_line(
        positions[largest_distance_index:],
        tolerance,
    )

    return left_positions[:-1] + right_positions


def _simplify_ring(ring: list[list[float]]) -> list[list[float]]:
    rounded_ring = [_round_position(position) for position in ring]

    if len(rounded_ring) <= 4:
        return rounded_ring

    is_closed_ring = rounded_ring[0] == rounded_ring[-1]
    open_ring = rounded_ring[:-1] if is_closed_ring else rounded_ring

    if len(open_ring) < 4:
        return rounded_ring

    if is_closed_ring:
        simplified_ring = _simplify_line(open_ring + [open_ring[0]])[:-1]
    else:
        simplified_ring = _simplify_line(open_ring)

    if len(simplified_ring) < 3:
        simplified_ring = open_ring[:3]

    if is_closed_ring:
        simplified_ring.append(simplified_ring[0])

    return simplified_ring


def _simplify_geometry(geometry: dict) -> dict:
    geometry_type = geometry.get("type")

    if geometry_type == "Polygon":
        return {
            "coordinates": [
                _simplify_ring(ring)
                for ring in geometry.get("coordinates", [])
            ],
            "type": "Polygon",
        }

    if geometry_type == "MultiPolygon":
        return {
            "coordinates": [
                [
                    _simplify_ring(ring)
                    for ring in polygon
                ]
                for polygon in geometry.get("coordinates", [])
            ],
            "type": "MultiPolygon",
        }

    return geometry


def _geometry_polygons(geometry: dict) -> list:
    geometry_type = geometry.get("type")

    if geometry_type == "Polygon":
        return [geometry.get("coordinates", [])]

    if geometry_type == "MultiPolygon":
        return geometry.get("coordinates", [])

    return []


def _merged_geometry(polygons: list) -> dict:
    if len(polygons) == 1:
        return {
            "coordinates": polygons[0],
            "type": "Polygon",
        }

    return {
        "coordinates": polygons,
        "type": "MultiPolygon",
    }


def build_geometry_rows(geojson: dict) -> list[dict]:
    grouped_rows: dict[int, dict] = {}

    for feature in geojson.get("features", []):
        location_identity = _normalize_location_identity(feature["properties"])
        location_id = location_identity["location_id"]
        positions = _geometry_positions(feature["geometry"])
        polygons = _geometry_polygons(feature["geometry"])

        if not positions or not polygons:
            raise ValueError(
                f"Missing taxi zone geometry for LocationID {location_id}"
            )

        current_row = grouped_rows.setdefault(
            location_id,
            {
                "latitude_total": 0.0,
                "location_id": location_id,
                "longitude_total": 0.0,
                "polygons": [],
                "position_count": 0,
            },
        )

        current_row["longitude_total"] += sum(position[0] for position in positions)
        current_row["latitude_total"] += sum(position[1] for position in positions)
        current_row["position_count"] += len(positions)
        current_row["polygons"].extend(polygons)

    rows = []

    for row in grouped_rows.values():
        position_count = row["position_count"]
        geometry = _simplify_geometry(_merged_geometry(row["polygons"]))
        geometry_geojson = json.dumps(
            geometry,
            separators=(",", ":"),
            sort_keys=True,
        )

        if len(geometry_geojson) >= MAX_DBT_SEED_FIELD_LENGTH:
            location_id = row["location_id"]

            raise ValueError(
                f"Taxi zone geometry for LocationID {location_id} exceeds dbt seed field limit"
            )

        rows.append(
            {
                "location_id": row["location_id"],
                "geometry_geojson": geometry_geojson,
                "centroid_longitude": row["longitude_total"] / position_count,
                "centroid_latitude": row["latitude_total"] / position_count,
            }
        )

    return sorted(rows, key=lambda row: row["location_id"])


def write_lookup_csv(path: Path, rows: list[dict]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)

    with path.open("w", newline="") as output_file:
        writer = csv.DictWriter(
            output_file,
            fieldnames=LOOKUP_COLUMNS,
            lineterminator="\n",
        )
        writer.writeheader()
        writer.writerows(
            {column: row[column] for column in LOOKUP_COLUMNS}
            for row in rows
        )


def write_geometry_csv(path: Path, rows: list[dict]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)

    with path.open("w", newline="") as output_file:
        writer = csv.DictWriter(
            output_file,
            fieldnames=GEOMETRY_COLUMNS,
            lineterminator="\n",
        )
        writer.writeheader()
        writer.writerows(
            {column: row[column] for column in GEOMETRY_COLUMNS}
            for row in rows
        )


def write_geojson(path: Path, geojson: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)

    with path.open("w") as output_file:
        json.dump(geojson, output_file, indent=2, sort_keys=True)
        output_file.write("\n")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Fetch NYC taxi zone assets.")
    parser.add_argument("--lookup-url", default=TLC_LOOKUP_CSV_URL)
    parser.add_argument("--geojson-url", default=ZONE_GEOJSON_URL)
    parser.add_argument(
        "--lookup-path",
        default=DEFAULT_LOOKUP_PATH,
        type=Path,
    )
    parser.add_argument(
        "--geometry-path",
        default=DEFAULT_GEOMETRY_PATH,
        type=Path,
    )
    parser.add_argument("--geojson-path", default=None, type=Path)

    return parser.parse_args()


def main() -> None:
    args = parse_args()
    lookup_csv = fetch_lookup_csv(args.lookup_url)
    geojson = fetch_geojson(args.geojson_url)
    rows = build_lookup_rows(parse_lookup_csv(lookup_csv), geojson)
    geometry_rows = build_geometry_rows(geojson)

    write_lookup_csv(args.lookup_path, rows)
    write_geometry_csv(args.geometry_path, geometry_rows)

    if args.geojson_path is not None:
        write_geojson(args.geojson_path, geojson)


if __name__ == "__main__":
    main()
