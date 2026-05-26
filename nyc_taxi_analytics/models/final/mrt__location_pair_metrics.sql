select
  service_type,
  {{ taxi_service_type_label('service_type') }} as service_type_label,
  pickup_location_id,
  dropoff_location_id,
  count(*) as trip_count,
  sum(coalesce(trip_distance_miles, 0)) as total_distance_miles,
  avg(trip_duration_seconds) as avg_trip_duration_seconds,
  avg(total_amount) as avg_total_amount,
  avg(case when trip_distance_miles > 0 then total_amount / trip_distance_miles end) as avg_amount_per_mile
from {{ ref('stg__trip') }}
group by service_type, pickup_location_id, dropoff_location_id
