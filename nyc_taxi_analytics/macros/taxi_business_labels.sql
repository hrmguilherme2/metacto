{% macro taxi_service_type_label(column_name) -%}
case {{ column_name }}
  when 'yellow' then 'Yellow Taxi'
  when 'green' then 'Green Taxi'
  when 'fhv' then 'For-Hire Vehicle'
  when 'fhvhv' then 'High-Volume For-Hire Vehicle'
  else 'Unknown Service'
end
{%- endmacro %}

{% macro taxi_payment_type_label(column_name) -%}
case {{ column_name }}
  when 'credit_card' then 'Credit Card'
  when 'cash' then 'Cash'
  when 'no_charge' then 'No Charge'
  when 'dispute' then 'Dispute'
  when 'unknown' then 'Unknown'
  when 'voided_trip' then 'Voided Trip'
  else 'Unknown Payment'
end
{%- endmacro %}
