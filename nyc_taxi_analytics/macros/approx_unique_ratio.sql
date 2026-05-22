{% test approx_unique_ratio(model, column_name, min_ratio=0.999, rsd=0.01) -%}
select *
from (
  select
    case
      when count(*) = 0 then 1.0
      else least(
        1.0,
        cast(approx_count_distinct({{ column_name }}, {{ rsd }}) as double) / cast(count(*) as double)
      )
    end as unique_ratio
  from {{ model }}
) uniqueness
where unique_ratio < {{ min_ratio }}
{%- endtest %}
