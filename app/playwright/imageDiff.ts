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

// NOTE: requires devDependencies `pixelmatch` and `pngjs` to be installed
// when the Playwright runner is wired into this package.
import fs from "node:fs";
// @ts-expect-error - optional devDependency
import pixelmatch from "pixelmatch";
// @ts-expect-error - optional devDependency
import { PNG } from "pngjs";

export function imageDiffRatio(
  actualPath: string,
  referencePath: string,
): number {
  const actual = PNG.sync.read(fs.readFileSync(actualPath));
  const reference = PNG.sync.read(fs.readFileSync(referencePath));

  // For layout-parity checks at a coarse threshold we tolerate dimension
  // mismatch by returning 1.0 (i.e. fully different). The real layout
  // assertions are the locator checks before screenshotting; the pixel diff
  // ratio is only a backstop against catastrophic regressions.
  if (actual.width !== reference.width || actual.height !== reference.height) {
    return 1.0;
  }

  const diff = new PNG({ width: actual.width, height: actual.height });
  const mismatch = pixelmatch(
    actual.data,
    reference.data,
    diff.data,
    actual.width,
    actual.height,
    { threshold: 0.1 },
  );

  return mismatch / (actual.width * actual.height);
}
