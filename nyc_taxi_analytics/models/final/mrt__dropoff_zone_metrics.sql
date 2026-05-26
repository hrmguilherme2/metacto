select
  sha2(concat_ws('|', trip.service_type, cast(trip.dropoff_location_id as string)), 256) as dropoff_zone_metric_id,
  trip.service_type,
  {{ taxi_service_type_label('trip.service_type') }} as service_type_label,
  trip.dropoff_location_id,
  zone.borough as dropoff_borough,
  zone.zone_name as dropoff_zone_name,
  zone.service_zone as dropoff_service_zone,
  count(*) as trip_count,
  sum(coalesce(trip.total_amount, 0)) as total_revenue,
  avg(trip.fare_amount) as avg_fare_amount,
  avg(trip.total_amount) as avg_total_amount,
  avg(trip.trip_duration_seconds) as avg_trip_duration_seconds,
  avg(case when trip.trip_distance_miles > 0 then trip.total_amount / trip.trip_distance_miles end) as avg_amount_per_mile
from {{ ref('stg__trip') }} trip
join {{ ref('dim__taxi_zone') }} zone
  on trip.dropoff_location_id = zone.location_id
group by
  trip.service_type,
  trip.dropoff_location_id,
  zone.borough,
  zone.zone_name,
  zone.service_zone
