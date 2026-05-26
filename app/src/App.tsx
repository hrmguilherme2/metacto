import { Button, Classes, HTMLSelect, Section } from "@blueprintjs/core";
import {
  type IconName,
  type IconPaths,
  Icons,
  IconSize,
  SVGIconContainer,
} from "@blueprintjs/icons";
import type { ObjectOrInterfaceDefinition, WhereClause } from "@gsoftware/api";
import {
  type FilterDefinitionUnion,
  FilterList,
} from "@gsoftware/react-components/experimental/filter-list";
import {
  type ColumnDefinition,
  ObjectTable,
} from "@gsoftware/react-components/experimental/object-table";
import {
  createInitialMapState,
  type OntologyMapFeature,
  type OntologyMapLayerConfig,
  type OntologyMapTemporalPropertySource,
  type OntologyMapTimeRange,
  type OntologyMapTimeSeriesConfig,
  type OntologyMapTimeState,
  TemporalOntologyMap,
} from "@gsoftware/react-components/experimental/ontology-map";
import {
  useObjectSet,
  useOsdkAction,
  useOsdkClient,
  useOsdkObjects,
} from "@gsoftware/react/experimental";
import type { StyleSpecification } from "maplibre-gl";
import React from "react";

import {
  $Actions,
  DemandShockEvent,
  PaymentMetric,
  PickupZoneMetric,
  TaxiZone,
  TripVolumeBucket,
  ZoneHourState,
} from "./generatedNoCheck2/index.js";

export type RevenueMetricKey = "totalRevenue" | "avgFareAmount" | "tripCount";
type TableFormatRule = "currency" | "integer" | "percent" | "timestamp";

export interface AggregatedPickupZoneMetric {
  avgFareAmount: number;
  avgTotalAmount: number;
  demandTier: string;
  pickupBorough: string;
  pickupLocationId: number;
  pickupServiceZone: string;
  pickupZoneName: string;
  totalRevenue: number;
  tripCount: number;
}

interface DateRangeBounds {
  earliestDate: string;
  latestDate: string;
}

interface SimpleTableColumn<RowType> {
  cell: (row: RowType) => React.ReactNode;
  heading: string;
}

interface SelectedZoneComparison {
  metricValue: number;
  rank: number | null;
  shareOfPeak: number;
}

const revenueMetricLabels: Record<RevenueMetricKey, string> = {
  avgFareAmount: "Average fare",
  totalRevenue: "Total revenue",
  tripCount: "Trip count",
};
const tripVolumeFilterDefinitions: Array<
  FilterDefinitionUnion<TripVolumeBucket>
> = [
  {
    filterComponent: "LISTOGRAM",
    filterState: { type: "EXACT_MATCH", values: [] },
    id: "grain",
    key: "grain",
    label: "Aggregation Grain",
    type: "PROPERTY",
  },
  {
    filterComponent: "LISTOGRAM",
    filterState: { type: "EXACT_MATCH", values: [] },
    id: "serviceTypeLabel",
    key: "serviceTypeLabel",
    label: "Service",
    type: "PROPERTY",
  },
];

const pickupZoneFilterDefinitions: Array<
  FilterDefinitionUnion<PickupZoneMetric>
> = [
  {
    filterComponent: "LISTOGRAM",
    filterState: { type: "EXACT_MATCH", values: [] },
    id: "pickupZoneName",
    key: "pickupZoneName",
    label: "Pickup Zone",
    type: "PROPERTY",
  },
  {
    filterComponent: "LISTOGRAM",
    filterState: { type: "EXACT_MATCH", values: [] },
    id: "pickupBorough",
    key: "pickupBorough",
    label: "Pickup Borough",
    type: "PROPERTY",
  },
  {
    filterComponent: "LISTOGRAM",
    filterState: { type: "EXACT_MATCH", values: [] },
    id: "pickupServiceZone",
    key: "pickupServiceZone",
    label: "Pickup Service Zone",
    type: "PROPERTY",
  },
  {
    filterComponent: "LISTOGRAM",
    filterState: { type: "EXACT_MATCH", values: [] },
    id: "serviceTypeLabel",
    key: "serviceTypeLabel",
    label: "Service",
    type: "PROPERTY",
  },
  {
    filterComponent: "NUMBER_RANGE",
    filterState: { type: "NUMBER_RANGE" },
    id: "totalRevenue",
    key: "totalRevenue",
    label: "Total Revenue",
    type: "PROPERTY",
  },
];

const paymentFilterDefinitions: Array<FilterDefinitionUnion<PaymentMetric>> = [
  {
    filterComponent: "LISTOGRAM",
    filterState: { type: "EXACT_MATCH", values: [] },
    id: "paymentTypeLabel",
    key: "paymentTypeLabel",
    label: "Payment Method",
    type: "PROPERTY",
  },
  {
    filterComponent: "LISTOGRAM",
    filterState: { type: "EXACT_MATCH", values: [] },
    id: "serviceTypeLabel",
    key: "serviceTypeLabel",
    label: "Service",
    type: "PROPERTY",
  },
];

const tripVolumeColumns: Array<ColumnDefinition<TripVolumeBucket>> = [
  {
    locator: { id: "bucketStart", type: "property" },
    columnName: "Bucket",
    renderCell: (object) => formatTableValue(object.bucketStart, "timestamp"),
  },
  { locator: { id: "grain", type: "property" }, columnName: "Grain" },
  {
    locator: { id: "serviceTypeLabel", type: "property" },
    columnName: "Service",
    renderCell: (object) => displayOntologyText(object.serviceTypeLabel),
  },
  {
    locator: { id: "tripCount", type: "property" },
    columnName: "Trips",
    renderCell: (object) => formatTableValue(object.tripCount, "integer"),
  },
  {
    locator: { id: "totalRevenue", type: "property" },
    columnName: "Revenue",
    renderCell: (object) => formatTableValue(object.totalRevenue, "currency"),
  },
  {
    locator: { id: "avgFareAmount", type: "property" },
    columnName: "Average Fare",
    renderCell: (object) => formatTableValue(object.avgFareAmount, "currency"),
  },
];

const pickupZoneColumns: Array<ColumnDefinition<PickupZoneMetric>> = [
  {
    locator: { id: "pickupZoneName", type: "property" },
    columnName: "Pickup Zone",
    pinned: "left",
    width: 220,
  },
  {
    locator: { id: "pickupBorough", type: "property" },
    columnName: "Borough",
  },
  {
    locator: { id: "pickupServiceZone", type: "property" },
    columnName: "Service Zone",
  },
  {
    locator: { id: "serviceTypeLabel", type: "property" },
    columnName: "Service",
    renderCell: (object) => displayOntologyText(object.serviceTypeLabel),
  },
  {
    id: "tripDemand",
    locator: { id: "tripCount", type: "property" },
    columnName: "Demand",
    conditionalFormatting: {
      display: "badge",
      scope: "none",
    },
    orderable: false,
    width: 120,
  },
  {
    locator: { id: "tripCount", type: "property" },
    columnName: "Trips",
    renderCell: (object) => formatTableValue(object.tripCount, "integer"),
  },
  {
    locator: { id: "totalRevenue", type: "property" },
    columnName: "Revenue",
    renderCell: (object) => formatTableValue(object.totalRevenue, "currency"),
  },
  {
    locator: { id: "avgFareAmount", type: "property" },
    columnName: "Average Fare",
    renderCell: (object) => formatTableValue(object.avgFareAmount, "currency"),
  },
  {
    locator: { id: "avgTotalAmount", type: "property" },
    columnName: "Average Total",
    renderCell: (object) => formatTableValue(object.avgTotalAmount, "currency"),
  },
];

const paymentColumns: Array<ColumnDefinition<PaymentMetric>> = [
  {
    locator: { id: "paymentTypeLabel", type: "property" },
    columnName: "Payment Method",
    pinned: "left",
    renderCell: (object) => displayOntologyText(object.paymentTypeLabel),
  },
  {
    locator: { id: "serviceTypeLabel", type: "property" },
    columnName: "Service",
    renderCell: (object) => displayOntologyText(object.serviceTypeLabel),
  },
  {
    locator: { id: "tripCount", type: "property" },
    columnName: "Trips",
    renderCell: (object) => formatTableValue(object.tripCount, "integer"),
  },
  {
    locator: { id: "totalRevenue", type: "property" },
    columnName: "Revenue",
    renderCell: (object) => formatTableValue(object.totalRevenue, "currency"),
  },
  {
    locator: { id: "totalTipAmount", type: "property" },
    columnName: "Total Tips",
    renderCell: (object) => formatTableValue(object.totalTipAmount, "currency"),
  },
  {
    locator: { id: "avgFareAmount", type: "property" },
    columnName: "Average Fare",
    renderCell: (object) => formatTableValue(object.avgFareAmount, "currency"),
  },
  {
    locator: { id: "avgTotalAmount", type: "property" },
    columnName: "Average Total",
    renderCell: (object) => formatTableValue(object.avgTotalAmount, "currency"),
  },
  {
    locator: { id: "avgTipRatio", type: "property" },
    columnName: "Tip Ratio",
    renderCell: (object) => formatTableValue(object.avgTipRatio, "percent"),
  },
];

const taxiMapStyle: StyleSpecification = {
  glyphs: "https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf",
  layers: [
    {
      id: "background",
      paint: { "background-color": "#111827" },
      type: "background",
    },
    {
      id: "carto-layer",
      maxzoom: 19,
      minzoom: 0,
      paint: {
        "raster-brightness-max": 1,
        "raster-brightness-min": 0,
        "raster-opacity": 1,
      },
      source: "carto-dark",
      type: "raster",
    },
  ],
  sources: {
    "carto-dark": {
      attribution:
        "&copy; <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a> contributors &copy; <a href=\"https://carto.com/attributions\">CARTO</a>",
      tileSize: 256,
      tiles: [
        "https://a.basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}@2x.png",
        "https://b.basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}@2x.png",
        "https://c.basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}@2x.png",
      ],
      type: "raster",
    },
  },
  version: 8,
};

