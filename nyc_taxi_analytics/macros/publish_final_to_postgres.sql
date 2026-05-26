{% macro _spark_sql_literal(value) -%}
  '{{ (value | string).replace("'", "''") }}'
{%- endmacro %}

{% macro _publish_relation_to_postgres(model_name, compatibility_only=false) %}
  {% if not execute %}
    {{ return("") }}
  {% endif %}

  {% set jdbc_url = var('postgres_jdbc_url') %}
  {% set postgres_schema = var('postgres_schema') %}
  {% set postgres_user = var('postgres_user') %}
  {% set postgres_password = var('postgres_password') %}
  {% set postgres_driver = var('postgres_driver') %}
  {% set batch_size = var('postgres_batch_size', 10000) %}
  {% set num_partitions = var('postgres_num_partitions', 4) %}
  {% set write_partitions = var('postgres_write_partitions', 1) %}
  {% set target_dbtable = postgres_schema ~ "." ~ model_name %}
  {% set export_table = "dbt_postgres_publish_" ~ model_name | replace("__", "_") %}
  {% set source_relation = ref(model_name) %}

  {% do log("Publishing " ~ source_relation ~ " to PostgreSQL table " ~ target_dbtable, info=True) %}

  {% call statement("drop_postgres_publish_table_" ~ model_name, fetch_result=False) %}
    DROP TABLE IF EXISTS {{ export_table }}
  {% endcall %}

  {% call statement("create_postgres_publish_table_" ~ model_name, fetch_result=False) %}
    CREATE TABLE {{ export_table }}
    USING org.apache.spark.sql.jdbc
    OPTIONS (
      url {{ _spark_sql_literal(jdbc_url) }},
      dbtable {{ _spark_sql_literal(target_dbtable) }},
      user {{ _spark_sql_literal(postgres_user) }},
      password {{ _spark_sql_literal(postgres_password) }},
      driver {{ _spark_sql_literal(postgres_driver) }},
      batchsize {{ _spark_sql_literal(batch_size) }},
      numPartitions {{ _spark_sql_literal(num_partitions) }}
    )
    AS
    SELECT /*+ COALESCE({{ write_partitions }}) */ *
    FROM {{ source_relation }}
    {% if compatibility_only %}
    WHERE 1 = 0
    {% endif %}
  {% endcall %}
{% endmacro %}

{% macro _ensure_postgres_schema() %}
  {% if not execute %}
    {{ return("") }}
  {% endif %}

  {% set jdbc_url = var('postgres_jdbc_url') %}
  {% set postgres_schema = var('postgres_schema') %}
  {% set postgres_user = var('postgres_user') %}
  {% set postgres_password = var('postgres_password') %}
  {% set postgres_driver = var('postgres_driver') %}

  {% call statement("create_postgres_schema_probe", fetch_result=False) %}
    CREATE OR REPLACE TEMPORARY VIEW dbt_postgres_schema_probe
    USING org.apache.spark.sql.jdbc
    OPTIONS (
      url {{ _spark_sql_literal(jdbc_url) }},
      query {{ _spark_sql_literal("select 1 as ready") }},
      user {{ _spark_sql_literal(postgres_user) }},
      password {{ _spark_sql_literal(postgres_password) }},
      driver {{ _spark_sql_literal(postgres_driver) }},
      sessionInitStatement {{ _spark_sql_literal("create schema if not exists " ~ postgres_schema) }}
    )
  {% endcall %}

  {% do run_query("SELECT * FROM dbt_postgres_schema_probe LIMIT 1") %}
{% endmacro %}

{% macro publish_final_layer_to_postgres() %}
  {% if not execute %}
    {{ return("") }}
  {% endif %}

  {% set enabled = var('postgres_publish_enabled', true) %}
  {% if enabled in [false, "false", "False", "FALSE", "0", 0] %}
    {% do log("PostgreSQL final-layer publishing is disabled by postgres_publish_enabled.", info=True) %}
    {{ return("") }}
  {% endif %}

  {% set publish_models = var('postgres_publish_models', []) %}
  {% set compatibility_models = var('postgres_compatibility_models', []) %}

  {% do _ensure_postgres_schema() %}

  {% for model_name in publish_models %}
    {% do _publish_relation_to_postgres(model_name) %}
  {% endfor %}

  {% for model_name in compatibility_models %}
    {% do _publish_relation_to_postgres(model_name, compatibility_only=true) %}
  {% endfor %}

  {% do log("PostgreSQL final-layer publishing completed.", info=True) %}
{% endmacro %}
