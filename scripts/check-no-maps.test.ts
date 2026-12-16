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

test("finds built JS and CSS that point at a source map", () => {
  const dir = mkdtempSync(join(tmpdir(), "maps-"));
  writeFileSync(join(dir, "a.js"), "x\n//# sourceMappingURL=a.js.map");
  writeFileSync(join(dir, "b.css"), "/*# sourceMappingURL=b.css.map */");
  writeFileSync(join(dir, "c.js"), "clean");
  expect(sourceMaps(dir).sort()).toEqual([
    join(dir, "a.js"),
    join(dir, "b.css"),
  ]);
});
