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


def test_compose_mounts_dbt_project_for_local_iteration():
    compose = yaml.safe_load(Path("infra/docker/docker-compose.yml").read_text(encoding="utf-8"))
    volumes = compose["services"]["dbt-runner"]["volumes"]
    assert "../../nyc_taxi_analytics:/app/nyc_taxi_analytics" in volumes


def test_env_example_declares_reuse_switches():
    env = Path("infra/docker/env.example").read_text(encoding="utf-8")
    assert "USE_EXISTING_MINIO" in env
    assert "USE_EXISTING_POLARIS" in env
    assert "EXTERNAL_DOCKER_NETWORK" in env


def test_dbt_image_installs_git_for_dbt_debug_and_deps():
    dockerfile = Path("infra/docker/Dockerfile.dbt").read_text(encoding="utf-8")
    assert "apt-get install" in dockerfile
    assert "git" in dockerfile


def test_soda_image_installs_java_for_pyspark():
    dockerfile = Path("infra/docker/Dockerfile.soda").read_text(encoding="utf-8")
    assert "openjdk-17-jre-headless" in dockerfile
    assert "JAVA_HOME" in dockerfile
    assert "/opt/spark-extra-jars/hadoop-aws-3.3.4.jar" in dockerfile


def test_spark_image_bundles_s3a_jars_on_spark_classpath():
    dockerfile = Path("infra/docker/Dockerfile.spark").read_text(encoding="utf-8")
    assert "/opt/spark/jars/hadoop-aws-3.3.4.jar" in dockerfile
    assert "/opt/spark/jars/aws-java-sdk-bundle-1.12.262.jar" in dockerfile
    assert "--packages" not in dockerfile


def test_spark_thrift_uses_s3_warehouse_directory():
    dockerfile = Path("infra/docker/Dockerfile.spark").read_text(encoding="utf-8")
    assert "spark.sql.warehouse.dir=${SPARK_WAREHOUSE_DIR" in dockerfile


def test_soda_runner_receives_lakehouse_bucket_and_schema_env():
    compose = yaml.safe_load(Path("infra/docker/docker-compose.yml").read_text(encoding="utf-8"))
    environment = compose["services"]["soda-runner"]["environment"]
    assert "NYC_TAXI_BUCKET" in environment
    assert "DBT_SCHEMA" in environment


def test_soda_runner_exposes_spark_memory_and_shuffle_tuning():
    compose = yaml.safe_load(Path("infra/docker/docker-compose.yml").read_text(encoding="utf-8"))
    environment = compose["services"]["soda-runner"]["environment"]
    for setting in [
        "SPARK_MASTER",
        "SPARK_DRIVER_MEMORY",
        "SPARK_EXECUTOR_MEMORY",
        "SPARK_SQL_SHUFFLE_PARTITIONS",
    ]:
        assert setting in environment

    runner = Path("soda/run_soda_scan.py").read_text(encoding="utf-8")
    assert "spark.sql.adaptive.enabled" in runner
    assert "spark.sql.shuffle.partitions" in runner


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


def test_kubernetes_dbt_job_runs_full_dbt_lifecycle():
    manifest = yaml.safe_load((Path("infra/kubernetes") / "dbt-build-job.yaml").read_text(encoding="utf-8"))
    command = manifest["spec"]["template"]["spec"]["containers"][0]["command"][2]
    for dbt_command in [
        "dbt debug",
        "dbt run",
        "dbt test",
        "dbt build",
        "dbt docs generate",
    ]:
        assert dbt_command in command


def test_kubernetes_soda_job_declares_resource_limits():
    manifest = yaml.safe_load((Path("infra/kubernetes") / "soda-scan-job.yaml").read_text(encoding="utf-8"))
    resources = manifest["spec"]["template"]["spec"]["containers"][0]["resources"]
    assert resources["requests"]["memory"] == "4Gi"
    assert resources["limits"]["memory"] == "8Gi"
