import os
from pathlib import Path

import pytest


DRAFT_SCRIPT = Path(
    os.environ.get(
        "NYCTAXI_ONTOLOGY_DRAFT_SCRIPT",
        "/Users/guilherme/Documents/gsoftware/osdk-ts/packages/e2e.sandbox.nyctaxi/scripts/nyctaxiOntologyDraft.mjs",
    )
)
DEPLOY_SCRIPT = Path(
    os.environ.get(
        "NYCTAXI_ONTOLOGY_DEPLOY_SCRIPT",
        "/Users/guilherme/Documents/gsoftware/osdk-ts/packages/e2e.sandbox.nyctaxi/scripts/deploy-ontology-draft.mjs",
    )
)


def test_nyc_taxi_ontology_draft_defaults_to_postgres_connection_when_available():
    if not DRAFT_SCRIPT.exists():
        pytest.skip(f"{DRAFT_SCRIPT} is not present in this checkout")

    source = DRAFT_SCRIPT.read_text(encoding="utf-8")

    assert "connectionId = 1059" in source
    assert 'databaseType = "POSTGRESQL"' in source
    assert "const context = { connectionId, databaseType, schemaName }" in source
    assert "databaseType: context.databaseType" in source
    assert 'databaseType: "SPARK"' not in source


def test_nyc_taxi_ontology_deploy_defaults_to_postgres_connection_when_available():
    if not DEPLOY_SCRIPT.exists():
        pytest.skip(f"{DEPLOY_SCRIPT} is not present in this checkout")

    source = DEPLOY_SCRIPT.read_text(encoding="utf-8")

    assert "GSOFTWARE_CONNECTION_ID" in source
    assert "GSOFTWARE_DATABASE_TYPE" in source
    assert "1059" in source
    assert '"POSTGRESQL"' in source
    assert "databaseType," in source