const fallbackMapTimeRange: OntologyMapTimeRange = {
  end: "2009-01-31T23:59:59.999Z",
  start: "2009-01-01T00:00:00.000Z",
};

const mapMetricFeatureProperties: Record<RevenueMetricKey, string> = {
  avgFareAmount: "currentAvgFareAmount",
  totalRevenue: "currentTotalRevenue",
  tripCount: "currentTripCount",
};

const mapMetricColorStops: Record<RevenueMetricKey, Array<[number, string]>> = {
  avgFareAmount: [
    [0, "#22c55e"],
    [18, "#facc15"],
    [36, "#ef4444"],
  ],
  totalRevenue: [
    [0, "#22c55e"],
    [3000, "#facc15"],
    [9000, "#ef4444"],
  ],
  tripCount: [
    [0, "#22c55e"],
    [150, "#facc15"],
    [450, "#ef4444"],
  ],
};

const taxiZoneMapLayer = {
  displays: [
    {
      color: {
        fallbackColor: "#e5e7eb",
        kind: "property",
        numericColorStops: mapMetricColorStops.totalRevenue,
        property: mapMetricFeatureProperties.totalRevenue,
      },
      fillPolygons: true,
      id: "zone-fill",
      kind: "choropleth",
      labels: {
        rows: [{ property: "zoneName" }],
        style: "card",
        visibility: "hover",
      },
      legendTitle: "Pickup demand",
      opacity: { kind: "fixed", value: 0.74 },
      source: "geometryGeojson",
      strokeWidth: { kind: "fixed", value: 1.1 },
    },
  ],
  geometry: {
    kind: "geoshape",
    property: "geometryGeojson",
  },
  icon: "polygon-filter|#0ea5e9",
  id: "taxi-zones",
  kind: "object",
  objectTypeApiName: "TaxiZone",
  title: "Taxi Zones",
} satisfies OntologyMapLayerConfig;

function taxiZoneMapLayerForMetric(
  metric: RevenueMetricKey,
): OntologyMapLayerConfig {
  return {
    ...taxiZoneMapLayer,
    displays: taxiZoneMapLayer.displays.map((display) => ({
      ...display,
      color: {
        fallbackColor: "#e5e7eb",
        kind: "property",
        numericColorStops: mapMetricColorStops[metric],
        property: mapMetricFeatureProperties[metric],
      },
    })),
  };
}

const demandShockEventLayer = {
  displays: [
    {
      color: {
        kind: "property",
        property: "operatingState",
        stringColorMapping: {
          domain: [
            "AirportPeakZone",
            "CongestedZone",
            "HighDemandZone",
          ],
          manual: {
            AirportPeakZone: "#38bdf8",
            CongestedZone: "#f97316",
            HighDemandZone: "#ef4444",
          },
          mode: "manual",
        },
      },
      eventTime: { startProperty: "eventTime" },
      icon: {
        markerShape: "circle",
        textProperty: "operatingState",
      },
      id: "demand-shock-markers",
      kind: "circle",
      labels: {
        rows: [
          { property: "pickupZoneName" },
          { property: "operatingState" },
          { property: "recommendedAction" },
        ],
        style: "card",
        visibility: "hover",
      },
      legendTitle: "Demand Shock Events",
      opacity: {
        activeOpacity: 0.95,
        inactiveOpacity: 0.45,
        kind: "by-time",
      },
      radius: { kind: "fixed", value: 8 },
      source: "centroid",
    },
  ],
  geometry: {
    kind: "geopoint",
    latitudeProperty: "centroidLatitude",
    longitudeProperty: "centroidLongitude",
  },
  icon: "warning-sign|#ef4444",
  id: "demand-shock-events",
  kind: "object",
  objectTypeApiName: "DemandShockEvent",
  title: "Demand Shock Events",
} satisfies OntologyMapLayerConfig;

function isEmptyWhereClause<T extends ObjectOrInterfaceDefinition>(
  whereClause: WhereClause<T>,
): boolean {
  return Object.keys(whereClause as Record<string, unknown>).length === 0;
}

function mergeWhereClauses<T extends ObjectOrInterfaceDefinition>(
  firstWhereClause: WhereClause<T>,
  secondWhereClause: WhereClause<T>,
): WhereClause<T> {
  const firstIsEmpty = isEmptyWhereClause(firstWhereClause);
  const secondIsEmpty = isEmptyWhereClause(secondWhereClause);

  if (firstIsEmpty && secondIsEmpty) {
    return {};
  }

  if (firstIsEmpty) {
    return secondWhereClause;
  }

  if (secondIsEmpty) {
    return firstWhereClause;
  }

  return {
    $and: [firstWhereClause, secondWhereClause],
  } as unknown as WhereClause<T>;
}

function buildTripVolumeTimeWhereClause(
  filterWindow: OntologyMapTimeRange | undefined,
): WhereClause<TripVolumeBucket> {
  if (!filterWindow) {
    return {};
  }

  const clauses: Array<WhereClause<TripVolumeBucket>> = [];

  clauses.push({
    bucketStart: {
      $gte: filterWindow.start,
    },
  } as unknown as WhereClause<TripVolumeBucket>);
  clauses.push({
    bucketStart: {
      $lte: filterWindow.end,
    },
  } as unknown as WhereClause<TripVolumeBucket>);

  if (clauses.length === 0) {
    return {};
  }

  return { $and: clauses } as unknown as WhereClause<TripVolumeBucket>;
}

function pickupLocationWhereClause(
  locationId: number,
): WhereClause<PickupZoneMetric> {
  return {
    pickupLocationId: { $eq: locationId },
  } as unknown as WhereClause<PickupZoneMetric>;
}

function pickupZoneNameWhereClause(
  pickupZoneName: string,
): WhereClause<PickupZoneMetric> {
  return {
    pickupZoneName: { $eq: pickupZoneName },
  } as unknown as WhereClause<PickupZoneMetric>;
}

function buildSelectedPickupZoneWhereClause(
  locationId: number,
  pickupZoneName: string | null,
): WhereClause<PickupZoneMetric> {
  if (!pickupZoneName) {
    return pickupLocationWhereClause(locationId);
  }

  return {
    $and: [
      pickupLocationWhereClause(locationId),
      pickupZoneNameWhereClause(pickupZoneName),
    ],
  } as unknown as WhereClause<PickupZoneMetric>;
}

function zoneHourStateWhereClause(
  locationId: number,
): WhereClause<ZoneHourState> {
  return {
    pickupLocationId: { $eq: locationId },
  } as unknown as WhereClause<ZoneHourState>;
}

function zoneHourBucketStartWhereClause(
  bucketStart: string,
): WhereClause<ZoneHourState> {
  return {
    bucketStart: { $eq: bucketStart },
  } as unknown as WhereClause<ZoneHourState>;
}

function buildZoneHourSelectedTimeWhereClause(
  bucketStart: string | null,
): WhereClause<ZoneHourState> {
  return bucketStart == null ? {} : zoneHourBucketStartWhereClause(bucketStart);
}

function demandShockEventTimeWhereClause(
  eventTime: string | null,
): WhereClause<DemandShockEvent> {
  return eventTime == null
    ? {}
    : {
      eventTime: { $eq: eventTime },
    } as unknown as WhereClause<DemandShockEvent>;
}

function timestampToDateInput(value: unknown): string | null {
  const date = temporalValueToDate(value);

  if (date == null) {
    return null;
  }

  return date.toISOString().slice(0, 10);
}

function temporalValueToDate(value: unknown): Date | null {
  if (value == null || value === "") {
    return null;
  }

  if (value instanceof Date) {
    return Number.isFinite(value.getTime()) ? value : null;
  }

  if (typeof value !== "string" && typeof value !== "number") {
    return null;
  }

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) {
    return null;
  }

  return date;
}

function deriveDateRangeBounds(
  rows: ReadonlyArray<TripVolumeBucket.OsdkInstance>,
): DateRangeBounds | null {
  const dates = rows
    .map((row) => timestampToDateInput(row.bucketStart))
    .filter((date): date is string => date != null)
    .sort();

  if (dates.length === 0) {
    return null;
  }

  return {
    earliestDate: dates[0],
    latestDate: dates[dates.length - 1],
  };
}

function normalizedTripVolumeGrain(value: unknown): string | null {
  if (typeof value !== "string" || value.trim() === "") {
    return null;
  }

  return value.trim().toLowerCase();
}

function preferredTripVolumeTimelineGrain(
  rows: ReadonlyArray<TripVolumeBucket.OsdkInstance>,
): string | null {
  const grains = new Set(
    rows
      .map((row) => normalizedTripVolumeGrain(row.grain))
      .filter((grain): grain is string => grain != null),
  );
  const preferredGrains = ["hour", "day", "week", "month", "quarter", "year"];

  return preferredGrains.find((grain) => grains.has(grain)) ?? null;
}

function medianNumber(values: number[]): number | null {
  if (values.length === 0) {
    return null;
  }

  const sortedValues = [...values].sort((firstValue, secondValue) =>
    firstValue - secondValue
  );
  const middleIndex = Math.floor(sortedValues.length / 2);

  if (sortedValues.length % 2 === 1) {
    return sortedValues[middleIndex];
  }

  return (sortedValues[middleIndex - 1] + sortedValues[middleIndex]) / 2;
}

