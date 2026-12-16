import type { MetaDescriptor } from "react-router";
import { DEFAULT_LANGUAGE, LANGUAGES, type Language } from "./languages";
import {
  HOME_ID,
  isTranslated,
  type PageDef,
  pageHref,
  readyPages,
} from "./pages";
import { pageTitle, SITE_NAME } from "./titles";

/** The site's address when `SITE_URL` is not set. */
export const DEFAULT_SITE_URL = "https://docs.clavixid.com";

/** The default share image (1200x630), a static asset of `public/`. */
export const OG_IMAGE_PATH = "/og-default.png";
export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;

const OG_LOCALE: Record<Language, string> = { fr: "fr_FR", en: "en_US" };

/**
 * The site's origin from `SITE_URL`: no trailing slash, no path. An empty or
 * invalid value is the default outside production, so a page never carries a broken canonical;
 * in production both throw.
 */
export function siteUrl(
  env: Record<string, string | undefined> = process.env,
): string {
  const production = env.NODE_ENV === "production";
  const raw = env.SITE_URL?.trim();
  // A production server must say its own address: no silent canonical, and
  // no value that is not an http(s) URL.
  if (!raw) {
    if (production) throw new Error("SITE_URL is required in production");
    return DEFAULT_SITE_URL;
  }
  try {
    const url = new URL(raw);
    if (url.protocol === "https:" || url.protocol === "http:")
      return url.origin;
  } catch {
    // Not a URL: handled below.
  }
  if (production) {
    throw new Error("SITE_URL must be an http(s) URL in production");
  }
  return DEFAULT_SITE_URL;
}

/** The absolute URL of a page in a language. */
export function pageUrl(origin: string, page: PageDef, language: Language) {
  return `${origin}${pageHref(page, language)}`;
}

/** The `hreflang` alternates of a page: each language, then `x-default` (English). */
export function alternates(origin: string, page: PageDef) {
  return [
    ...LANGUAGES.filter((language) => isTranslated(page, language)).map(
      (language) => ({
        hreflang: language as string,
        href: pageUrl(origin, page, language),
      }),
    ),
    { hreflang: "x-default", href: pageUrl(origin, page, DEFAULT_LANGUAGE) },
  ];
}

/** Home, then the page itself. */
export function breadcrumbJsonLd(
  origin: string,
  page: PageDef,
  language: Language,
) {
  const home = readyPages().find((p) => p.id === HOME_ID) as PageDef;
  const trail = page.id === HOME_ID ? [home] : [home, page];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.id === HOME_ID ? SITE_NAME : pageTitle(item.id, language),
      item: pageUrl(origin, item, language),
    })),
  };
}

/** The head of an indexable page beyond title and description. */
export function seoMeta({
  origin,
  page,
  language,
  title,
  description,
}: {
  origin: string;
  page: PageDef;
  language: Language;
  title: string;
  description: string | undefined;
}): MetaDescriptor[] {
  const translated = isTranslated(page, language);
  // A stub page is noindex only: no canonical, since noindex plus a canonical to another page sends mixed signals.
  const url = pageUrl(origin, page, translated ? language : DEFAULT_LANGUAGE);
  const image = `${origin}${OG_IMAGE_PATH}`;
  const meta: MetaDescriptor[] = [
    ...(translated
      ? [{ tagName: "link", rel: "canonical", href: url }]
      : [{ name: "robots", content: "noindex" }]),
    ...alternates(origin, page).map(({ hreflang, href }) => ({
      tagName: "link",
      rel: "alternate",
      hrefLang: hreflang,
      href,
    })),
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:title", content: title },
    { property: "og:url", content: url },
    { property: "og:locale", content: OG_LOCALE[language] },
    ...LANGUAGES.filter((l) => l !== language).map((l) => ({
      property: "og:locale:alternate",
      content: OG_LOCALE[l],
    })),
    { property: "og:image", content: image },
    { property: "og:image:width", content: String(OG_IMAGE_SIZE.width) },
    { property: "og:image:height", content: String(OG_IMAGE_SIZE.height) },
    { property: "og:image:alt", content: SITE_NAME },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:image", content: image },
  ];
  if (description) {
    meta.push(
      { property: "og:description", content: description },
      { name: "twitter:description", content: description },
    );
  }
  meta.push({ "script:ld+json": breadcrumbJsonLd(origin, page, language) });
  return meta;
}

/** Every public URL with its alternates, for `sitemap.xml`: ready pages only. */
export function sitemapEntries(origin: string) {
  return LANGUAGES.flatMap((language) =>
    readyPages()
      .filter((page) => isTranslated(page, language))
      .map((page) => ({
        loc: pageUrl(origin, page, language),
        alternates: alternates(origin, page),
      })),
  );
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** `sitemap.xml`: every ready page in both languages, each listing all its alternates. */
export function sitemapXml(origin: string): string {
  const urls = sitemapEntries(origin)
    .map(
      ({ loc, alternates: links }) =>
        `  <url>\n    <loc>${escapeXml(loc)}</loc>\n${links
          .map(
            (link) =>
              `    <xhtml:link rel="alternate" hreflang="${link.hreflang}" href="${escapeXml(link.href)}"/>`,
          )
          .join("\n")}\n  </url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
}

/** `robots.txt`: everything is allowed, the sitemap is linked. */
export function robotsTxt(origin: string): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`;
}
