with unioned as (
  select * from {{ ref('stg__yellow_trip') }}
  union all
  select * from {{ ref('stg__green_trip') }}
  union all
  select * from {{ ref('stg__fhv_trip') }}
  union all
  select * from {{ ref('stg__fhvhv_trip') }}
)

select *
from unioned
where pickup_at is not null
  and dropoff_at is not null
  and dropoff_at >= pickup_at
  and pickup_location_id is not null
  and dropoff_location_id is not null
