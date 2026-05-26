select
  cast(lookup.location_id as int) as location_id,
  lookup.borough,
  lookup.zone_name,
  lookup.service_zone,
  geometry.geometry_geojson,
  cast(geometry.centroid_longitude as double) as centroid_longitude,
  cast(geometry.centroid_latitude as double) as centroid_latitude
from {{ ref('taxi_zone_lookup') }} lookup
left join {{ ref('taxi_zone_geometry') }} geometry
  on cast(lookup.location_id as int) = cast(geometry.location_id as int)
