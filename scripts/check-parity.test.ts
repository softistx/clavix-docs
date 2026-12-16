import { expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { PageDef } from "../app/site/pages";
import { headingLevels, parityProblems } from "./check-parity";

test("headings skip code fences", () => {
  expect(headingLevels("## A\n```\n## not\n```\n### B")).toEqual(["##", "###"]);
});

test("the shipped content has parity", () => {
  expect(parityProblems()).toEqual([]);
});

function fixture(fr: string, untranslated?: PageDef["untranslated"]) {
  const root = mkdtempSync(join(tmpdir(), "parity-"));
  for (const l of ["en", "fr"])
    mkdirSync(join(root, "content", l), { recursive: true });
  writeFileSync(join(root, "content", "en", "p.mdx"), "## A\n");
  writeFileSync(join(root, "content", "fr", "p.mdx"), fr);
  const page: PageDef = {
    id: "p",
    slug: "p",
    group: "start",
    ready: true,
    untranslated,
  };
  return parityProblems(root, [page]);
}

test("a flagged page without the stub marker is reported", () => {
  const problems = fixture("## A\n", ["fr"]);
  expect(problems).toHaveLength(1);
  expect(problems[0]).toContain("p (fr)");
  expect(problems[0]).toContain("no « Traduction à venir » marker");
});

test("a stub marker on an unflagged page is reported", () => {
  const problems = fixture("## A\n\nTraduction à venir.\n");
  expect(problems).toHaveLength(1);
  expect(problems[0]).toContain("does not flag it untranslated");
});

test("flag and marker together are fine", () => {
  expect(fixture("## A\n\nTraduction à venir.\n", ["fr"])).toEqual([]);
});
