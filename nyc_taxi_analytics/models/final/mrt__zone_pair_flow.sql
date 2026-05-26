select
  sha2(
    concat_ws(
      '|',
      trip.service_type,
      cast(trip.pickup_location_id as string),
      cast(trip.dropoff_location_id as string)
    ),
    256
  ) as zone_pair_flow_id,
  trip.service_type,
  {{ taxi_service_type_label('trip.service_type') }} as service_type_label,
  trip.pickup_location_id,
  pickup_zone.borough as pickup_borough,
  pickup_zone.zone_name as pickup_zone_name,
  pickup_zone.service_zone as pickup_service_zone,
  trip.dropoff_location_id,
  dropoff_zone.borough as dropoff_borough,
  dropoff_zone.zone_name as dropoff_zone_name,
  dropoff_zone.service_zone as dropoff_service_zone,
  count(*) as trip_count,
  sum(coalesce(trip.total_amount, 0)) as total_revenue,
  sum(coalesce(trip.trip_distance_miles, 0)) as total_distance_miles,
  avg(trip.trip_duration_seconds) as avg_trip_duration_seconds,
  avg(trip.total_amount) as avg_total_amount,
  avg(case when trip.trip_distance_miles > 0 then trip.total_amount / trip.trip_distance_miles end) as avg_amount_per_mile
from {{ ref('stg__trip') }} trip
join {{ ref('dim__taxi_zone') }} pickup_zone
  on trip.pickup_location_id = pickup_zone.location_id
join {{ ref('dim__taxi_zone') }} dropoff_zone
  on trip.dropoff_location_id = dropoff_zone.location_id
group by
  trip.service_type,
  trip.pickup_location_id,
  pickup_zone.borough,
  pickup_zone.zone_name,
  pickup_zone.service_zone,
  trip.dropoff_location_id,
  dropoff_zone.borough,
  dropoff_zone.zone_name,
  dropoff_zone.service_zone
