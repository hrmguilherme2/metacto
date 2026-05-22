from pathlib import Path

import yaml


def test_compose_defines_required_services():
    compose = yaml.safe_load(Path("infra/docker/docker-compose.yml").read_text(encoding="utf-8"))
    assert set(compose["services"]) >= {
        "minio",
        "minio-bootstrap",
        "polaris",
        "spark-thrift",
        "dbt-runner",
        "soda-runner",
    }


def test_compose_mounts_raw_parquet_read_only_for_loader():
    compose = yaml.safe_load(Path("infra/docker/docker-compose.yml").read_text(encoding="utf-8"))
    volumes = compose["services"]["minio-bootstrap"]["volumes"]
    assert any("raw_parquet" in volume and ":ro" in volume for volume in volumes)


def test_env_example_declares_reuse_switches():
    env = Path("infra/docker/env.example").read_text(encoding="utf-8")
    assert "USE_EXISTING_MINIO" in env
    assert "USE_EXISTING_POLARIS" in env
    assert "EXTERNAL_DOCKER_NETWORK" in env
