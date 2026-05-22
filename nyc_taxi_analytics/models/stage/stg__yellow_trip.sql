with source as (
  select * from {{ ref('raw__yellow_trip') }}
)

select
  {{ generate_trip_id(["service_type", "source_file", "tpep_pickup_datetime", "tpep_dropoff_datetime", "PULocationID", "DOLocationID", "total_amount"]) }} as trip_id,
  service_type,
  cast(VendorID as int) as vendor_id,
  cast(null as string) as dispatching_base_num,
  cast(tpep_pickup_datetime as timestamp) as pickup_at,
  cast(tpep_dropoff_datetime as timestamp) as dropoff_at,
  cast(PULocationID as int) as pickup_location_id,
  cast(DOLocationID as int) as dropoff_location_id,
  cast(passenger_count as int) as passenger_count,
  cast(trip_distance as double) as trip_distance_miles,
  cast(unix_timestamp(tpep_dropoff_datetime) - unix_timestamp(tpep_pickup_datetime) as bigint) as trip_duration_seconds,
  cast(fare_amount as double) as fare_amount,
  cast(tip_amount as double) as tip_amount,
  cast(tolls_amount as double) as tolls_amount,
  cast(total_amount as double) as total_amount,
  {{ standardize_payment_type('payment_type') }} as payment_type,
  cast(null as boolean) as shared_trip_flag,
  cast(null as boolean) as wav_flag,
  cast(source_month as string) as source_month,
  cast(source_file as string) as source_file
from source
