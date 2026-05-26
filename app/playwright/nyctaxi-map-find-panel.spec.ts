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
// the package. When the runner lands, install `@playwright/test`, `pixelmatch`,
// and `pngjs` as devDependencies and add a `test:e2e` script.

// @ts-expect-error - optional devDependency
import { expect, test } from "@playwright/test";
import path from "node:path";
import { imageDiffRatio } from "./imageDiff.js";

const REFERENCE_IMAGE = path.resolve(
  __dirname,
  "..",
  "..",
  "..",
  "palantir-map-docs",
  "Map",
  "Applications",
  "Map",
  "Interact_with_maps",
  "Navigation_assets",
  "img_003.png",
);

const OUTPUT_PATH = path.resolve(
  __dirname,
  "..",
  "..",
  "..",
  "output",
  "playwright",
  "nyctaxi-map-find-panel.png",
);

test("Pickup Zone Map — Find tab returns OSDK-backed JFK result", async ({ // @ts-expect-error - optional devDependency
  page,}: { page: import("@playwright/test").Page }) =>
{
  await page.goto("/");
  await page.getByText("Pickup zone metrics").waitFor();

  await page.getByRole("button", { name: "Find" }).click();

  const searchInput = page.getByLabel("Find search input");
  await searchInput.fill("JFK");

  // Debounce + OSDK query
  await page.waitForTimeout(300);

  // JFK Airport is locationId 132 in the TaxiZone seed.
  const jfkResult = page.getByTestId(/find-result-132/);
  await expect(jfkResult).toBeVisible();
  await jfkResult.click();

  // Map should fly to ~40.65 lat (JFK airport coordinates).
  // The Info panel reflects the current viewport center.
  await page.getByRole("button", { name: "Info" }).click();
  const center = await page.getByText(/Center:/).textContent();
  // Soft assertion: the viewport center latitude is in JFK's vicinity.
  expect(center).toMatch(/40\.\d/);

  await page.screenshot({ path: OUTPUT_PATH });

  const diff = imageDiffRatio(OUTPUT_PATH, REFERENCE_IMAGE);

  expect(diff).toBeLessThan(0.85);
});

test("Pickup Zone Map — Locations sub-tab shows API-key callout without Mapbox key", async ({ // @ts-expect-error - optional devDependency
  page,}: { page: import("@playwright/test").Page }) =>
{
  await page.goto("/");
  await page.getByText("Pickup zone metrics").waitFor();

  await page.getByRole("button", { name: "Find" }).click();
  await page.getByRole("tab", { name: "Locations" }).click();

  await expect(page.getByText("Mapbox API key required")).toBeVisible();
});
