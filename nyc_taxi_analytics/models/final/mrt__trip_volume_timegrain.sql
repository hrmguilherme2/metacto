with bucketed as (
  select
    'hour' as grain,
    date_trunc('hour', pickup_at) as bucket_start,
    service_type,
    {{ taxi_service_type_label('service_type') }} as service_type_label,
    fare_amount,
    total_amount,
    trip_duration_seconds
  from {{ ref('stg__trip') }}

  union all

  select
    'day' as grain,
    date_trunc('day', pickup_at) as bucket_start,
    service_type,
    {{ taxi_service_type_label('service_type') }} as service_type_label,
    fare_amount,
    total_amount,
    trip_duration_seconds
  from {{ ref('stg__trip') }}

  union all

  select
    'week' as grain,
    date_trunc('week', pickup_at) as bucket_start,
    service_type,
    {{ taxi_service_type_label('service_type') }} as service_type_label,
    fare_amount,
    total_amount,
    trip_duration_seconds
  from {{ ref('stg__trip') }}
)

select
  sha2(concat_ws('|', grain, cast(bucket_start as string), service_type), 256) as bucket_id,
  grain,
  bucket_start,
  service_type,
  service_type_label,
  count(*) as trip_count,
  sum(coalesce(total_amount, 0)) as total_revenue,
  avg(fare_amount) as avg_fare_amount,
  avg(total_amount) as avg_total_amount,
  avg(trip_duration_seconds) as avg_trip_duration_seconds
from bucketed
group by grain, bucket_start, service_type, service_type_label
