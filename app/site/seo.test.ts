import { expect, test } from "bun:test";
import { pageById } from "./pages";
import { DEFAULT_SITE_URL, robotsTxt, sitemapXml, siteUrl } from "./seo";

test("SITE_URL is read, normalised to its origin", () => {
  expect(siteUrl({ SITE_URL: "https://docs.example.com/x/" })).toBe(
    "https://docs.example.com",
  );
});

test("an empty, invalid or non-http SITE_URL is the default", () => {
  expect(siteUrl({})).toBe(DEFAULT_SITE_URL);
  expect(siteUrl({ SITE_URL: "nope" })).toBe(DEFAULT_SITE_URL);
  expect(siteUrl({ SITE_URL: "ftp://x.test" })).toBe(DEFAULT_SITE_URL);
});

test("the sitemap lists ready pages only, with x-default", () => {
  const xml = sitemapXml("https://d.test");
  expect(xml).toContain("<loc>https://d.test/en/quickstart</loc>");
  expect(xml).toContain('hreflang="x-default" href="https://d.test/en"');
  expect(xml).not.toContain("concepts");
  expect(pageById("quickstart")?.ready).toBe(true);
});

test("robots links the sitemap", () => {
  expect(robotsTxt("https://d.test")).toContain(
    "Sitemap: https://d.test/sitemap.xml",
  );
});

test("production refuses to start without SITE_URL", () => {
  expect(() => siteUrl({ NODE_ENV: "production" })).toThrow("SITE_URL");
  expect(siteUrl({ NODE_ENV: "production", SITE_URL: "https://a.test" })).toBe(
    "https://a.test",
  );
});

test("production refuses an unparsable or non-http(s) SITE_URL", () => {
  for (const SITE_URL of ["nope", "ftp://x.test", "docs.example.com"]) {
    expect(() => siteUrl({ NODE_ENV: "production", SITE_URL })).toThrow(
      "http(s)",
    );
  }
});
