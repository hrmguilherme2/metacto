select
  sha2(
    concat_ws(
      '|',
      trip.service_type,
      cast(trip.pickup_location_id as string),
      trip.payment_type
    ),
    256
  ) as zone_payment_state_id,
  trip.service_type,
  {{ taxi_service_type_label('trip.service_type') }} as service_type_label,
  trip.pickup_location_id,
  zone.borough as pickup_borough,
  zone.zone_name as pickup_zone_name,
  zone.service_zone as pickup_service_zone,
  trip.payment_type,
  {{ taxi_payment_type_label('trip.payment_type') }} as payment_type_label,
  count(*) as trip_count,
  sum(coalesce(trip.total_amount, 0)) as total_revenue,
  sum(coalesce(trip.tip_amount, 0)) as total_tip_amount,
  avg(case when trip.total_amount > 0 then trip.tip_amount / trip.total_amount end) as avg_tip_ratio,
  case
    when trip.payment_type = 'cash'
      and avg(case when trip.total_amount > 0 then trip.tip_amount / trip.total_amount end) < 0.01
      then 'CashTipAnomaly'
    when avg(case when trip.total_amount > 0 then trip.tip_amount / trip.total_amount end) >= 0.15
      then 'HighTipZone'
    else 'NormalPaymentMix'
  end as payment_state
from {{ ref('stg__trip') }} trip
join {{ ref('dim__taxi_zone') }} zone
  on trip.pickup_location_id = zone.location_id
where trip.service_type in ('yellow', 'green')
  and trip.payment_type is not null
group by
  trip.service_type,
  trip.pickup_location_id,
  zone.borough,
  zone.zone_name,
  zone.service_zone,
  trip.payment_type
