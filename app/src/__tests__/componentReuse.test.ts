import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const currentFilePath = fileURLToPath(import.meta.url);
const packageRoot = resolve(dirname(currentFilePath), "..", "..");

function sourceFile(relativePath: string): string {
  return readFileSync(resolve(packageRoot, relativePath), "utf-8");
}

describe("NYC taxi dashboard component reuse", () => {
  it("uses OSDK object sets and reusable ontology-aware components", () => {
    const appSource = sourceFile("src/App.tsx");
    const mainSource = sourceFile("src/main.tsx");
    const packageSource = sourceFile("package.json");

    expect(mainSource).toContain("@gsoftware/react/experimental");
    expect(mainSource).toContain("OsdkProvider2");
    expect(appSource).toContain("useOsdkObjects");
    expect(appSource).toContain(
      "@gsoftware/react-components/experimental/filter-list",
    );
    expect(appSource).toContain(
      "@gsoftware/react-components/experimental/object-table",
    );
    expect(appSource).toContain(
      "@gsoftware/react-components/experimental/ontology-map",
    );
    expect(appSource).toContain("@blueprintjs/core");
    expect(appSource).toContain("<FilterList");
    expect(appSource).toContain("<ObjectTable");
    expect(appSource).toContain("<TemporalOntologyMap");
    expect(appSource).not.toContain("<BaseOntologyMap");
    expect(packageSource).toContain("@blueprintjs/core");
    expect(packageSource).toContain("@gsoftware/react");
    expect(packageSource).toContain("@gsoftware/react-components");
  });

  it("does not use the bespoke GraphQL loader or handwritten chart components", () => {
    const appSource = sourceFile("src/App.tsx");

    expect(appSource).not.toContain("./ontologyData");
    expect(appSource).not.toContain("loadDashboardData");
    expect(appSource).not.toContain("function VolumeChart");
    expect(appSource).not.toContain("function PaymentBars");
    expect(appSource).not.toContain("<svg");
    expect(appSource).not.toContain("className=\"bar-list\"");
  });

  it("does not auto-fetch every page for high-volume dashboard object sets", () => {
    const appSource = sourceFile("src/App.tsx");

    expect(appSource).not.toMatch(
      /const tripVolumeRows = useObjectSet[\s\S]*?autoFetchMore: true[\s\S]*?where: tripVolumeWhereClause/,
    );
    expect(appSource).not.toMatch(
      /const pickupZoneRows = useObjectSet[\s\S]*?autoFetchMore: true[\s\S]*?where: pickupZoneWhereClause/,
    );
    expect(appSource).not.toMatch(
      /const paymentRows = useObjectSet[\s\S]*?autoFetchMore: true[\s\S]*?where: paymentWhereClause/,
    );
    expect(appSource).not.toMatch(
      /const zoneHourTimelineRows = useObjectSet[\s\S]*?autoFetchMore: true[\s\S]*?where: zoneHourTimelineWhereClause/,
    );
  });

  it("uses ontology conditional formatting through the reusable OSDK table", () => {
    const appSource = sourceFile("src/App.tsx");
    const generatedSource = sourceFile(
      "src/generatedNoCheck2/ontology/objects/PickupZoneMetric.ts",
    );
    const ontologySource = sourceFile("ontology.json");

    expect(ontologySource).toContain("\"conditionalFormatting\"");
    expect(ontologySource).toContain("\"label\": \"High\"");
    expect(ontologySource).toContain("\"label\": \"Medium\"");
    expect(ontologySource).toContain("\"label\": \"Low\"");
    expect(ontologySource).toContain("\"icon\": \"warning-sign\"");
    expect(ontologySource).toContain("\"icon\": \"time\"");
    expect(ontologySource).toContain("\"icon\": \"tick-circle\"");
    expect(generatedSource).toContain("__DefinitionMetadata");
    expect(generatedSource).toContain("conditionalFormatting");
    expect(generatedSource).toContain("icon: 'warning-sign'");
    expect(appSource).toContain("conditionalFormatting: {");
    expect(appSource).toContain("display: \"badge\"");
    expect(appSource).toContain(
      "rowConditionalFormatting={{ property: \"tripCount\" }}",
    );
  });

  it("uses a Workshop-style control room layout around OSDK widgets", () => {
    const appSource = sourceFile("src/App.tsx");
    const styleSource = sourceFile("src/index.css");
    const mapPosition = appSource.indexOf("<TaxiZoneMap");
    const tablePosition = appSource.indexOf(
      "className=\"workspace-table-primary\"",
    );

    expect(appSource).toContain("className=\"control-room-shell\"");
    expect(appSource).toContain("className=\"control-room-sidebar\"");
    expect(appSource).toContain("className=\"workspace-table-primary\"");
    expect(appSource).toContain("className=\"map-workspace-primary\"");
    expect(appSource).toContain("className=\"map-analytics-grid\"");
    expect(appSource).toContain("className=\"map-control-stack\"");
    expect(appSource).toContain("Layer visibility");
    expect(appSource).toContain("selectedZoneHourTimelineRows");
    expect(appSource).toContain("buildZoneHourTemporalProperties");
    expect(appSource).not.toContain("Output By Zone");
    expect(appSource).not.toContain("Output By Resource");
    expect(appSource).not.toContain("Output Details");
    expect(appSource).not.toContain("Input Material Details");
    expect(mapPosition).toBeGreaterThan(-1);
    expect(tablePosition).toBeGreaterThan(-1);
    expect(mapPosition).toBeLessThan(tablePosition);
    expect(styleSource).toContain(".control-room-shell");
    expect(styleSource).toContain(".control-room-sidebar");
    expect(styleSource).toContain(".workspace-table-primary");
    expect(styleSource).toContain(".map-workspace-primary");
    expect(styleSource).toContain(".map-analytics-grid");
    expect(styleSource).toContain(
      ".control-room-shell .map-workspace-primary .map-frame",
    );
    expect(styleSource).toContain(
      "height: clamp(620px, calc(100dvh - 140px), 820px);",
    );
    expect(styleSource).toMatch(
      /@media \(max-width: 1180px\)[\s\S]*?\.control-room-shell \.map-workspace-primary \.map-frame\s*{\s*height: clamp\(560px, 72dvh, 680px\);/,
    );
    expect(styleSource).toMatch(
      /@media \(max-width: 760px\)[\s\S]*?\.control-room-shell \.map-workspace-primary \.map-frame\s*{\s*height: 560px;/,
    );
  });

  it("keeps time-series filtering inside the ontology map timeline", () => {
    const appSource = sourceFile("src/App.tsx");
    const styleSource = sourceFile("src/index.css");
    const draftSource = sourceFile("scripts/nyctaxiOntologyDraft.mjs");
    const ontologySource = sourceFile("ontology.json");
    const taxiZoneSource = sourceFile(
      "src/generatedNoCheck2/ontology/objects/TaxiZone.ts",
    );
    const mapComponentSource = sourceFile(
      "../react-components/src/ontology-map/BaseOntologyMap.tsx",
    );
    const mapComponentStyleSource = sourceFile(
      "../react-components/src/ontology-map/BaseOntologyMap.module.css",
    );

    expect(appSource).not.toContain("filterComponent: \"TIMELINE\"");
    expect(appSource).not.toContain("label: \"Bucket Start\"");
    expect(appSource).toContain("buildTripVolumeTimeWhereClause");
    expect(appSource).toContain("selectEffectiveTimelineBucketStart");
    expect(appSource).toContain("buildZoneHourSelectedTimeWhereClause");
    expect(appSource).toContain("currentMapBucketStart");
    expect(appSource).toContain("currentZoneHourRows");
    expect(appSource).toContain("temporalProperties");
    expect(appSource).toContain("objectSources");
    expect(appSource).toContain("eventSources");
    expect(appSource).not.toContain("taxiZoneObjectFromObject");
    expect(appSource).not.toContain("buildDemandShockEventObjects");
    expect(appSource).not.toContain("fillColor");
    expect(appSource).not.toContain("function TimeRangeControl");
    expect(appSource).not.toContain("className=\"time-filter-panel\"");
    expect(appSource).toContain("IconSize.STANDARD");
    expect(appSource).toContain("buildTaxiZoneTimeSeries");
    expect(appSource).toContain("selectTripVolumeTimelineRows");
    expect(appSource).toContain("preferredTripVolumeTimelineGrain");
    expect(appSource).toContain("selectLatestContiguousTimelineRows");
    expect(appSource).toContain("buildAggregateTripVolumeTimeSeries");
    expect(appSource).not.toContain("buildTimelineLocationIds");
    expect(appSource).not.toContain("buildZoneHourTimelineWhereClause");
    expect(appSource).not.toContain("zoneHourTimelineRows");
    expect(appSource).not.toContain("zoneHourTimelineTimeWhereClause");
    expect(appSource).toContain("selectedZoneHourTimelineRows");
    expect(appSource).toContain("selectedZoneHourTimelineWhereClause");
    expect(appSource).toContain("buildZoneHourTemporalProperties");
    expect(appSource).not.toContain("buildZoneHourStateTimeSeries");
    expect(appSource).toMatch(
      /function buildTaxiZoneTimeSeries[\s\S]*?return buildAggregateTripVolumeTimeSeries/,
    );
    expect(appSource).toContain("mapTimeState");
    expect(appSource).toContain("timeSeries={taxiZoneTimeSeries}");
    expect(appSource).toContain("onTimeStateChange={onMapTimeStateChanged}");
    expect(appSource).toContain("theme: \"dark\"");
    expect(appSource).toContain("Classes.DARK");
    expect(mapComponentSource).toContain("Time filter");
    expect(mapComponentSource).toContain("Classes.DARK");
    expect(mapComponentSource).toContain("All available buckets");
    expect(mapComponentSource).toContain("Time range");
    expect(mapComponentSource).toContain("View Latest");
    expect(mapComponentSource).toContain("Popover");
    expect(mapComponentSource).toContain("MenuItem");
    expect(mapComponentSource).toContain("RangeSlider");
    expect(mapComponentSource).toContain("Slider");
    expect(mapComponentSource).toContain("Zoom to fit timeline");
    expect(mapComponentSource).toContain("Collapse timeline");
    expect(mapComponentSource).toContain("Drawing method");
    expect(mapComponentSource).toContain("Deleted {deletedCount} items");
    expect(mapComponentSource).toContain(
      "\"aria-label\": \"Time filter start\"",
    );
    expect(mapComponentSource).toContain("\"aria-label\": \"Time filter end\"");
    expect(mapComponentSource).toContain(
      "data-testid=\"ontology-map-canvas\"",
    );
    expect(mapComponentSource).toContain(
      "data-testid=\"ontology-map-timeline\"",
    );
    expect(mapComponentSource).toContain("data-map-overlay=\"bottom\"");
    expect(mapComponentSource).toContain(
      "data-testid=\"ontology-map-timeline-axis\"",
    );
    expect(mapComponentSource).toContain("Selected timeline cursor date");
    expect(mapComponentSource).toContain("data-timeline-series-id");
    expect(mapComponentSource).toContain("timelineSeriesGroups");
    expect(mapComponentSource).toContain("timelineAxisTicks");
    expect(mapComponentSource).toContain("shouldRenderToolbarOptions");
    expect(mapComponentSource).toContain("styles.toolbarOptionsOpen");
    expect(draftSource).toContain("supportsTimeSeries: true");
    expect(draftSource).toContain("apiName: \"tripCountSeries\"");
    expect(draftSource).toContain("apiName: \"totalRevenueSeries\"");
    expect(draftSource).toContain("dataType: \"TIME_SERIES\"");
    expect(draftSource).toContain("sourceObjectTypeApiName: \"ZoneHourState\"");
    expect(draftSource).toContain("timePropertyApiName: \"bucketStart\"");
    expect(draftSource).toContain(
      "foreignKeyPropertyApiName: \"pickupLocationId\"",
    );
    expect(ontologySource).toContain("\"tripCountSeries\"");
    expect(ontologySource).toContain("\"totalRevenueSeries\"");
    expect(ontologySource).toContain("\"type\": \"timeseries\"");
    expect(taxiZoneSource).toContain("'tripCountSeries'");
    expect(taxiZoneSource).toContain("'totalRevenueSeries'");
    expect(taxiZoneSource).toContain("$PropType['numericTimeseries']");
    expect(appSource).not.toContain("function MapDemoHarness");
    expect(appSource).not.toContain("mapDemo");
    expect(appSource).not.toContain("demoMapFeatures");
    expect(mapComponentSource).toContain("Series");
    expect(mapComponentSource).toContain("Events");
    expect(mapComponentStyleSource).toMatch(
      /\.timelineOpen\s*{[\s\S]*grid-template-rows: minmax\(0, 1fr\);/,
    );
    expect(mapComponentStyleSource).toMatch(
      /\.timeline\s*{[\s\S]*bottom: 0;[\s\S]*position: absolute;/,
    );
    expect(mapComponentStyleSource).toContain(
      "grid-template-rows: 44px 34px minmax(0, 1fr);",
    );
    expect(mapComponentStyleSource).toContain(
      "grid-template-rows: 34px minmax(0, 1fr);",
    );
    expect(mapComponentStyleSource).toContain(".timelineAxis");
    expect(mapComponentStyleSource).toContain(".timelineCursorLabel");
    expect(mapComponentStyleSource).toContain(".timelinePlotOverlay");
    expect(mapComponentSource).toContain("ProgressBar");
    expect(mapComponentSource).toContain("<Collapse");
    expect(mapComponentSource).not.toContain("histogramBarTrack");
    expect(mapComponentSource).not.toContain("histogramRowSelected");
    expect(mapComponentStyleSource).not.toMatch(
      /\.histogram[^{]*{[^}]*border-radius:/,
    );
    expect(mapComponentStyleSource).toContain("min-height: 0;");
    expect(mapComponentStyleSource).toContain(
      ".toolbarOptionsOpen .leftPanel",
    );
    expect(mapComponentStyleSource).toContain(
      ".dark :global(.bp6-input)",
    );
    expect(mapComponentStyleSource).toContain("color-scheme: dark;");
    expect(styleSource).not.toContain(".time-filter-panel");
    expect(styleSource).not.toContain(".time-range-track");
    expect(styleSource).not.toContain(".time-filter-button");
  });

  it("models demand shocks as sourced map timeline events", () => {
    const appSource = sourceFile("src/App.tsx");
    const draftSource = sourceFile("scripts/nyctaxiOntologyDraft.mjs");
    const generatedEventSource = sourceFile(
      "src/generatedNoCheck2/ontology/objects/DemandShockEvent.ts",
    );
    const deploySource = sourceFile("scripts/deploy-ontology-draft.mjs");
    const mapComponentSource = sourceFile(
      "../react-components/src/ontology-map/BaseOntologyMap.tsx",
    );
    const ontology = JSON.parse(sourceFile("ontology.json"));
    const demandShockProperties =
      ontology.objectTypes.DemandShockEvent.objectType.properties;

    expect(draftSource).toContain("apiName: \"eventTime\"");
    expect(draftSource).toContain(
      "occurrenceTimePropertyApiName: \"eventTime\"",
    );
    expect(draftSource).toContain("columnName: \"bucket_start\"");
    expect(draftSource).toContain("apiName: \"centroidLongitude\"");
    expect(draftSource).toContain("apiName: \"centroidLatitude\"");
    expect(demandShockProperties).toHaveProperty("eventTime");
    expect(demandShockProperties).not.toHaveProperty("occurredAt");
    expect(demandShockProperties.eventTime.nullable).toBe(false);
    expect(demandShockProperties.eventTime._spg.modifiers).toEqual(
      expect.arrayContaining(["MANDATORY", "SINGLETON"]),
    );
    expect(
      demandShockProperties.eventTime._spg.naturalLanguageAnnotation,
    ).toContain("mrt__zone_hour_state.bucket_start");
    expect(generatedEventSource).toContain("'eventTime'");
    expect(generatedEventSource).not.toContain("'occurredAt'");
    expect(generatedEventSource).toContain(
      "eventTime: $PropertyDef<'timestamp', 'non-nullable', 'single'>;",
    );
    expect(generatedEventSource).toContain("'centroidLongitude'");
    expect(generatedEventSource).toContain("'centroidLatitude'");
    expect(appSource).toContain("objectTypeApiName: \"DemandShockEvent\"");
    expect(appSource).toContain("demandShockEventLayer");
    expect(appSource).toContain("kind: \"timeline\"");
    expect(appSource).toContain("startProperty: \"eventTime\"");
    expect(appSource).toContain("demandShockEventRows");
    expect(appSource).not.toContain("osdkClient(DemandShockEvent)");
    expect(appSource).not.toContain("buildDemandShockEventObjects");
    expect(deploySource).toContain("sanitizeDraftForGraphql");
    expect(mapComponentSource).toContain("timelineEventGroups");
    expect(mapComponentSource).toContain("data-timeline-event-id");
  });

  it("opts the sandbox into OSDK dark theme tokens", () => {
    const appSource = sourceFile("src/App.tsx");
    const styleSource = sourceFile("src/index.css");

    expect(appSource).toContain("data-osdk-theme=\"dark\"");
    expect(styleSource).toContain("background: #121417");
    expect(styleSource).toContain("--osdk-filter-list-bg");
    expect(styleSource).toContain("--osdk-table-row-bg-default");
  });

  it("defines the final-layer ontology objects and decision actions required by the Workshop map", () => {
    const draftPath = resolve(packageRoot, "scripts/nyctaxiOntologyDraft.mjs");
    const purgePath = resolve(
      packageRoot,
      "scripts/purge-nyctaxi-ontology.mjs",
    );

    expect(existsSync(draftPath)).toBe(true);
    expect(existsSync(purgePath)).toBe(true);

    const draftSource = sourceFile("scripts/nyctaxiOntologyDraft.mjs");
    const packageSource = sourceFile("package.json");
    const purgeSource = sourceFile("scripts/purge-nyctaxi-ontology.mjs");

    expect(draftSource).toContain("apiName: \"ZoneHourState\"");
    expect(draftSource).toContain("typeKind: \"ENTITY\"");
    expect(draftSource).toContain(
      "Final-layer hourly operating state for map-driven taxi supply decisions.",
    );
    expect(draftSource).toContain("tableName: \"mrt__zone_hour_state\"");
    expect(draftSource).toContain("apiName: \"DemandShockEvent\"");
    expect(draftSource).toContain("typeKind: \"EVENT\"");
    expect(draftSource).toContain("apiName: \"HighDemandZone\"");
    expect(draftSource).toContain("typeKind: \"CONCEPT\"");
    expect(draftSource).toContain("apiName: \"setZonePriority\"");
    expect(draftSource).toContain("apiName: \"createZoneInvestigation\"");
    expect(packageSource).toContain("deploy:ontology");
    expect(packageSource).toContain("purge:ontology");
    expect(packageSource).toContain("reset:ontology");
    expect(purgeSource).toContain("buildNycTaxiOntologyDraft");
    expect(purgeSource).toContain("LEGACY_TYPE_API_NAMES");
    expect(purgeSource).toContain("deleteOntologyRelation");
    expect(purgeSource).toContain("deleteRelationPredicate");
  });

  it("uses ontology geometry and bidirectional selected pickup-zone filters", () => {
    const appSource = sourceFile("src/App.tsx");

    expect(appSource).not.toContain("fetch(\"/data/taxi-zones.geojson\")");
    expect(appSource).toContain("\"geometryGeojson\"");
    expect(appSource).toContain("buildSelectedPickupZoneWhereClause");
    expect(appSource).toContain("replaceSelectedPickupZone");
    expect(appSource).toContain("clearSelectedPickupZone");
    expect(appSource).toContain("selected-map-filter");
    expect(appSource).toContain("Map-selected pickup zone");
    expect(appSource).toContain("pickupZoneNamesByLocationId");
    expect(appSource).toContain("selectedPickupZoneLabel");
    expect(appSource).toContain("selectedTaxiZone?.zoneName");
    expect(appSource).toContain(
      "onSelectLocationId={replaceSelectedPickupZone}",
    );
    expect(appSource).toContain("key: \"pickupZoneName\"");
    expect(appSource).toContain("label: \"Pickup Zone\"");
  });

  it("keeps the taxi map basemap crisp instead of dimmed", () => {
    const appSource = sourceFile("src/App.tsx");

    expect(appSource).toContain("\"raster-brightness-max\": 1");
    expect(appSource).toContain("\"raster-brightness-min\": 0");
    expect(appSource).toContain("\"raster-opacity\": 1");
    expect(appSource).toContain("dark_all/{z}/{x}/{y}@2x.png");
    expect(appSource).not.toContain("dark_all/{z}/{x}/{y}.png");
    expect(appSource).not.toContain("\"raster-brightness-max\": 0.72");
    expect(appSource).not.toContain("\"raster-opacity\": 0.9");
  });

  it("uses ontology business labels and action affordances", () => {
    const appSource = sourceFile("src/App.tsx");
    const ontologySource = sourceFile("ontology.json");
    const paymentMetricSource = sourceFile(
      "src/generatedNoCheck2/ontology/objects/PaymentMetric.ts",
    );
    const pickupMetricSource = sourceFile(
      "src/generatedNoCheck2/ontology/objects/PickupZoneMetric.ts",
    );

    expect(appSource).toContain("paymentTypeLabel");
    expect(appSource).toContain("serviceTypeLabel");
    expect(appSource).toContain("demandTier");
    expect(appSource).not.toContain("function demandTier(");
    expect(appSource).not.toContain("formatBusinessName");
    expect(appSource).not.toContain("formatServiceName");
    expect(appSource).not.toContain("paymentTypeLabels");
    expect(appSource).not.toContain("serviceTypeLabels");
    expect(appSource).toContain("Taxi Zones");
    expect(appSource).toContain("Trip Volume");
    expect(appSource).toContain("Pickup Revenue");
    expect(appSource).toContain("ZoneActionPanel");
    expect(appSource).toContain("ZoneHourState");
    expect(appSource).toContain("recommendedAction");
    expect(appSource).toContain("Set Zone Priority");
    expect(appSource).toContain("Create Zone Investigation");
    expect(appSource).toContain("useOsdkAction($Actions.setZonePriority)");
    expect(appSource).toContain("$Actions.createZoneInvestigation");
    expect(appSource).not.toContain("TaxiZone objects");
    expect(appSource).not.toContain("TripVolumeBucket trips");
    expect(appSource).not.toContain("PickupZoneMetric revenue");
    expect(appSource).not.toContain("topPaymentType?.paymentType ?? \"None\"");
    expect(ontologySource).toContain("\"paymentTypeLabel\"");
    expect(ontologySource).toContain("\"serviceTypeLabel\"");
    expect(ontologySource).toContain("\"demandTier\"");
    expect(ontologySource).toContain("\"titleProperty\": \"paymentTypeLabel\"");
    expect(paymentMetricSource).toContain("readonly paymentTypeLabel");
    expect(paymentMetricSource).toContain("readonly serviceTypeLabel");
    expect(pickupMetricSource).toContain("readonly demandTier");
  });

  it("keeps selected-zone ranking on a comparison object set", () => {
    const appSource = sourceFile("src/App.tsx");

    expect(appSource).toContain("calculateSelectedZoneComparison");
    expect(appSource).toContain("pickupZoneComparisonRows");
    expect(appSource).toContain("aggregatedComparisonPickupRows");
  });
});
