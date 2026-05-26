with pickup_metrics as (
  select
    sha2(concat_ws('|', trip.service_type, cast(trip.pickup_location_id as string)), 256) as pickup_zone_metric_id,
    trip.service_type,
    {{ taxi_service_type_label('trip.service_type') }} as service_type_label,
    trip.pickup_location_id,
    zone.borough as pickup_borough,
    zone.zone_name as pickup_zone_name,
    zone.service_zone as pickup_service_zone,
    count(*) as trip_count,
    sum(coalesce(trip.total_amount, 0)) as total_revenue,
    avg(trip.fare_amount) as avg_fare_amount,
    avg(trip.total_amount) as avg_total_amount,
    avg(trip.trip_duration_seconds) as avg_trip_duration_seconds,
    avg(case when trip.trip_distance_miles > 0 then trip.total_amount / trip.trip_distance_miles end) as avg_amount_per_mile
  from {{ ref('stg__trip') }} trip
  join {{ ref('dim__taxi_zone') }} zone
    on trip.pickup_location_id = zone.location_id
  group by
    trip.service_type,
    trip.pickup_location_id,
    zone.borough,
    zone.zone_name,
    zone.service_zone
),

scored as (
  select
    *,
    max(trip_count) over (partition by service_type) as peak_trip_count
  from pickup_metrics
)

select
  pickup_zone_metric_id,
  service_type,
  service_type_label,
  pickup_location_id,
  pickup_borough,
  pickup_zone_name,
  pickup_service_zone,
  trip_count,
  total_revenue,
  avg_fare_amount,
  avg_total_amount,
  avg_trip_duration_seconds,
  avg_amount_per_mile,
  case
    when trip_count >= peak_trip_count * 0.66 and trip_count >= 100000 then 'High'
    when trip_count >= peak_trip_count * 0.33 and trip_count >= 40000 then 'Medium'
    else 'Low'
  end as demand_tier
from scored
