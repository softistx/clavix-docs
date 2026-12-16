import { expect, test } from "bun:test";
import { LANGUAGES } from "./languages";
import {
  matchPath,
  PAGES,
  pageById,
  pageHref,
  readyPages,
  switchHref,
} from "./pages";
import { TITLES } from "./titles";

test("every page id and slug is unique", () => {
  expect(new Set(PAGES.map((p) => p.id)).size).toBe(PAGES.length);
  expect(new Set(PAGES.map((p) => p.slug)).size).toBe(PAGES.length);
});

test("slugs are lower-case English path segments", () => {
  for (const page of PAGES) expect(page.slug).toMatch(/^[a-z0-9/-]*$/);
});

test("every page is titled in every language", () => {
  for (const language of LANGUAGES) {
    for (const page of PAGES) {
      expect(TITLES[language][page.id]).toBeTruthy();
    }
  }
});

test("a ready page's URL maps back to the page", () => {
  for (const language of LANGUAGES) {
    for (const page of readyPages()) {
      expect(matchPath(pageHref(page, language))).toEqual({ language, page });
    }
  }
});

test("an unwritten page has no URL", () => {
  expect(matchPath("/en/concepts")).toBeUndefined();
});

test("the language switch keeps the page", () => {
  expect(switchHref("/en/quickstart", "fr")).toBe("/fr/quickstart");
  expect(switchHref("/en", "fr")).toBe("/fr");
  expect(switchHref("/en/nope", "fr")).toBe(
    pageHref(pageById("overview") as never, "fr"),
  );
});
