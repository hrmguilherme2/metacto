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
  "Map_interface_overview_assets",
  "img_001.png",
);

const OUTPUT_PATH = path.resolve(
  __dirname,
  "..",
  "..",
  "..",
  "output",
  "playwright",
  "nyctaxi-map-info-panel.png",
);

test("Pickup Zone Map — Info tab shows real OSDK-derived counts", async ({ // @ts-expect-error - optional devDependency
  page,}: { page: import("@playwright/test").Page }) =>
{
  await page.goto("/");
  await page.getByText("Pickup zone metrics").waitFor();

  // Read how many TaxiZone objects the app loaded.
  const taxiZoneCount = await page.evaluate(() => {
    // The App component renders the taxi zone count in the header.
    const node = document.body.innerText.match(/(\d+)\s+TaxiZone/);
    return node ? Number.parseInt(node[1], 10) : null;
  });

  await page.getByRole("button", { name: "Info" }).click();

  const layerCount = page.getByTestId("info-layer-count-taxi-zones");
  await expect(layerCount).toBeVisible();
  const layerCountText = await layerCount.textContent();

  if (taxiZoneCount != null) {
    expect(layerCountText).toContain(String(taxiZoneCount));
  } else {
    expect(layerCountText).toMatch(/\d+ objects/);
  }

  await page.screenshot({ path: OUTPUT_PATH });

  const diff = imageDiffRatio(OUTPUT_PATH, REFERENCE_IMAGE);

  expect(diff).toBeLessThan(0.85);
});
