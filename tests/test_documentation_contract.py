from pathlib import Path


def test_root_readme_documents_runtime_and_quality_paths():
    readme = Path("README.md").read_text(encoding="utf-8")
    for text in [
        "Docker Compose",
        "Kubernetes",
        "dbt init",
        "dbt debug",
        "dbt run",
        "dbt build",
        "dbt test",
        "dbt docs generate",
        "dbt docs serve",
        "Soda",
        "raw",
        "stage",
        "final",
        "mrt__daily_service_metrics",
    ]:
        assert text in readme


def test_pipeline_scripts_exist():
    for script in ["run_compose_pipeline.sh", "run_kubernetes_pipeline.sh"]:
        path = Path("scripts") / script
        assert path.exists()
        assert "set -euo pipefail" in path.read_text(encoding="utf-8")


def test_compose_pipeline_runs_dbt_lifecycle_commands():
    script = Path("scripts/run_compose_pipeline.sh").read_text(encoding="utf-8")
    for command in [
        "dbt debug",
        "dbt seed",
        "dbt run",
        "dbt test",
        "dbt build",
        "dbt docs generate",
    ]:
        assert command in script
