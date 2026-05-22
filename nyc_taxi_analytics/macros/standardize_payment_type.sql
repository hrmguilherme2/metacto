{% macro standardize_payment_type(column_name) -%}
case cast({{ column_name }} as int)
  when 0 then 'unknown'
  when 1 then 'credit_card'
  when 2 then 'cash'
  when 3 then 'no_charge'
  when 4 then 'dispute'
  when 5 then 'unknown'
  when 6 then 'voided_trip'
  else null
end
{%- endmacro %}
