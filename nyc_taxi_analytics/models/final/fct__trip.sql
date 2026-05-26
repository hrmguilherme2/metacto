select
  trip_id,
  service_type,
  {{ taxi_service_type_label('service_type') }} as service_type_label,
  vendor_id,
  dispatching_base_num,
  pickup_at,
  dropoff_at,
  pickup_location_id,
  dropoff_location_id,
  passenger_count,
  trip_distance_miles,
  trip_duration_seconds,
  fare_amount,
  tip_amount,
  tolls_amount,
  total_amount,
  payment_type,
  case
    when payment_type is null then null
    else {{ taxi_payment_type_label('payment_type') }}
  end as payment_type_label,
  shared_trip_flag,
  wav_flag,
  source_month,
  source_file
from {{ ref('stg__trip') }}
