with hourly as (
  select
    trip.service_type,
    {{ taxi_service_type_label('trip.service_type') }} as service_type_label,
    date_trunc('hour', trip.pickup_at) as bucket_start,
    trip.pickup_location_id,
    zone.borough as pickup_borough,
    zone.zone_name as pickup_zone_name,
    zone.service_zone as pickup_service_zone,
    zone.geometry_geojson,
    zone.centroid_longitude,
    zone.centroid_latitude,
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
    date_trunc('hour', trip.pickup_at),
    trip.pickup_location_id,
    zone.borough,
    zone.zone_name,
    zone.service_zone,
    zone.geometry_geojson,
    zone.centroid_longitude,
    zone.centroid_latitude
),

scored as (
  select
    *,
    max(trip_count) over (partition by service_type, bucket_start) as peak_trip_count
  from hourly
)

select
  sha2(
    concat_ws(
      '|',
      service_type,
      cast(bucket_start as string),
      cast(pickup_location_id as string)
    ),
    256
  ) as zone_hour_state_id,
  service_type,
  service_type_label,
  bucket_start,
  pickup_location_id,
  pickup_borough,
  pickup_zone_name,
  pickup_service_zone,
  geometry_geojson,
  centroid_longitude,
  centroid_latitude,
  trip_count,
  total_revenue,
  avg_fare_amount,
  avg_total_amount,
  avg_trip_duration_seconds,
  avg_amount_per_mile,
  case
    when trip_count >= peak_trip_count * 0.66 and trip_count >= 100 then 'High'
    when trip_count >= peak_trip_count * 0.33 and trip_count >= 25 then 'Medium'
    else 'Low'
  end as demand_tier,
  case
    when trip_count >= peak_trip_count * 0.66
      and avg_trip_duration_seconds >= 1800
      and avg_amount_per_mile < 12
      then 'CongestedZone'
    when trip_count >= peak_trip_count * 0.66
      then 'HighDemandZone'
    when pickup_service_zone = 'Airports'
      and trip_count >= peak_trip_count * 0.50
      then 'AirportPeakZone'
    else 'NormalZone'
  end as operating_state,
  case
    when trip_count >= peak_trip_count * 0.66
      and avg_trip_duration_seconds >= 1800
      and avg_amount_per_mile < 12
      then 'Review routing and dispatch priority'
    when trip_count >= peak_trip_count * 0.66
      then 'Reposition supply toward this pickup zone'
    when pickup_service_zone = 'Airports'
      and trip_count >= peak_trip_count * 0.50
      then 'Pre-stage airport supply for the next service window'
    else 'Monitor'
  end as recommended_action
from scored
