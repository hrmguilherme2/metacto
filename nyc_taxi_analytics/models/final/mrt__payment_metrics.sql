select
  sha2(concat_ws('|', service_type, payment_type), 256) as payment_metric_id,
  service_type,
  {{ taxi_service_type_label('service_type') }} as service_type_label,
  payment_type,
  {{ taxi_payment_type_label('payment_type') }} as payment_type_label,
  count(*) as trip_count,
  sum(coalesce(total_amount, 0)) as total_revenue,
  sum(coalesce(tip_amount, 0)) as total_tip_amount,
  avg(fare_amount) as avg_fare_amount,
  avg(total_amount) as avg_total_amount,
  avg(case when total_amount > 0 then tip_amount / total_amount end) as avg_tip_ratio
from {{ ref('stg__trip') }}
where service_type in ('yellow', 'green')
  and payment_type is not null
group by service_type, payment_type