function selectLatestContiguousTimelineRows(
  rows: ReadonlyArray<TripVolumeBucket.OsdkInstance>,
): ReadonlyArray<TripVolumeBucket.OsdkInstance> {
  const timestampedRows = rows
    .map((row) => {
      const bucketDate = temporalValueToDate(row.bucketStart);

      return bucketDate == null
        ? null
        : { row, timestampValue: bucketDate.getTime() };
    })
    .filter((
      row,
    ): row is {
      row: TripVolumeBucket.OsdkInstance;
      timestampValue: number;
    } => row != null);

  if (timestampedRows.length < 12) {
    return rows;
  }

  const sortedTimestamps = [
    ...new Set(
      timestampedRows.map((row) => row.timestampValue),
    ),
  ].sort((firstTimestamp, secondTimestamp) => firstTimestamp - secondTimestamp);
  const gaps = sortedTimestamps
    .slice(1)
    .map((timestampValue, timestampIndex) =>
      timestampValue - sortedTimestamps[timestampIndex]
    )
    .filter((gapValue) => gapValue > 0);
  const medianGap = medianNumber(gaps);

  if (medianGap == null || medianGap <= 0) {
    return rows;
  }

  const maximumContiguousGap = medianGap * 24;
  let contiguousStartTimestamp = sortedTimestamps[0];

  for (
    let timestampIndex = sortedTimestamps.length - 1;
    timestampIndex > 0;
    timestampIndex -= 1
  ) {
    const gapValue = sortedTimestamps[timestampIndex]
      - sortedTimestamps[timestampIndex - 1];

    if (gapValue > maximumContiguousGap) {
      contiguousStartTimestamp = sortedTimestamps[timestampIndex];
      break;
    }
  }

  const contiguousRows = timestampedRows
    .filter((row) => row.timestampValue >= contiguousStartTimestamp)
    .map((row) => row.row);

  return contiguousRows.length >= 12 ? contiguousRows : rows;
}

function excludePartialTrailingHourDay(
  rows: ReadonlyArray<TripVolumeBucket.OsdkInstance>,
): ReadonlyArray<TripVolumeBucket.OsdkInstance> {
  const hoursByDate = new Map<string, Set<string>>();

  rows.forEach((row) => {
    const bucketDate = temporalValueToDate(row.bucketStart);

    if (bucketDate == null) {
      return;
    }

    const bucketIso = bucketDate.toISOString();
    const bucketDateKey = bucketIso.slice(0, 10);
    const hourSet = hoursByDate.get(bucketDateKey) ?? new Set<string>();

    hourSet.add(bucketIso.slice(11, 13));
    hoursByDate.set(bucketDateKey, hourSet);
  });

  const dateKeys = [...hoursByDate.keys()].sort();

  if (dateKeys.length < 2) {
    return rows;
  }

  const latestDateKey = dateKeys[dateKeys.length - 1];
  const latestHourCount = hoursByDate.get(latestDateKey)?.size ?? 0;

  if (latestHourCount >= 24) {
    return rows;
  }

  return rows.filter((row) => {
    const bucketDate = temporalValueToDate(row.bucketStart);

    return bucketDate == null
      || bucketDate.toISOString().slice(0, 10) !== latestDateKey;
  });
}

export function selectTripVolumeTimelineRows(
  rows: ReadonlyArray<TripVolumeBucket.OsdkInstance>,
): ReadonlyArray<TripVolumeBucket.OsdkInstance> {
  const preferredGrain = preferredTripVolumeTimelineGrain(rows);

  if (preferredGrain == null) {
    return selectLatestContiguousTimelineRows(rows);
  }

  const grainRows = rows.filter((row) =>
    normalizedTripVolumeGrain(row.grain)
      === preferredGrain
  );

  const completeGrainRows = preferredGrain === "hour"
    ? excludePartialTrailingHourDay(grainRows)
    : grainRows;

  return selectLatestContiguousTimelineRows(completeGrainRows);
}

function dateBoundsToMapRange(
  dateBounds: DateRangeBounds | null,
): OntologyMapTimeRange {
  if (!dateBounds) {
    return fallbackMapTimeRange;
  }

  return {
    end: `${dateBounds.latestDate}T23:59:59.999Z`,
    start: `${dateBounds.earliestDate}T00:00:00.000Z`,
  };
}

function formatInteger(value: number): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(value);
}

function formatCompact(value: number): string {
  return new Intl.NumberFormat("en-US", {
    compactDisplay: "short",
    maximumFractionDigits: 1,
    notation: "compact",
  }).format(value);
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    currency: "USD",
    maximumFractionDigits: 0,
    notation: value >= 1000000 ? "compact" : "standard",
    style: "currency",
  }).format(value);
}

function displayOntologyText(value: unknown, fallback = "Unknown"): string {
  if (value == null || value === "") {
    return fallback;
  }

  if (
    typeof value === "boolean"
    || typeof value === "number"
    || typeof value === "string"
  ) {
    return String(value);
  }

  return fallback;
}

function tableNumber(value: unknown): number | null {
  const numericValue = typeof value === "string" ? Number(value) : value;

  return typeof numericValue === "number" && Number.isFinite(numericValue)
    ? numericValue
    : null;
}

export function formatTableValue(
  value: unknown,
  rule: TableFormatRule,
): string {
  if (value == null || value === "") {
    return "No value";
  }

  if (rule === "timestamp") {
    const timestamp = temporalValueToDate(value);

    if (timestamp == null) {
      return "No value";
    }

    return new Intl.DateTimeFormat("en-US", {
      day: "numeric",
      hour: "numeric",
      hour12: true,
      minute: "2-digit",
      month: "short",
      timeZone: "UTC",
      year: "numeric",
    }).format(timestamp);
  }

  const numericValue = tableNumber(value);

  if (numericValue == null) {
    return "No value";
  }

  if (rule === "currency") {
    return new Intl.NumberFormat("en-US", {
      currency: "USD",
      maximumFractionDigits: 2,
      minimumFractionDigits: 2,
      style: "currency",
      useGrouping: true,
    }).format(numericValue);
  }

  if (rule === "percent") {
    return new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 2,
      minimumFractionDigits: 2,
      style: "percent",
    }).format(numericValue);
  }

  return formatInteger(numericValue);
}

function formatPercent(value: number): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 1,
    minimumFractionDigits: 1,
    style: "percent",
  }).format(value);
}

function numeric(value: number | string | null | undefined): number {
  const numericValue = typeof value === "string" ? Number(value) : value;

  return typeof numericValue === "number" && Number.isFinite(numericValue)
    ? numericValue
    : 0;
}

function metricForZone(
  row: AggregatedPickupZoneMetric,
  metric: RevenueMetricKey,
): number {
  if (metric === "avgFareAmount") {
    return row.avgFareAmount;
  }

  if (metric === "tripCount") {
    return row.tripCount;
  }

  return row.totalRevenue;
}

export function calculateSelectedZoneComparison(
  rows: ReadonlyArray<AggregatedPickupZoneMetric>,
  selectedLocationId: number | null,
  metric: RevenueMetricKey,
): SelectedZoneComparison {
  if (selectedLocationId == null || rows.length === 0) {
    return {
      metricValue: 0,
      rank: null,
      shareOfPeak: 0,
    };
  }

  const rankedRows = [...rows].sort(
    (firstRow, secondRow) =>
      metricForZone(secondRow, metric) - metricForZone(firstRow, metric),
  );
  const selectedIndex = rankedRows.findIndex((row) =>
    row.pickupLocationId === selectedLocationId
  );

  if (selectedIndex < 0) {
    return {
      metricValue: 0,
      rank: null,
      shareOfPeak: 0,
    };
  }

  const selectedMetricValue = metricForZone(rankedRows[selectedIndex], metric);
  const peakMetricValue = metricForZone(rankedRows[0], metric);

  return {
    metricValue: selectedMetricValue,
    rank: selectedIndex + 1,
    shareOfPeak: peakMetricValue > 0
      ? selectedMetricValue / peakMetricValue
      : 0,
  };
}

function demandTierClassName(tier: unknown): string {
  if (typeof tier !== "string" || tier.trim().length === 0) {
    return "demand-tier-low";
  }

  const normalizedTier = tier.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");

  return `demand-tier-${normalizedTier}`;
}

const pickupPreviewColumns: Array<
  SimpleTableColumn<PickupZoneMetric.OsdkInstance>
> = [
  {
    cell: (row) => row.pickupZoneName ?? "Unknown",
    heading: "Pickup Zone",
  },
  {
    cell: (row) => row.pickupBorough ?? "Unknown",
    heading: "Borough",
  },
  {
    cell: (row) => displayOntologyText(row.serviceTypeLabel),
    heading: "Service",
  },
  {
    cell: (row) => {
      const tier = displayOntologyText(row.demandTier);

      return (
        <span className={`compact-badge ${demandTierClassName(tier)}`}>
          {tier}
        </span>
      );
    },
    heading: "Demand",
  },
  {
    cell: (row) => formatTableValue(row.tripCount, "integer"),
    heading: "Trips",
  },
  {
    cell: (row) => formatTableValue(row.totalRevenue, "currency"),
    heading: "Revenue",
  },
];

const tripVolumePreviewColumns: Array<
  SimpleTableColumn<TripVolumeBucket.OsdkInstance>
> = [
  {
    cell: (row) => formatTableValue(row.bucketStart, "timestamp"),
    heading: "Bucket",
  },
  {
    cell: (row) => row.grain ?? "Unknown",
    heading: "Grain",
  },
  {
    cell: (row) => displayOntologyText(row.serviceTypeLabel),
    heading: "Service",
  },
  {
    cell: (row) => formatTableValue(row.tripCount, "integer"),
    heading: "Trips",
  },
  {
    cell: (row) => formatTableValue(row.totalRevenue, "currency"),
    heading: "Revenue",
  },
];

const paymentPreviewColumns: Array<
  SimpleTableColumn<PaymentMetric.OsdkInstance>
