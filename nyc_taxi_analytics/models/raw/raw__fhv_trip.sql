select
  dispatching_base_num,
  cast(pickup_datetime as timestamp) as pickup_datetime,
  cast(dropOff_datetime as timestamp) as dropOff_datetime,
  PUlocationID,
  DOlocationID,
  SR_Flag,
  Affiliated_base_number,
  input_file_name() as source_file,
  'fhv' as service_type,
  regexp_extract(input_file_name(), '_([0-9]{4}-[0-9]{2})\\.parquet$', 1) as source_month,
  current_timestamp() as ingested_at
from parquet.`{{ var('raw_fhv_path') }}`
