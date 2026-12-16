import { DEFAULT_LANGUAGE, LANGUAGES, type Language } from "./languages";

export const GROUPS = ["start", "guides", "reference", "more"] as const;
export type Group = (typeof GROUPS)[number];

export type Method = "GET" | "POST";

export type PageDef = {
  readonly id: string;
  /** The path under the language prefix, no slashes around it; empty for the home. */
  readonly slug: string;
  readonly group: Group;
  readonly method?: Method;
  /** Written yet? An unwritten page is in the nav as « Soon » and has no URL. */
  readonly ready: boolean;
  /**
   * Languages whose page is only a « translation to come » stub. Such a page is kept
   * out of that language's sitemap and hreflang set and is `noindex`; the sidebar
   * still lists it, as « Soon » (see the layout). The translation pass removes
   * the entry.
   */
  readonly untranslated?: readonly Language[];
};

/** Is the page really written in this language (not a stub)? */
export const isTranslated = (page: PageDef, language: Language): boolean =>
  !page.untranslated?.includes(language);

/** Every page of the site, in nav order. The one source of URLs. */
export const PAGES: readonly PageDef[] = [
  { id: "overview", slug: "", group: "start", ready: true },
  {
    id: "quickstart",
    slug: "quickstart",
    group: "start",
    ready: true,
    untranslated: ["fr"],
  },
  { id: "concepts", slug: "concepts", group: "start", ready: false },
  {
    id: "server-sign-in",
    slug: "guides/server-sign-in",
    group: "guides",
    ready: true,
    untranslated: ["fr"],
  },
  {
    id: "sign-in-methods",
    slug: "guides/sign-in-methods",
    group: "guides",
    ready: true,
    untranslated: ["fr"],
  },
  {
    id: "password",
    slug: "guides/password",
    group: "guides",
    ready: true,
    untranslated: ["fr"],
  },
  {
    id: "magic-link",
    slug: "guides/magic-link",
    group: "guides",
    ready: true,
    untranslated: ["fr"],
  },
  {
    id: "protect-api",
    slug: "guides/protect-your-api",
    group: "guides",
    ready: true,
    untranslated: ["fr"],
  },
  {
    id: "machine",
    slug: "guides/machine-to-machine",
    group: "guides",
    ready: true,
    untranslated: ["fr"],
  },
  {
    id: "devices",
    slug: "guides/devices",
    group: "guides",
    ready: true,
    untranslated: ["fr"],
  },
  {
    id: "exchange",
    slug: "guides/token-exchange",
    group: "guides",
    ready: true,
    untranslated: ["fr"],
  },
  {
    id: "mcp",
    slug: "guides/mcp",
    group: "guides",
    ready: true,
    untranslated: ["fr"],
  },
  {
    id: "sign-out",
    slug: "guides/sign-out",
    group: "guides",
    ready: true,
    untranslated: ["fr"],
  },
  {
    id: "migrate-from-janus",
    slug: "guides/migrate-from-janus",
    group: "guides",
    ready: true,
    untranslated: ["fr"],
  },
  {
    id: "discovery",
    slug: "reference/discovery",
    group: "reference",
    method: "GET",
    ready: true,
    untranslated: ["fr"],
  },
  {
    id: "par",
    slug: "reference/par",
    group: "reference",
    method: "POST",
    ready: true,
    untranslated: ["fr"],
  },
  {
    id: "authorize",
    slug: "reference/authorize",
    group: "reference",
    method: "GET",
    ready: true,
    untranslated: ["fr"],
  },
  {
    id: "token",
    slug: "reference/token",
    group: "reference",
    method: "POST",
    ready: true,
    untranslated: ["fr"],
  },
  {
    id: "userinfo",
    slug: "reference/userinfo",
    group: "reference",
    method: "GET",
    ready: true,
    untranslated: ["fr"],
  },
  {
    id: "jwks",
    slug: "reference/jwks",
    group: "reference",
    method: "GET",
    ready: true,
    untranslated: ["fr"],
  },
  {
    id: "revoke",
    slug: "reference/revoke",
    group: "reference",
    method: "POST",
    ready: true,
    untranslated: ["fr"],
  },
  {
    id: "end-session",
    slug: "reference/end-session",
    group: "reference",
    method: "GET",
    ready: true,
    untranslated: ["fr"],
  },
  {
    id: "device-authorization",
    slug: "reference/device-authorization",
    group: "reference",
    method: "POST",
    ready: true,
    untranslated: ["fr"],
  },
  {
    id: "protected-resource",
    slug: "reference/protected-resource",
    group: "reference",
    method: "GET",
    ready: true,
    untranslated: ["fr"],
  },
  {
    id: "troubleshooting",
    slug: "troubleshooting",
    group: "more",
    ready: true,
    untranslated: ["fr"],
  },
  {
    id: "changelog",
    slug: "changelog",
    group: "more",
    ready: true,
    untranslated: ["fr"],
  },
];

export const HOME_ID = "overview";

export function readyPages(): PageDef[] {
  return PAGES.filter((page) => page.ready);
}

export function pageById(id: string): PageDef | undefined {
  return PAGES.find((page) => page.id === id);
}

/** The ready page a path (under the language prefix) names. */
export function pageBySlug(slug: string): PageDef | undefined {
  const clean = slug.replace(/^\/+|\/+$/g, "");
  return readyPages().find((page) => page.slug === clean);
}

/** The URL path of a page in a language: `/en`, `/en/quickstart`. */
export function pageHref(page: PageDef, language: Language): string {
  return page.slug ? `/${language}/${page.slug}` : `/${language}`;
}

/** The language a URL path is in, else the default. */
export function languageOfPath(pathname: string): Language {
  const first = pathname.split("/").filter(Boolean)[0];
  return LANGUAGES.find((l) => l === first) ?? DEFAULT_LANGUAGE;
}

/** What a URL path names: its language and its ready page. */
export function matchPath(
  pathname: string,
): { language: Language; page: PageDef } | undefined {
  const [first, ...rest] = pathname.split("/").filter(Boolean);
  const language = LANGUAGES.find((l) => l === first);
  if (!language) return undefined;
  const page = pageBySlug(rest.join("/"));
  return page ? { language, page } : undefined;
}

/** The language switch: the same page in the other language, else its home. */
export function switchHref(pathname: string, to: Language): string {
  const match = matchPath(pathname);
  const home = pageById(HOME_ID) as PageDef;
  return pageHref(match ? match.page : home, to);
}