> = [
  {
    cell: (row) => displayOntologyText(row.paymentTypeLabel),
    heading: "Payment Method",
  },
  {
    cell: (row) => displayOntologyText(row.serviceTypeLabel),
    heading: "Service",
  },
  {
    cell: (row) => formatTableValue(row.tripCount, "integer"),
    heading: "Trips",
  },
  {
    cell: (row) => formatTableValue(row.totalRevenue, "currency"),
    heading: "Revenue",
  },
  {
    cell: (row) => formatTableValue(row.avgTipRatio, "percent"),
    heading: "Tip Ratio",
  },
];

function pickupPreviewRowKey(
  row: PickupZoneMetric.OsdkInstance,
  rowIndex: number,
): string {
  return `${row.pickupLocationId ?? rowIndex}-${row.serviceType ?? "unknown"}`;
}

function tripVolumePreviewRowKey(
  row: TripVolumeBucket.OsdkInstance,
  rowIndex: number,
): string {
  return `${String(row.bucketStart ?? rowIndex)}-${row.grain ?? "unknown"}-${
    row.serviceType ?? "unknown"
  }`;
}

function paymentPreviewRowKey(
  row: PaymentMetric.OsdkInstance,
  rowIndex: number,
): string {
  return `${row.paymentType ?? rowIndex}-${row.serviceType ?? "unknown"}`;
}

function BlueprintStandardIcon({
  color,
  name,
}: {
  color?: string;
  name: IconName;
}) {
  const [iconPaths, setIconPaths] = React.useState<IconPaths | undefined>(() =>
    Icons.getPaths(name, IconSize.STANDARD)
  );

  React.useEffect(
    function loadIconPaths() {
      let isMounted = true;
      const loadedIconPaths = Icons.getPaths(name, IconSize.STANDARD);

      if (loadedIconPaths != null) {
        setIconPaths(loadedIconPaths);
      } else {
        void Icons.load(name, IconSize.STANDARD).then(() => {
          if (isMounted) {
            setIconPaths(Icons.getPaths(name, IconSize.STANDARD));
          }
        });
      }

      return () => {
        isMounted = false;
      };
    },
    [name],
  );

  return (
    <span className="blueprint-icon-16" aria-hidden={true}>
      <SVGIconContainer color={color} iconName={name}>
        {iconPaths?.map((path, index) => (
          <path d={path} fillRule="evenodd" key={index} />
        )) ?? []}
      </SVGIconContainer>
    </span>
  );
}

