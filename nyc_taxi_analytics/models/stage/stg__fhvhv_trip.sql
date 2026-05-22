with source as (
  select * from {{ ref('raw__fhvhv_trip') }}
)

select
  {{ generate_trip_id(["service_type", "source_file", "pickup_datetime", "dropoff_datetime", "dispatching_base_num", "PULocationID", "DOLocationID", "trip_time"]) }} as trip_id,
  service_type,
  cast(null as int) as vendor_id,
  cast(dispatching_base_num as string) as dispatching_base_num,
  cast(pickup_datetime as timestamp) as pickup_at,
  cast(dropoff_datetime as timestamp) as dropoff_at,
  cast(PULocationID as int) as pickup_location_id,
  cast(DOLocationID as int) as dropoff_location_id,
  cast(null as int) as passenger_count,
  cast(trip_miles as double) as trip_distance_miles,
  cast(trip_time as bigint) as trip_duration_seconds,
  cast(base_passenger_fare as double) as fare_amount,
  cast(tips as double) as tip_amount,
  cast(tolls as double) as tolls_amount,
  cast(
    coalesce(base_passenger_fare, 0)
    + coalesce(tolls, 0)
    + coalesce(bcf, 0)
    + coalesce(sales_tax, 0)
    + coalesce(congestion_surcharge, 0)
    + coalesce(airport_fee, 0)
    + coalesce(tips, 0)
    + coalesce(cbd_congestion_fee, 0)
    as double
  ) as total_amount,
  cast(null as string) as payment_type,
  case
    when upper(shared_request_flag) = 'Y' then true
    when upper(shared_request_flag) = 'N' then false
    else null
  end as shared_trip_flag,
  case
    when upper(wav_request_flag) = 'Y' then true
    when upper(wav_request_flag) = 'N' then false
    else null
  end as wav_flag,
  cast(source_month as string) as source_month,
  cast(source_file as string) as source_file
from source
