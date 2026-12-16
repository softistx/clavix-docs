import { buildDocToc, type DocTocItem } from "@softistx/material/components";
import type { Language } from "./languages";
import type { PageDef } from "./pages";

const SOURCES = import.meta.glob<string>("/content/*/*.mdx", {
  query: "?raw",
  import: "default",
  eager: true,
});

/** The page's outline, built from its MDX text on the server. */
export function pageToc(page: PageDef, language: Language): DocTocItem[] {
  const source = SOURCES[`/content/${language}/${page.id}.mdx`];
  return source ? buildDocToc(source) : [];
}
