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


def test_kubernetes_manifests_exist_for_pipeline_jobs():
    for name in [
        "namespace.yaml",
        "configmap.yaml",
        "secret.example.yaml",
        "minio.yaml",
        "polaris.yaml",
        "spark-thrift.yaml",
        "raw-loader-job.yaml",
        "dbt-build-job.yaml",
        "soda-scan-job.yaml",
    ]:
        assert (Path("infra/kubernetes") / name).exists()


def test_kubernetes_jobs_use_expected_names():
    expected = {
        "raw-loader-job.yaml": "raw-loader",
        "dbt-build-job.yaml": "dbt-build",
        "soda-scan-job.yaml": "soda-scan",
    }
    for file_name, job_name in expected.items():
        manifest = yaml.safe_load((Path("infra/kubernetes") / file_name).read_text(encoding="utf-8"))
        assert manifest["kind"] == "Job"
        assert manifest["metadata"]["name"] == job_name
