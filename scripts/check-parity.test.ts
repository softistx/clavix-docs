import { expect, test } from "bun:test";
import { headingLevels, parityProblems } from "./check-parity";

test("headings skip code fences", () => {
  expect(headingLevels("## A\n```\n## not\n```\n### B")).toEqual(["##", "###"]);
});

test("the shipped content has parity", () => {
  expect(parityProblems()).toEqual([]);
});
