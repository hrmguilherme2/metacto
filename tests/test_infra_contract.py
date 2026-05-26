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


def test_spark_image_bundles_postgres_jdbc_driver_for_dbt_final_serving():
    dockerfile = Path("infra/docker/Dockerfile.spark").read_text(encoding="utf-8")

    assert "org/postgresql/postgresql" in dockerfile
    assert "/opt/spark/jars/postgresql-" in dockerfile


def test_spark_thrift_uses_s3_warehouse_directory():
    dockerfile = Path("infra/docker/Dockerfile.spark").read_text(encoding="utf-8")
    assert "spark.sql.warehouse.dir=${SPARK_WAREHOUSE_DIR" in dockerfile


def test_spark_thrift_exposes_memory_and_shuffle_tuning():
    compose = yaml.safe_load(Path("infra/docker/docker-compose.yml").read_text(encoding="utf-8"))
    environment = compose["services"]["spark-thrift"]["environment"]
    for setting in [
        "SPARK_MASTER",
        "SPARK_DRIVER_MEMORY",
        "SPARK_EXECUTOR_MEMORY",
        "SPARK_SQL_SHUFFLE_PARTITIONS",
        "SPARK_LOCAL_DIRS",
    ]:
        assert setting in environment

    dockerfile = Path("infra/docker/Dockerfile.spark").read_text(encoding="utf-8")
    assert "--master ${SPARK_MASTER:-local[4]}" in dockerfile
    assert "--driver-memory ${SPARK_DRIVER_MEMORY:-6g}" in dockerfile
    assert "--executor-memory ${SPARK_EXECUTOR_MEMORY:-6g}" in dockerfile
    assert environment["SPARK_DRIVER_MEMORY"] == "${SPARK_DRIVER_MEMORY:-6g}"
    assert environment["SPARK_EXECUTOR_MEMORY"] == "${SPARK_EXECUTOR_MEMORY:-6g}"
    assert "spark.sql.shuffle.partitions=${SPARK_SQL_SHUFFLE_PARTITIONS:-64}" in dockerfile
    assert "spark.sql.adaptive.enabled=true" in dockerfile


def test_spark_thrift_persists_local_hive_metastore():
    compose = yaml.safe_load(Path("infra/docker/docker-compose.yml").read_text(encoding="utf-8"))
    volumes = compose["services"]["spark-thrift"]["volumes"]

    assert "spark-work-dir:/opt/spark/work-dir" in volumes
    assert "spark-work-dir" in compose["volumes"]


def test_local_dbt_runner_serializes_large_final_table_builds():
    compose = yaml.safe_load(Path("infra/docker/docker-compose.yml").read_text(encoding="utf-8"))
    environment = compose["services"]["dbt-runner"]["environment"]
    profiles = Path("nyc_taxi_analytics/profiles.yml").read_text(encoding="utf-8")
    env_example = Path("infra/docker/env.example").read_text(encoding="utf-8")
    kubernetes_config = Path("infra/kubernetes/configmap.yaml").read_text(encoding="utf-8")

    assert environment["DBT_THREADS"] == "${DBT_THREADS:-1}"
    assert "env_var('DBT_THREADS', '1')" in profiles
    assert "DBT_THREADS=1" in env_example
    assert 'DBT_THREADS: "1"' in kubernetes_config


def test_dbt_runner_exposes_postgres_final_serving_env():
    compose = yaml.safe_load(Path("infra/docker/docker-compose.yml").read_text(encoding="utf-8"))
    environment = compose["services"]["dbt-runner"]["environment"]
    env_example = Path("infra/docker/env.example").read_text(encoding="utf-8")
    kubernetes_config = Path("infra/kubernetes/configmap.yaml").read_text(encoding="utf-8")

    for setting in [
        "NYC_TAXI_POSTGRES_HOST",
        "NYC_TAXI_POSTGRES_PORT",
        "NYC_TAXI_POSTGRES_DATABASE",
        "NYC_TAXI_POSTGRES_SCHEMA",
        "NYC_TAXI_POSTGRES_USER",
        "NYC_TAXI_POSTGRES_PASSWORD",
        "NYC_TAXI_POSTGRES_DRIVER",
        "NYC_TAXI_POSTGRES_WRITE_PARTITIONS",
    ]:
        assert setting in environment
        assert setting in env_example
        assert setting in kubernetes_config

    assert environment["NYC_TAXI_POSTGRES_SCHEMA"] == "${NYC_TAXI_POSTGRES_SCHEMA:-nyc_taxi_final}"
    assert environment["NYC_TAXI_POSTGRES_HOST"] == "${NYC_TAXI_POSTGRES_HOST:-host.docker.internal}"
    assert "host.docker.internal:host-gateway" in compose["services"]["spark-thrift"]["extra_hosts"]


def test_compose_pipeline_waits_for_spark_thrift_port():
    script = Path("scripts/run_compose_pipeline.sh").read_text(encoding="utf-8")

    assert "wait_for_spark_thrift" in script
    assert "SPARK_THRIFT_HOST_PORT" in script
    assert "/dev/tcp" in script


def test_compose_pipeline_rebuilds_source_backed_images():
    script = Path("scripts/run_compose_pipeline.sh").read_text(encoding="utf-8")

    assert "LOCAL_IMAGE_SERVICES" in script
    assert 'docker compose -f "${COMPOSE_FILE}" build "${LOCAL_IMAGE_SERVICES[@]}"' in script


def test_compose_pipeline_publishes_final_layer_with_dbt_run_operation():
    script = Path("scripts/run_compose_pipeline.sh").read_text(encoding="utf-8")

    assert "dbt run-operation publish_final_layer_to_postgres" in script
    assert "scripts/mirror_final_to_postgres.py" not in script
    assert script.index("dbt build") < script.index("dbt run-operation publish_final_layer_to_postgres")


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
        "dbt run-operation publish_final_layer_to_postgres",
        "dbt docs generate",
    ]:
        assert dbt_command in command


def test_kubernetes_soda_job_declares_resource_limits():
    manifest = yaml.safe_load((Path("infra/kubernetes") / "soda-scan-job.yaml").read_text(encoding="utf-8"))
    resources = manifest["spec"]["template"]["spec"]["containers"][0]["resources"]
    assert resources["requests"]["memory"] == "4Gi"
    assert resources["limits"]["memory"] == "8Gi"
