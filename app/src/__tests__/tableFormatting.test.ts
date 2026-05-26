import { describe, expect, it } from "vitest";

import {
  calculateSelectedZoneComparison,
  formatTableValue,
  selectEffectiveTimelineBucketStart,
  selectTripVolumeTimelineRows,
} from "../App.js";

describe("NYC taxi table formatting", () => {
  it("formats decimal money with grouping and cents", () => {
    expect(formatTableValue(2848687832.156, "currency")).toBe(
      "$2,848,687,832.16",
    );
  });

  it("formats timestamps with short month, date, year, and time", () => {
    expect(formatTableValue("2024-03-15T19:06:00.000Z", "timestamp")).toBe(
      "Mar 15, 2024, 7:06 PM",
    );
  });

  it("formats ratios as percentages and nulls as no value", () => {
    expect(formatTableValue(0.0822, "percent")).toBe("8.22%");
    expect(formatTableValue(null, "currency")).toBe("No value");
  });

  it("compares a selected zone against the full context instead of the one-row selection", () => {
    const comparison = calculateSelectedZoneComparison(
      [
        {
          avgFareAmount: 20,
          avgTotalAmount: 26,
          demandTier: "High",
          pickupBorough: "Manhattan",
          pickupLocationId: 1,
          pickupServiceZone: "Yellow Zone",
          pickupZoneName: "Top Zone",
          totalRevenue: 400,
          tripCount: 100,
        },
        {
          avgFareAmount: 18,
          avgTotalAmount: 24,
          demandTier: "Medium",
          pickupBorough: "Queens",
          pickupLocationId: 2,
          pickupServiceZone: "Boro Zone",
          pickupZoneName: "Selected Zone",
          totalRevenue: 200,
          tripCount: 80,
        },
      ],
      2,
      "totalRevenue",
    );

    expect(comparison).toEqual({
      metricValue: 200,
      rank: 2,
      shareOfPeak: 0.5,
    });
  });

  it("selects the latest timeline bucket at or before the cursor", () => {
    const bucketStart = selectEffectiveTimelineBucketStart(
      [
        { bucketStart: "2024-03-15T12:00:00.000Z" },
        { bucketStart: "2024-03-15T10:00:00.000Z" },
        { bucketStart: "2024-03-15T11:00:00.000Z" },
      ],
      "2024-03-15T11:35:00.000Z",
    );

    expect(bucketStart).toBe("2024-03-15T11:00:00.000Z");
  });

  it("ignores a partial trailing day for hourly map timeline rows", () => {
    const completePreviousDayRows = Array.from({ length: 24 }, (_, hour) => ({
      bucketStart: `2026-04-30T${String(hour).padStart(2, "0")}:00:00.000Z`,
      grain: "hour",
      totalRevenue: 9000,
      tripCount: 450,
    }));
    const sparseLatestDayRows = [
      {
        bucketStart: "2026-05-01T00:00:00.000Z",
        grain: "hour",
        totalRevenue: 43.3,
        tripCount: 2,
      },
      {
        bucketStart: "2026-05-01T01:00:00.000Z",
        grain: "hour",
        totalRevenue: 0,
        tripCount: 0,
      },
    ];

    const rows = selectTripVolumeTimelineRows([
      ...completePreviousDayRows,
      ...sparseLatestDayRows,
    ] as never);

    expect(rows.map((row) => row.bucketStart)).not.toContain(
      "2026-05-01T00:00:00.000Z",
    );
    expect(rows.at(-1)?.bucketStart).toBe("2026-04-30T23:00:00.000Z");
  });
});
