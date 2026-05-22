select
  service_type,
  payment_type,
  count(*) as trip_count,
  sum(coalesce(total_amount, 0)) as total_amount,
  sum(coalesce(tip_amount, 0)) as total_tip_amount,
  avg(case when total_amount > 0 then tip_amount / total_amount end) as avg_tip_ratio
from {{ ref('stg__trip') }}
where service_type in ('yellow', 'green')
  and payment_type is not null
group by service_type, payment_type
