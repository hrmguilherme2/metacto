/*
 * Copyright 2026 Palantir Technologies, Inc. All rights reserved.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// NOTE: this spec is written ahead of the Playwright runner being wired into
// the package. When the runner lands, install `@playwright/test` as a
// devDependency and add a `test:e2e` script.
//
// The plan's original histogram-row selector (`data-testid='ontology-map-
// histogram-row'`) does not exist in BaseOntologyMap — histogram values are
// rendered as Blueprint MenuItems. We instead use the Find panel pattern
// already proven by the find-panel spec to select a zone deterministically
// (JFK Airport = locationId 132 in the TaxiZone seed).

// @ts-expect-error - optional devDependency
import { expect, test } from "@playwright/test";
// @ts-expect-error - optional devDependency
import type { Page } from "@playwright/test";

test.describe("NYC Taxi — timeline time series", () => {
  test("Selection panel Series tab lists per-zone series; add to timeline works", async ({ page }: { page: Page }) => {
    await page.goto("/");
    await page.getByTestId("ontology-map-timeline").waitFor();

    // Select a zone via the Find panel (JFK = locationId 132).
    await page.getByRole("button", { name: "Find" }).click();
    await page.getByLabel("Find search input").fill("JFK");
    await page.waitForTimeout(300);
    await page.getByTestId("find-result-132").click();

    // Open the Selection panel's Series tab.
    await page.getByRole("tab", { name: "Series" }).click();
    await expect(page.getByText("Trip count")).toBeVisible();
    await expect(page.getByText("Total revenue")).toBeVisible();

    // Add "Trip count" to the timeline via the row's actions menu.
    await page.getByLabel("Series actions for Trip count").click();
    await page.getByText("Add to timeline").click();

    // The current-zone-hour series for the selected zone is now on the
    // timeline. (`selected-zone-hour-*` is already on the timeline by virtue
    // of showInTimeline: true; the user-opted-in series uses the
    // `current-zone-hour-trip-count` id prefix.)
    await expect(
      page.locator("[data-timeline-series-id^='current-zone-hour-trip-count']"),
    ).toHaveCount(1);
  });

  test("Timeline-header Series button surfaces aggregate-scope series", async ({ page }: { page: Page }) => {
    await page.goto("/");
    await page.getByLabel("Add series to the timeline").click();
    // NYC Taxi declares per-object only — the picker should show 'No series
    // available' since no aggregate series exist for this app.
    await expect(page.getByText("No series available")).toBeVisible();
  });
});
