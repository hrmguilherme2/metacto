select
  cast(pickup_at as date) as service_date,
  service_type,
  {{ taxi_service_type_label('service_type') }} as service_type_label,
  count(*) as trip_count,
  sum(coalesce(passenger_count, 0)) as passenger_count,
  sum(coalesce(trip_distance_miles, 0)) as total_distance_miles,
  sum(coalesce(fare_amount, 0)) as total_fare_amount,
  sum(coalesce(tip_amount, 0)) as total_tip_amount,
  sum(coalesce(total_amount, 0)) as total_amount,
  avg(trip_duration_seconds) as avg_trip_duration_seconds,
  avg(case when trip_duration_seconds > 0 then trip_distance_miles / (trip_duration_seconds / 3600.0) end) as avg_speed_mph,
  avg(case when trip_distance_miles > 0 then total_amount / trip_distance_miles end) as avg_amount_per_mile
from {{ ref('stg__trip') }}
group by cast(pickup_at as date), service_type