function SimpleOntologyTable<RowType>({
  columns,
  emptyLabel,
  getRowKey,
  rows,
}: {
  columns: ReadonlyArray<SimpleTableColumn<RowType>>;
  emptyLabel: string;
  getRowKey: (row: RowType, rowIndex: number) => string;
  rows: ReadonlyArray<RowType>;
}) {
  const rowCount = rows.length;
  const visibleRows = rows.slice(0, 50);
  const visibleRowCount = visibleRows.length;

  if (visibleRowCount === 0) {
    return <div className="empty-state">{emptyLabel}</div>;
  }

  return (
    <div className="simple-ontology-table-wrap">
      <table className="simple-ontology-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.heading}>{column.heading}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {visibleRows.map((row, rowIndex) => (
            <tr key={getRowKey(row, rowIndex)}>
              {columns.map((column) => (
                <td key={column.heading}>{column.cell(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {rowCount > visibleRowCount && (
        <div className="simple-table-footer">
          Showing {formatInteger(visibleRowCount)} of {formatInteger(rowCount)}
        </div>
      )}
    </div>
  );
}

function weightedAverage(total: number, weight: number): number {
  return weight > 0 ? total / weight : 0;
}

function aggregatePickupZoneMetrics(
  rows: ReadonlyArray<PickupZoneMetric.OsdkInstance>,
): AggregatedPickupZoneMetric[] {
  const groupedRows = new Map<
    number,
    AggregatedPickupZoneMetric & {
      demandTierTripCount: number;
      fareWeight: number;
      totalWeight: number;
    }
  >();

  rows.forEach((row) => {
    const pickupLocationId = numeric(row.pickupLocationId);

    if (pickupLocationId <= 0) {
      return;
    }

    const currentRow = groupedRows.get(pickupLocationId) ?? {
      avgFareAmount: 0,
      avgTotalAmount: 0,
      demandTier: "Unknown",
      demandTierTripCount: 0,
      fareWeight: 0,
      pickupBorough: row.pickupBorough ?? "Unknown",
      pickupLocationId,
      pickupServiceZone: row.pickupServiceZone ?? "Unknown",
      pickupZoneName: row.pickupZoneName ?? String(row.$title),
      totalRevenue: 0,
      totalWeight: 0,
      tripCount: 0,
    };
    const tripCount = numeric(row.tripCount);

    currentRow.tripCount += tripCount;
    currentRow.totalRevenue += numeric(row.totalRevenue);
    currentRow.fareWeight += numeric(row.avgFareAmount) * tripCount;
    currentRow.totalWeight += numeric(row.avgTotalAmount) * tripCount;

    if (
      typeof row.demandTier === "string"
      && row.demandTier.trim().length > 0
      && tripCount >= currentRow.demandTierTripCount
    ) {
      currentRow.demandTier = row.demandTier;
      currentRow.demandTierTripCount = tripCount;
    }

    groupedRows.set(pickupLocationId, currentRow);
  });

  return Array.from(groupedRows.values()).map((row) => ({
    avgFareAmount: weightedAverage(row.fareWeight, row.tripCount),
    avgTotalAmount: weightedAverage(row.totalWeight, row.tripCount),
    demandTier: row.demandTier,
    pickupBorough: row.pickupBorough,
    pickupLocationId: row.pickupLocationId,
    pickupServiceZone: row.pickupServiceZone,
    pickupZoneName: row.pickupZoneName,
    totalRevenue: row.totalRevenue,
    tripCount: row.tripCount,
  }));
}

export function selectEffectiveTimelineBucketStart(
  rows: ReadonlyArray<{ bucketStart?: unknown }>,
  selectedTime: string,
): string | null {
  const selectedDate = temporalValueToDate(selectedTime);
  const sortedTimestamps = [
    ...new Set(
      rows
        .map((row) => temporalValueToDate(row.bucketStart)?.getTime())
        .filter((value): value is number => value != null),
    ),
  ].sort((firstTimestamp, secondTimestamp) => firstTimestamp - secondTimestamp);

  if (sortedTimestamps.length === 0) {
    return null;
  }

  if (selectedDate == null) {
    return new Date(sortedTimestamps[sortedTimestamps.length - 1])
      .toISOString();
  }

  const selectedTimestamp = selectedDate.getTime();
  const previousTimestamp = sortedTimestamps
    .filter((timestampValue) => timestampValue <= selectedTimestamp)
    .pop();

  return new Date(previousTimestamp ?? sortedTimestamps[0]).toISOString();
}

function totalTrips(
  rows: ReadonlyArray<TripVolumeBucket.OsdkInstance>,
): number {
  return rows.reduce((total, row) => total + numeric(row.tripCount), 0);
}

function totalRevenue(
  rows: ReadonlyArray<PickupZoneMetric.OsdkInstance>,
): number {
  return rows.reduce((total, row) => total + numeric(row.totalRevenue), 0);
}

function initialMapTimeState(
  range: OntologyMapTimeRange,
): OntologyMapTimeState {
  return createInitialMapState({
    latestMode: true,
    range,
    selectedTime: range.end,
    timezone: "local",
  });
}

function buildAggregateTripVolumeTimeSeries(
  rows: ReadonlyArray<TripVolumeBucket.OsdkInstance>,
): OntologyMapTimeSeriesConfig[] {
  const valuesByTimestamp = new Map<
    string,
    { totalRevenue: number; tripCount: number }
  >();

  rows.forEach((row) => {
    const bucketDate = temporalValueToDate(row.bucketStart);

    if (bucketDate == null) {
      return;
    }

    const timestampKey = bucketDate.toISOString();
    const currentValue = valuesByTimestamp.get(timestampKey) ?? {
      totalRevenue: 0,
      tripCount: 0,
    };

    currentValue.totalRevenue += numeric(row.totalRevenue);
    currentValue.tripCount += numeric(row.tripCount);
    valuesByTimestamp.set(timestampKey, currentValue);
  });

  const sortedEntries = [...valuesByTimestamp.entries()].sort(
    ([firstTimestamp], [secondTimestamp]) =>
      firstTimestamp.localeCompare(secondTimestamp),
  );
  const featureTitle = "All taxi zones";

  return [
    {
      color: "#3b82f6",
      featureTitle,
      id: "taxi-trip-count",
      title: "Trip Count",
      unit: "trips",
      values: sortedEntries.map(([timestampValue, value]) => ({
        time: timestampValue,
        value: value.tripCount,
      })),
    },
    {
      color: "#22c55e",
      featureTitle,
      id: "taxi-total-revenue",
      title: "Total Revenue",
      unit: "USD",
      values: sortedEntries.map(([timestampValue, value]) => ({
        time: timestampValue,
        value: value.totalRevenue,
      })),
    },
  ];
}

function buildTaxiZoneTimeSeries(
  tripVolumeRows: ReadonlyArray<TripVolumeBucket.OsdkInstance>,
): OntologyMapTimeSeriesConfig[] {
  return buildAggregateTripVolumeTimeSeries(tripVolumeRows);
}

function recordRows(
  rows: ReadonlyArray<object>,
): ReadonlyArray<Record<string, unknown>> {
  return rows as ReadonlyArray<Record<string, unknown>>;
}

function buildZoneHourTemporalProperties({
  idPrefix,
  rows,
  showInTimeline,
}: {
  idPrefix: string;
  rows: ReadonlyArray<ZoneHourState.OsdkInstance>;
  showInTimeline: boolean;
}): OntologyMapTemporalPropertySource[] {
  const objects = recordRows(rows);

  return [
    {
      aggregation: { kind: "sum" },
      category: "Activity",
      featurePrimaryKeyProperty: "pickupLocationId",
      featureTitleProperty: "pickupZoneName",
      id: `${idPrefix}-trip-count`,
      objects,
      scope: "per-object" as const,
      selectedValueProperty: "currentTripCount",
      showInTimeline,
      timeProperty: "bucketStart",
      title: "Trip count",
      valueProperty: "tripCount",
    },
    {
      aggregation: { kind: "sum" },
      category: "Activity",
      featurePrimaryKeyProperty: "pickupLocationId",
      featureTitleProperty: "pickupZoneName",
      id: `${idPrefix}-total-revenue`,
      objects,
      scope: "per-object" as const,
      selectedValueProperty: "currentTotalRevenue",
      showInTimeline,
      timeProperty: "bucketStart",
      title: "Total revenue",
      unit: "USD",
      valueProperty: "totalRevenue",
    },
    {
      aggregation: { kind: "weighted-average", weightProperty: "tripCount" },
      category: "Pricing",
      featurePrimaryKeyProperty: "pickupLocationId",
      featureTitleProperty: "pickupZoneName",
      id: `${idPrefix}-avg-fare`,
      objects,
      scope: "per-object" as const,
      selectedValueProperty: "currentAvgFareAmount",
      showInTimeline,
      timeProperty: "bucketStart",
      title: "Average fare",
      unit: "USD",
      valueProperty: "avgFareAmount",
    },
    {
      aggregation: { kind: "max-by", orderProperty: "tripCount" },
      category: "Pricing",
      featurePrimaryKeyProperty: "pickupLocationId",
      featureTitleProperty: "pickupZoneName",
      id: `${idPrefix}-demand-tier`,
      objects,
      scope: "per-object" as const,
      selectedValueProperty: "currentDemandTier",
      showInTimeline: false,
      timeProperty: "bucketStart",
      title: "Demand tier",
      valueProperty: "demandTier",
    },
    {
      aggregation: { kind: "max-by", orderProperty: "tripCount" },
      category: "Status",
      featurePrimaryKeyProperty: "pickupLocationId",
      featureTitleProperty: "pickupZoneName",
      id: `${idPrefix}-operating-state`,
      objects,
      scope: "per-object" as const,
      selectedValueProperty: "currentOperatingState",
      showInSeriesPanel: true,
      showInTimeline: false,
      timeProperty: "bucketStart",
      title: "Operating state",
      valueProperty: "operatingState",
    },
    {
      aggregation: { kind: "max-by", orderProperty: "tripCount" },
      category: "Status",
      featurePrimaryKeyProperty: "pickupLocationId",
      featureTitleProperty: "pickupZoneName",
      id: `${idPrefix}-recommended-action`,
      objects,
      scope: "per-object" as const,
      selectedValueProperty: "currentRecommendedAction",
      showInSeriesPanel: true,
      showInTimeline: false,
      timeProperty: "bucketStart",
      title: "Recommended action",
      valueProperty: "recommendedAction",
    },
    {
      aggregation: { kind: "max-by", orderProperty: "tripCount" },
      category: "Status",
      featurePrimaryKeyProperty: "pickupLocationId",
      featureTitleProperty: "pickupZoneName",
      id: `${idPrefix}-bucket-start`,
      objects,
      scope: "per-object" as const,
      selectedValueProperty: "currentBucketStart",
      showInSeriesPanel: true,
      showInTimeline: false,
      timeProperty: "bucketStart",
      title: "Bucket start",
      valueProperty: "bucketStart",
    },
  ];
}

function TaxiZoneMap({
  currentZoneHourRows,
  demandShockEventRows,
  mapTimeState,
  metric,
  onMapTimeStateChanged,
  taxiZones,
  taxiZoneTimeSeries,
  selectedZoneHourTimelineRows,
  selectedLocationId,
  onClearSelection,
  onMetricChanged,
  onSelectLocationId,
}: {
  currentZoneHourRows: ReadonlyArray<ZoneHourState.OsdkInstance>;
  demandShockEventRows: ReadonlyArray<DemandShockEvent.OsdkInstance>;
  mapTimeState: OntologyMapTimeState;
  metric: RevenueMetricKey;
  onMapTimeStateChanged: (timeState: OntologyMapTimeState) => void;
  taxiZones: ReadonlyArray<TaxiZone.OsdkInstance>;
  taxiZoneTimeSeries: OntologyMapTimeSeriesConfig[];
  selectedZoneHourTimelineRows: ReadonlyArray<ZoneHourState.OsdkInstance>;
  selectedLocationId: number | null;
  onClearSelection: () => void;
  onMetricChanged: (metric: RevenueMetricKey) => void;
  onSelectLocationId: (locationId: number) => void;
}) {
  const taxiZoneLayer = React.useMemo(
    () => taxiZoneMapLayerForMetric(metric),
    [metric],
  );
  const temporalProperties = React.useMemo(
    () => [
      ...buildZoneHourTemporalProperties({
        idPrefix: "current-zone-hour",
        rows: currentZoneHourRows,
        showInTimeline: false,
      }),
      ...buildZoneHourTemporalProperties({
        idPrefix: "selected-zone-hour",
        rows: selectedZoneHourTimelineRows,
        showInTimeline: true,
      }),
    ],
    [currentZoneHourRows, selectedZoneHourTimelineRows],
  );
  const selectedPrimaryKeys = selectedLocationId == null
    ? []
    : [String(selectedLocationId)];
  const handleMapSelectionChange = React.useCallback((
    features: OntologyMapFeature[],
  ) => {
    if (features.length === 0) {
      onClearSelection();
      return;
    }

    const locationId = numeric(
      features[0]?.properties.locationId as number | string | null | undefined,
    );

    if (locationId <= 0) {
      return;
    }

    onSelectLocationId(locationId);
  }, [onClearSelection, onSelectLocationId]);
  const hasTaxiZoneObjects = taxiZones.length > 0;

  return (
    <section className="map-workspace-primary">
      <div className="panel-heading map-panel-heading">
        <div>
          <h2>Pickup Zone Map</h2>

          <p>
            Ontology object layer with legend, selection panel, and viewport
            auto zoom.
          </p>
        </div>

        <label className="metric-select">
          <span>Map metric</span>

          <HTMLSelect
            onChange={(event) =>
              onMetricChanged(event.target.value as RevenueMetricKey)}
            options={Object.entries(revenueMetricLabels).map((
              [value, label],
            ) => ({
              label,
              value,
            }))}
            value={metric}
          />
        </label>
      </div>

      <div className="map-analytics-grid">
        <div className="map-frame">
          <div
            aria-hidden={true}
            className="map-widget-panel map-legend-panel"
            style={{ display: "none" }}
          >
            <div className="map-layer-title">Pickup zone metrics</div>

            <div className="map-layer-meta">
              <span>Object layer</span>

              <strong>TaxiZone + ZoneHourState</strong>
            </div>

            <div className="map-legend-scale">
              <span className="legend-swatch legend-low" />

              <span className="legend-swatch legend-mid" />

              <span className="legend-swatch legend-high" />
            </div>

            <div className="map-legend-labels">
              <span>{revenueMetricLabels[metric]}</span>

              <span>Selected time</span>
            </div>
          </div>

          <div
            aria-hidden={true}
            className="map-control-stack"
            style={{ display: "none" }}
          >
            <span>Layer visibility</span>

            <strong>Zones visible</strong>

            <span>Selection tools</span>

            <strong>Single object</strong>

            <span>Viewport</span>

            <strong>Auto zoom</strong>

            <span>Series</span>

            <strong>Timeline</strong>

            <span>Events</span>

            <strong>{demandShockEventRows.length}</strong>
          </div>

          {!hasTaxiZoneObjects && (
            <div className="empty-state">Loading taxi zone objects...</div>
          )}

          {hasTaxiZoneObjects && (
            <TemporalOntologyMap
              className="taxi-ontology-map"
              eventSources={[
                {
                  layer: demandShockEventLayer,
                  objectTypeApiName: "DemandShockEvent",
                  objects: recordRows(demandShockEventRows),
                  primaryKeyProperty: "eventId",
                  titleProperty: "pickupZoneName",
                },
              ]}
              histogramDefinitions={[
                {
                  id: "borough",
                  property: "borough",
                  title: "Borough",
                },
                {
                  id: "service-zone",
                  property: "serviceZone",
                  title: "Service Zone",
                },
              ]}
              mapStyle={taxiMapStyle}
              objectSources={[
                {
                  layer: taxiZoneLayer,
                  objectTypeApiName: "TaxiZone",
                  objects: recordRows(taxiZones),
                  primaryKeyProperty: "locationId",
                  titleProperty: "zoneName",
                },
              ]}
              onSelectionChange={handleMapSelectionChange}
              onTimeStateChange={onMapTimeStateChanged}
              selectedPrimaryKeys={selectedPrimaryKeys}
              settings={{
                defaultViewport: {
                  latitude: 40.72,
                  longitude: -73.94,
                  zoom: 9.3,
                },
                theme: "dark",
                timezone: mapTimeState.timezone,
                unitSystem: "imperial",
              }}
              temporalProperties={temporalProperties}
              timeSeries={taxiZoneTimeSeries}
              timeState={mapTimeState}
            />
          )}
        </div>
      </div>
    </section>
  );
}

function SummaryStrip({
  paymentRows,
  pickupRows,
  taxiZones,
  tripVolumeRows,
}: {
  paymentRows: ReadonlyArray<PaymentMetric.OsdkInstance>;
  pickupRows: ReadonlyArray<PickupZoneMetric.OsdkInstance>;
  taxiZones: ReadonlyArray<TaxiZone.OsdkInstance>;
  tripVolumeRows: ReadonlyArray<TripVolumeBucket.OsdkInstance>;
}) {
  const topPaymentType = paymentRows.reduce<PaymentMetric.OsdkInstance | null>(
    (currentTop, row) => {
      if (
        !currentTop || numeric(row.tripCount) > numeric(currentTop.tripCount)
      ) {
        return row;
      }

      return currentTop;
    },
    null,
  );

  return (
    <section className="summary-strip control-room-metrics">
      <div>
        <span>Taxi Zones</span>

        <strong>{formatInteger(taxiZones.length)}</strong>
      </div>

      <div>
        <span>Trip Volume</span>

        <strong>{formatCompact(totalTrips(tripVolumeRows))}</strong>
      </div>

      <div>
        <span>Pickup Revenue</span>

        <strong>{formatCurrency(totalRevenue(pickupRows))}</strong>
      </div>

      <div>
        <span>Top Payment Method</span>

        <strong>
          {displayOntologyText(topPaymentType?.paymentTypeLabel, "None")}
        </strong>
      </div>
    </section>
  );
}

function ZoneActionPanel({
  selectedLocationId,
  selectedZoneLabel,
  zoneState,
}: {
  selectedLocationId: number | null;
  selectedZoneLabel: string | null;
  zoneState: ZoneHourState.OsdkInstance | null;
}) {
  const setZonePriorityAction = useOsdkAction($Actions.setZonePriority);
  const createZoneInvestigationAction = useOsdkAction(
    $Actions.createZoneInvestigation,
  );
  const actionReason = typeof zoneState?.recommendedAction === "string"
      && zoneState.recommendedAction.trim().length > 0
    ? zoneState.recommendedAction
    : null;
  const priority = typeof zoneState?.demandTier === "string"
      && zoneState.demandTier.trim().length > 0
    ? zoneState.demandTier
    : null;
  const isDisabled = selectedLocationId == null
    || zoneState == null
    || priority == null
    || actionReason == null;
  const selectedLabel = selectedZoneLabel ?? "No selected zone";
  const actionError = setZonePriorityAction.error
    ?? createZoneInvestigationAction.error;
  const isPending = setZonePriorityAction.isPending
    || createZoneInvestigationAction.isPending;
  const handleSetPriority = React.useCallback(async () => {
    if (isDisabled || priority == null || actionReason == null) {
      return;
    }

    await setZonePriorityAction.applyAction({
      priority,
      reason: actionReason,
    });
  }, [actionReason, isDisabled, priority, setZonePriorityAction]);
  const handleCreateInvestigation = React.useCallback(async () => {
    if (isDisabled || actionReason == null) {
      return;
    }

    await createZoneInvestigationAction.applyAction({
      assignee: null,
      reason: actionReason,
    });
  }, [actionReason, createZoneInvestigationAction, isDisabled]);

  return (
    <section className="workspace-panel ontology-action-panel">
      <div className="workspace-panel-header">
        <div>
          <h2>Zone Actions</h2>

          <p>
            Action parameters are defaulted from the selected ontology object.
          </p>
        </div>
      </div>

      <div className="action-panel-grid">
        <div className="action-context-card">
          <span>Selected zone</span>

          <strong>{selectedLabel}</strong>
        </div>

        <div className="action-context-card">
          <span>Operating state</span>

          <strong>
            {displayOntologyText(zoneState?.operatingState, "Pending")}
          </strong>
        </div>

        <div className="action-context-card action-context-wide">
          <span>Recommended action</span>

          <strong>
            {displayOntologyText(zoneState?.recommendedAction, "Select a zone")}
          </strong>
        </div>
      </div>

      <div className="ontology-action-buttons">
        <Button
          disabled={isDisabled || isPending}
          icon={
            <BlueprintStandardIcon
              color="currentColor"
              name={"flag" as IconName}
            />
          }
          onClick={handleSetPriority}
          text="Set Zone Priority"
        />

        <Button
          disabled={isDisabled || isPending}
          icon={
            <BlueprintStandardIcon
              color="currentColor"
              name={"search" as IconName}
            />
          }
          onClick={handleCreateInvestigation}
          text="Create Zone Investigation"
        />
      </div>

      {actionError && (
        <div className="action-error">
          {JSON.stringify(actionError)}
        </div>
      )}
    </section>
  );
}

function App() {
  const osdkClient = useOsdkClient();
  const tripVolumeObjectSet = React.useMemo(
    () => osdkClient(TripVolumeBucket),
    [osdkClient],
  );
  const pickupZoneObjectSet = React.useMemo(
    () => osdkClient(PickupZoneMetric),
    [osdkClient],
  );
  const paymentObjectSet = React.useMemo(
    () => osdkClient(PaymentMetric),
    [osdkClient],
  );
  const zoneHourStateObjectSet = React.useMemo(
    () => osdkClient(ZoneHourState),
    [osdkClient],
  );
  const [
    tripVolumeDimensionWhereClause,
    setTripVolumeDimensionWhereClause,
  ] = React.useState<WhereClause<TripVolumeBucket>>({});
  const [mapTimeState, setMapTimeState] = React.useState(() =>
    initialMapTimeState(fallbackMapTimeRange)
  );
  const [mapAvailableTimeRange, setMapAvailableTimeRange] = React.useState(
    fallbackMapTimeRange,
  );
  const [pickupZoneDimensionWhereClause, setPickupZoneDimensionWhereClause] =
    React.useState<WhereClause<PickupZoneMetric>>({});
  const [selectedPickupZoneWhereClause, setSelectedPickupZoneWhereClause] =
    React.useState<WhereClause<PickupZoneMetric>>({});
  const [paymentWhereClause, setPaymentWhereClause] = React.useState<
    WhereClause<PaymentMetric>
  >({});
  const [selectedLocationId, setSelectedLocationId] = React.useState<
    number | null
  >(null);
  const [selectedRevenueMetric, setSelectedRevenueMetric] = React.useState<
    RevenueMetricKey
  >("totalRevenue");
  const [queryStage, setQueryStage] = React.useState(0);
  const pickupRowsEnabled = queryStage >= 1;
  const tripRowsEnabled = queryStage >= 2;
  const paymentRowsEnabled = queryStage >= 3;
  const handlePickupZoneFilterChanged = React.useCallback(
    (whereClause: WhereClause<PickupZoneMetric>) => {
      setPickupZoneDimensionWhereClause(whereClause);
      setSelectedPickupZoneWhereClause({});
      setSelectedLocationId(null);
    },
    [],
  );
  const tripVolumeTimeWhereClause = React.useMemo(
    () => buildTripVolumeTimeWhereClause(mapTimeState.filterWindow),
    [mapTimeState.filterWindow],
  );
  const tripVolumeWhereClause = React.useMemo(
    () =>
      mergeWhereClauses(
        tripVolumeDimensionWhereClause,
        tripVolumeTimeWhereClause,
      ),
    [tripVolumeDimensionWhereClause, tripVolumeTimeWhereClause],
  );
  const pickupZoneWhereClause = React.useMemo(
    () =>
      mergeWhereClauses(
        pickupZoneDimensionWhereClause,
        selectedPickupZoneWhereClause,
      ),
    [pickupZoneDimensionWhereClause, selectedPickupZoneWhereClause],
  );
  const selectedZoneHourTimelineWhereClause = React.useMemo(
    () =>
      selectedLocationId == null
        ? {}
        : zoneHourStateWhereClause(selectedLocationId),
    [selectedLocationId],
  );

  const taxiZones = useOsdkObjects(TaxiZone, {
    $select: [
      "borough",
      "centroidLatitude",
      "centroidLongitude",
      "geometryGeojson",
      "locationId",
      "serviceZone",
      "zoneName",
    ] as unknown as Array<TaxiZone.PropertyKeys>,
    autoFetchMore: true,
    enabled: true,
    orderBy: { locationId: "asc" },
    pageSize: 300,
  });
  const tripVolumeRows = useObjectSet(tripVolumeObjectSet, {
    $select: [
      "avgFareAmount",
      "bucketStart",
      "grain",
      "serviceType",
      "serviceTypeLabel",
      "totalRevenue",
      "tripCount",
    ],
    enabled: tripRowsEnabled,
    orderBy: { bucketStart: "desc" },
    pageSize: 1000,
    where: tripVolumeWhereClause,
  });
  const tripVolumeTimelineRows = useObjectSet(tripVolumeObjectSet, {
    $select: [
      "avgFareAmount",
      "bucketStart",
      "grain",
      "serviceType",
      "serviceTypeLabel",
      "totalRevenue",
      "tripCount",
    ],
    autoFetchMore: true,
    enabled: tripRowsEnabled,
    orderBy: { bucketStart: "desc" },
    pageSize: 1000,
    where: tripVolumeDimensionWhereClause,
  });
  const pickupZoneRows = useObjectSet(pickupZoneObjectSet, {
    $select: [
      "avgFareAmount",
      "avgTotalAmount",
      "demandTier",
      "pickupBorough",
      "pickupLocationId",
      "pickupServiceZone",
      "pickupZoneName",
      "serviceType",
      "serviceTypeLabel",
      "totalRevenue",
      "tripCount",
    ],
    enabled: pickupRowsEnabled,
    orderBy: { totalRevenue: "desc" },
    pageSize: 5000,
    where: pickupZoneWhereClause,
  });
  const pickupZoneComparisonRows = useObjectSet(pickupZoneObjectSet, {
    $select: [
      "avgFareAmount",
      "avgTotalAmount",
      "demandTier",
      "pickupBorough",
      "pickupLocationId",
      "pickupServiceZone",
      "pickupZoneName",
      "serviceType",
      "serviceTypeLabel",
      "totalRevenue",
      "tripCount",
    ],
    enabled: pickupRowsEnabled,
    orderBy: { totalRevenue: "desc" },
    pageSize: 5000,
    where: pickupZoneDimensionWhereClause,
  });
  const paymentRows = useObjectSet(paymentObjectSet, {
    $select: [
      "avgFareAmount",
      "avgTipRatio",
      "avgTotalAmount",
      "paymentType",
      "paymentTypeLabel",
      "serviceType",
      "serviceTypeLabel",
      "totalRevenue",
      "totalTipAmount",
      "tripCount",
    ],
    enabled: paymentRowsEnabled,
    orderBy: { tripCount: "desc" },
    pageSize: 100,
    where: paymentWhereClause,
  });
  const currentMapBucketStart = React.useMemo(
    () =>
      selectEffectiveTimelineBucketStart(
        tripVolumeTimelineRows.data ?? [],
        mapTimeState.selectedTime,
      ),
    [mapTimeState.selectedTime, tripVolumeTimelineRows.data],
  );
  const currentZoneHourStateWhereClause = React.useMemo(
    () => buildZoneHourSelectedTimeWhereClause(currentMapBucketStart),
    [currentMapBucketStart],
  );
  const demandShockEventWhereClause = React.useMemo(
    () => demandShockEventTimeWhereClause(currentMapBucketStart),
    [currentMapBucketStart],
  );
  const selectedZoneHourStateWhereClause = React.useMemo(
    () => {
      const selectedZoneWhereClause = selectedLocationId == null
        ? {}
        : zoneHourStateWhereClause(selectedLocationId);

      return mergeWhereClauses(
        selectedZoneWhereClause,
        currentZoneHourStateWhereClause,
      );
    },
    [currentZoneHourStateWhereClause, selectedLocationId],
  );
  const currentZoneHourRows = useObjectSet(zoneHourStateObjectSet, {
    $select: [
      "avgFareAmount",
      "avgTotalAmount",
      "bucketStart",
      "demandTier",
      "operatingState",
      "pickupBorough",
      "pickupLocationId",
      "pickupServiceZone",
      "pickupZoneName",
      "recommendedAction",
      "serviceType",
      "serviceTypeLabel",
      "totalRevenue",
      "tripCount",
    ],
    enabled: tripRowsEnabled && currentMapBucketStart != null,
    orderBy: { tripCount: "desc" },
    pageSize: 5000,
    where: currentZoneHourStateWhereClause,
  });
  const demandShockEventRows = useOsdkObjects(DemandShockEvent, {
    $select: [
      "centroidLatitude",
      "centroidLongitude",
      "demandTier",
      "eventId",
      "eventTime",
      "operatingState",
      "pickupLocationId",
      "pickupZoneName",
      "recommendedAction",
      "totalRevenue",
      "tripCount",
      "zoneHourStateId",
    ],
    enabled: tripRowsEnabled && currentMapBucketStart != null,
    orderBy: { eventTime: "desc" },
    pageSize: 1000,
    where: demandShockEventWhereClause,
  });
  const selectedZoneHourStates = useObjectSet(zoneHourStateObjectSet, {
    $select: [
      "bucketStart",
      "demandTier",
      "operatingState",
      "pickupLocationId",
      "pickupZoneName",
      "recommendedAction",
      "serviceTypeLabel",
      "tripCount",
    ],
    enabled: selectedLocationId != null,
    orderBy: { bucketStart: "desc" },
    pageSize: 1,
    where: selectedZoneHourStateWhereClause,
  });
  const selectedZoneHourTimelineRows = useObjectSet(zoneHourStateObjectSet, {
    $select: [
      "avgFareAmount",
      "avgTotalAmount",
      "bucketStart",
      "demandTier",
      "operatingState",
      "pickupLocationId",
      "pickupZoneName",
      "recommendedAction",
      "serviceTypeLabel",
      "totalRevenue",
      "tripCount",
    ],
    autoFetchMore: true,
    enabled: selectedLocationId != null,
    orderBy: { bucketStart: "desc" },
    pageSize: 1000,
    where: selectedZoneHourTimelineWhereClause,
  });
  const aggregatedPickupRows = React.useMemo(
    () => aggregatePickupZoneMetrics(pickupZoneRows.data ?? []),
    [pickupZoneRows.data],
  );
  const aggregatedComparisonPickupRows = React.useMemo(
    () => aggregatePickupZoneMetrics(pickupZoneComparisonRows.data ?? []),
    [pickupZoneComparisonRows.data],
  );
  const pickupZoneNamesByLocationId = React.useMemo(() => {
    const zoneNames = new Map<number, string>();

    currentZoneHourRows.data?.forEach((row) => {
      const locationId = numeric(row.pickupLocationId);

      if (locationId > 0 && row.pickupZoneName) {
        zoneNames.set(locationId, row.pickupZoneName);
      }
    });

    selectedZoneHourTimelineRows.data?.forEach((row) => {
      const locationId = numeric(row.pickupLocationId);

      if (locationId > 0 && row.pickupZoneName) {
        zoneNames.set(locationId, row.pickupZoneName);
      }
    });

    aggregatedComparisonPickupRows.forEach((row) => {
      zoneNames.set(row.pickupLocationId, row.pickupZoneName);
    });

    aggregatedPickupRows.forEach((row) => {
      zoneNames.set(row.pickupLocationId, row.pickupZoneName);
    });

    taxiZones.data?.forEach((zone) => {
      const locationId = numeric(zone.locationId);

      if (!zoneNames.has(locationId) && zone.zoneName) {
        zoneNames.set(locationId, zone.zoneName);
      }
    });

    return zoneNames;
  }, [
    aggregatedComparisonPickupRows,
    aggregatedPickupRows,
    currentZoneHourRows.data,
    selectedZoneHourTimelineRows.data,
    taxiZones.data,
  ]);
  const tripVolumeTimelineSourceRows = React.useMemo(
    () => selectTripVolumeTimelineRows(tripVolumeTimelineRows.data ?? []),
    [tripVolumeTimelineRows.data],
  );
  const tripVolumeDateBounds = React.useMemo(
    () => deriveDateRangeBounds(tripVolumeTimelineSourceRows),
    [tripVolumeTimelineSourceRows],
  );
  const nextMapAvailableTimeRange = React.useMemo(
    () => dateBoundsToMapRange(tripVolumeDateBounds),
    [tripVolumeDateBounds],
  );
  const isLoading = taxiZones.isLoading
    || (tripRowsEnabled && tripVolumeRows.isLoading)
    || (tripRowsEnabled && tripVolumeTimelineRows.isLoading)
    || (tripRowsEnabled && currentZoneHourRows.isLoading)
    || (tripRowsEnabled && demandShockEventRows.isLoading)
    || (pickupRowsEnabled && pickupZoneRows.isLoading)
    || (pickupRowsEnabled && pickupZoneComparisonRows.isLoading)
    || (paymentRowsEnabled && paymentRows.isLoading)
    || (selectedLocationId != null && selectedZoneHourStates.isLoading)
    || (selectedLocationId != null && selectedZoneHourTimelineRows.isLoading);
  const error = taxiZones.error
    ?? (tripRowsEnabled ? tripVolumeRows.error : null)
    ?? (tripRowsEnabled ? tripVolumeTimelineRows.error : null)
    ?? (tripRowsEnabled ? currentZoneHourRows.error : null)
    ?? (tripRowsEnabled ? demandShockEventRows.error : null)
    ?? (pickupRowsEnabled ? pickupZoneRows.error : null)
    ?? (pickupRowsEnabled ? pickupZoneComparisonRows.error : null)
    ?? (paymentRowsEnabled ? paymentRows.error : null)
    ?? (selectedLocationId != null ? selectedZoneHourStates.error : null)
    ?? (selectedLocationId != null ? selectedZoneHourTimelineRows.error : null);
  const loadedObjectCount = (taxiZones.data?.length ?? 0)
    + (tripVolumeRows.data?.length ?? 0)
    + (currentZoneHourRows.data?.length ?? 0)
    + (demandShockEventRows.data?.length ?? 0)
    + (pickupZoneRows.data?.length ?? 0)
    + (paymentRows.data?.length ?? 0);
  const selectedTaxiZone = React.useMemo(() => {
    if (selectedLocationId == null) {
      return null;
    }

    return taxiZones.data?.find((zone) =>
      numeric(zone.locationId) === selectedLocationId
    ) ?? null;
  }, [selectedLocationId, taxiZones.data]);
  const selectedPickupZoneLabel = selectedLocationId == null
    ? null
    : pickupZoneNamesByLocationId.get(selectedLocationId)
      ?? selectedTaxiZone?.zoneName
      ?? `Location ${selectedLocationId}`;
  const selectedZoneState = selectedZoneHourStates.data?.[0] ?? null;
  const clearSelectedPickupZone = React.useCallback(() => {
    setSelectedLocationId(null);
    setSelectedPickupZoneWhereClause({});
  }, []);
  const replaceSelectedPickupZone = React.useCallback(
    (locationId: number) => {
      setSelectedLocationId(locationId);
      setSelectedPickupZoneWhereClause(
        buildSelectedPickupZoneWhereClause(
          locationId,
          pickupZoneNamesByLocationId.get(locationId) ?? null,
        ),
      );
    },
    [pickupZoneNamesByLocationId],
  );
  const mapTimeRange = mapAvailableTimeRange;
  const taxiZoneTimeSeries = React.useMemo(
    () =>
      buildTaxiZoneTimeSeries(
        tripVolumeTimelineSourceRows,
      ),
    [
      tripVolumeTimelineSourceRows,
    ],
  );
  const onMapTimeStateChanged = React.useCallback(
    (nextMapTimeState: OntologyMapTimeState) => {
      setMapTimeState(nextMapTimeState);
    },
    [],
  );

  React.useEffect(() => {
    if (mapTimeState.filterWindow) {
      return;
    }

    setMapAvailableTimeRange((currentMapTimeRange) =>
      currentMapTimeRange.start === nextMapAvailableTimeRange.start
        && currentMapTimeRange.end === nextMapAvailableTimeRange.end
        ? currentMapTimeRange
        : nextMapAvailableTimeRange
    );
  }, [mapTimeState.filterWindow, nextMapAvailableTimeRange]);

  React.useEffect(() => {
    setMapTimeState((currentMapTimeState) =>
      createInitialMapState({
        filterWindow: currentMapTimeState.filterWindow,
        latestMode: currentMapTimeState.latestMode,
        range: mapTimeRange,
        selectedTime: currentMapTimeState.latestMode
          ? mapTimeRange.end
          : currentMapTimeState.selectedTime,
        timezone: currentMapTimeState.timezone,
      })
    );
  }, [mapTimeRange]);

  React.useEffect(() => {
    const currentStageIsReady = queryStage === 0
      ? !taxiZones.isLoading && (taxiZones.data?.length ?? 0) > 0
      : queryStage === 1
      ? !pickupZoneRows.isLoading && (pickupZoneRows.data?.length ?? 0) > 0
      : queryStage === 2
      ? !tripVolumeTimelineRows.isLoading
        && (tripVolumeTimelineRows.data?.length ?? 0) > 0
      : queryStage === 3
      ? !paymentRows.isLoading && (paymentRows.data?.length ?? 0) > 0
      : false;

    if (!currentStageIsReady || queryStage >= 4) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setQueryStage((currentStage) => Math.min(currentStage + 1, 4));
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [
    paymentRows.data,
    paymentRows.isLoading,
    pickupZoneRows.data,
    pickupZoneRows.isLoading,
    queryStage,
    taxiZones.data,
    taxiZones.isLoading,
    tripVolumeRows.data,
    tripVolumeRows.isLoading,
    tripVolumeTimelineRows.data,
    tripVolumeTimelineRows.isLoading,
  ]);

  React.useEffect(() => {
    if (aggregatedPickupRows.length !== 1) {
      return;
    }

    const nextLocationId = aggregatedPickupRows[0].pickupLocationId;

    setSelectedLocationId((currentLocationId) =>
      currentLocationId === nextLocationId ? currentLocationId : nextLocationId
    );
  }, [aggregatedPickupRows]);

  return (
    <div
      className={["app-shell", Classes.DARK].join(" ")}
      data-osdk-theme="dark"
    >
      <div className="control-room-shell">
        <aside className="control-room-sidebar">
          <div className="sidebar-brand">
            <span className="brand-mark">NY</span>

            <div>
              <strong>TaxiOps</strong>

              <span>OSDK sandbox</span>
            </div>
          </div>

          <section className="sidebar-panel">
            <div className="sidebar-panel-header">
              <h2>Controls</h2>

              <span>Active</span>
            </div>

            <div className="control-stack">
              <div>
                <span>Is Automated</span>

                <strong>true</strong>
              </div>

              <div>
                <span>Loaded Object Rows</span>

                <strong>{formatInteger(loadedObjectCount)}</strong>
              </div>

              <div>
                <span>Updated</span>

                <strong>Live object sets</strong>
              </div>
            </div>
          </section>

          <div className="sidebar-filter-stack">
            {selectedLocationId != null && selectedPickupZoneLabel && (
              <section className="selected-map-filter">
                <div>
                  <span>Map-selected pickup zone</span>

                  <strong>{selectedPickupZoneLabel}</strong>

                  {selectedTaxiZone?.borough && (
                    <small>{selectedTaxiZone.borough}</small>
                  )}
                </div>

                <Button onClick={clearSelectedPickupZone} text="Clear" />
              </section>
            )}

            <Section
              collapseProps={{ defaultIsOpen: true }}
              collapsible={true}
              compact={true}
              icon="map-marker"
              title="Pickup filters"
            >
              <FilterList
                enableSorting={true}
                filterClause={pickupZoneDimensionWhereClause}
                filterDefinitions={pickupZoneFilterDefinitions}
                objectType={PickupZoneMetric}
                objectSet={pickupZoneObjectSet}
                onFilterClauseChanged={handlePickupZoneFilterChanged}
                showActiveFilterCount={true}
                showResetButton={true}
              />
            </Section>

            <Section
              collapseProps={{ defaultIsOpen: true }}
              collapsible={true}
              compact={true}
              icon="timeline-bar-chart"
              title="Trip filters"
            >
              <FilterList
                enableSorting={true}
                filterClause={tripVolumeDimensionWhereClause}
                filterDefinitions={tripVolumeFilterDefinitions}
                objectType={TripVolumeBucket}
                objectSet={tripVolumeObjectSet}
                onFilterClauseChanged={setTripVolumeDimensionWhereClause}
                showActiveFilterCount={true}
                showResetButton={true}
              />
            </Section>

            <Section
              collapseProps={{ defaultIsOpen: true }}
              collapsible={true}
              compact={true}
              icon="credit-card"
              title="Payment filters"
            >
              <FilterList
                enableSorting={true}
                filterClause={paymentWhereClause}
                filterDefinitions={paymentFilterDefinitions}
                objectType={PaymentMetric}
                objectSet={paymentObjectSet}
                onFilterClauseChanged={setPaymentWhereClause}
                showActiveFilterCount={true}
                showResetButton={true}
              />
            </Section>
          </div>
        </aside>

        <main className="control-room-main">
          <header className="control-room-header">
            <div>
              <div className="breadcrumb">
                NYC Taxi Ontology / Workspace 1055 / Pickup Operations
              </div>

              <h1>Process Optimization Control Room</h1>
            </div>

            <div className="header-actions">
              <Button text="Feedback" />

              <Button text="Documentation" />
            </div>
          </header>

          <div className="control-room-toolbar">
            <div className="status-group">
              <span className="status-pill">
                Open Metrics {formatInteger(pickupZoneRows.data?.length ?? 0)}
              </span>

              <span className="status-pill">
                Payment Groups {formatInteger(paymentRows.data?.length ?? 0)}
              </span>

              <span
                className={isLoading
                  ? "status-pill status-loading"
                  : "status-pill"}
              >
                {isLoading ? "Loading" : "Guardrails Active"}
              </span>
            </div>
          </div>

          {error && <div className="error-banner">{error.message}</div>}

          <SummaryStrip
            paymentRows={paymentRows.data ?? []}
            pickupRows={pickupZoneRows.data ?? []}
            taxiZones={taxiZones.data ?? []}
            tripVolumeRows={tripVolumeRows.data ?? []}
          />

          <TaxiZoneMap
            currentZoneHourRows={currentZoneHourRows.data ?? []}
            demandShockEventRows={demandShockEventRows.data ?? []}
            mapTimeState={mapTimeState}
            metric={selectedRevenueMetric}
            onClearSelection={clearSelectedPickupZone}
            onMapTimeStateChanged={onMapTimeStateChanged}
            onMetricChanged={setSelectedRevenueMetric}
            onSelectLocationId={replaceSelectedPickupZone}
            selectedLocationId={selectedLocationId}
            selectedZoneHourTimelineRows={selectedZoneHourTimelineRows.data
              ?? []}
            taxiZones={taxiZones.data ?? []}
            taxiZoneTimeSeries={taxiZoneTimeSeries}
          />

          <ZoneActionPanel
            selectedLocationId={selectedLocationId}
            selectedZoneLabel={selectedPickupZoneLabel}
            zoneState={selectedZoneState}
          />

          <section className="workspace-panel">
            <div className="workspace-panel-header">
              <div>
                <h2>Pickup Zone Metrics</h2>

                <p>
                  Ontology-backed table with conditional demand badges per
                  value.
                </p>
              </div>
            </div>

            <div className="workspace-table-primary">
              <div className="table-frame table-frame-primary">
                <ObjectTable
                  className="ontology-table"
                  columnDefinitions={pickupZoneColumns}
                  defaultOrderBy={[{
                    direction: "desc",
                    property: "totalRevenue",
                  }]}
                  filter={pickupZoneWhereClause}
                  objectSet={pickupZoneObjectSet}
                  objectType={PickupZoneMetric}
                  onFilterChanged={handlePickupZoneFilterChanged}
                  rowConditionalFormatting={{ property: "tripCount" }}
                />
              </div>
            </div>
          </section>

          <section className="workspace-grid workspace-grid-tables">
            <section className="workspace-panel">
              <div className="workspace-panel-header">
                <div>
                  <h2>Trip Volume Time Objects</h2>

                  <p>Grain, service, and timeline-filtered demand.</p>
                </div>
              </div>

              <div className="table-frame table-frame-secondary">
                <ObjectTable
                  className="ontology-table"
                  columnDefinitions={tripVolumeColumns}
                  defaultOrderBy={[{
                    direction: "desc",
                    property: "bucketStart",
                  }]}
                  filter={tripVolumeWhereClause}
                  objectSet={tripVolumeObjectSet}
                  objectType={TripVolumeBucket}
                  onFilterChanged={setTripVolumeDimensionWhereClause}
                />
              </div>
            </section>

            <section className="workspace-panel">
              <div className="workspace-panel-header">
                <div>
                  <h2>Payment Behavior Objects</h2>

                  <p>Reusable OSDK table bound to PaymentMetric objects.</p>
                </div>
              </div>

              <div className="table-frame table-frame-secondary">
                <ObjectTable
                  className="ontology-table"
                  columnDefinitions={paymentColumns}
                  defaultOrderBy={[{
                    direction: "desc",
                    property: "tripCount",
                  }]}
                  filter={paymentWhereClause}
                  objectSet={paymentObjectSet}
                  objectType={PaymentMetric}
                  onFilterChanged={setPaymentWhereClause}
                />
              </div>
            </section>
          </section>
        </main>
      </div>
    </div>
  );
}

export default App;
