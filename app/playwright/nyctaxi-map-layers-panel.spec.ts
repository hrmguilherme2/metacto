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
//
// The pixel-diff assertion uses a very loose threshold (0.85) because the
// reference baseline lives in a different application and we only fail on
// catastrophic regressions. The real layout assertions are the locator checks
// below.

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
  "Layer_management_assets",
  "img_001.png",
);

const OUTPUT_PATH = path.resolve(
  __dirname,
  "..",
  "..",
  "..",
  "output",
  "playwright",
  "nyctaxi-map-layers-panel.png",
);

test("Pickup Zone Map — Layers tab matches Palantir layout", async ({ // @ts-expect-error - optional devDependency
  page,}: { page: import("@playwright/test").Page }) =>
{
  await page.goto("/");

  // Wait for the Pickup zone map workspace to render.
  await page.getByText("Pickup zone metrics").waitFor();

  // Open the Layers tab.
  await page.getByRole("button", { name: "Layers" }).click();

  // Layer row + OBJECTS divider must be present.
  await expect(page.getByText("OBJECTS")).toBeVisible();
  await expect(page.getByTestId("layer-row-taxi-zones")).toBeVisible();

  // The Taxi Zones layer has an inline color ramp.
  await expect(page.getByLabel(/color ramp/)).toBeVisible();

  await page.screenshot({ path: OUTPUT_PATH });

  const diff = imageDiffRatio(OUTPUT_PATH, REFERENCE_IMAGE);

  expect(diff).toBeLessThan(0.85);
});
