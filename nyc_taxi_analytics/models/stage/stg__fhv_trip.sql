with source as (
  select * from {{ ref('raw__fhv_trip') }}
)

select
  {{ generate_trip_id(["service_type", "source_file", "pickup_datetime", "dropOff_datetime", "dispatching_base_num", "PUlocationID", "DOlocationID"]) }} as trip_id,
  service_type,
  cast(null as int) as vendor_id,
  cast(dispatching_base_num as string) as dispatching_base_num,
  cast(pickup_datetime as timestamp) as pickup_at,
  cast(dropOff_datetime as timestamp) as dropoff_at,
  cast(PUlocationID as int) as pickup_location_id,
  cast(DOlocationID as int) as dropoff_location_id,
  cast(null as int) as passenger_count,
  cast(null as double) as trip_distance_miles,
  cast(unix_timestamp(dropOff_datetime) - unix_timestamp(pickup_datetime) as bigint) as trip_duration_seconds,
  cast(null as double) as fare_amount,
  cast(null as double) as tip_amount,
  cast(null as double) as tolls_amount,
  cast(null as double) as total_amount,
  cast(null as string) as payment_type,
  case
    when cast(SR_Flag as int) = 1 then true
    when cast(SR_Flag as int) = 0 then false
    else null
  end as shared_trip_flag,
  cast(null as boolean) as wav_flag,
  cast(source_month as string) as source_month,
  cast(source_file as string) as source_file
from source
