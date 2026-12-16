import { expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sourceMaps } from "./check-no-maps";

test("finds a map in a nested folder, and only maps", () => {
  const dir = mkdtempSync(join(tmpdir(), "maps-"));
  mkdirSync(join(dir, "a"));
  writeFileSync(join(dir, "a", "x.js.map"), "{}");
  writeFileSync(join(dir, "a", "x.js"), "");
  expect(sourceMaps(dir)).toEqual([join(dir, "a", "x.js.map")]);
});
