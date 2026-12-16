import { expect, test } from "bun:test";
import { brokenLinks } from "./check-links";

test("a link to a ready page resolves", () => {
  expect(brokenLinks("[go](/en/quickstart#x)")).toEqual([]);
});

test("a link to an unwritten or unknown page is reported", () => {
  expect(brokenLinks("[a](/en/concepts) [b](/en/nope)")).toEqual([
    "/en/concepts",
    "/en/nope",
  ]);
});
