import type { MetaDescriptor } from "react-router";
import { pageModule } from "./content";
import { metaLanguage } from "./language";
import type { PageDef } from "./pages";
import { seoMeta } from "./seo";
import { documentTitle, SITE_NAME, UI } from "./titles";

type Matches = Parameters<typeof metaLanguage>[0];

/** A route's `meta`: title, description, canonical, hreflang, Open Graph. */
export function pageMeta(page: PageDef | undefined) {
  return ({ matches }: { matches: Matches }): MetaDescriptor[] => {
    const language = metaLanguage(matches);
    if (!page) {
      return [
        { title: `${UI[language].notFound} | ${SITE_NAME}` },
        { name: "robots", content: "noindex" },
      ];
    }
    const title = documentTitle(page.id, language);
    const description = pageModule(page, language)?.description;
    const meta: MetaDescriptor[] = [{ title }];
    if (description) meta.push({ name: "description", content: description });
    const root = (
      matches as readonly ({ id?: string; loaderData?: unknown } | undefined)[]
    ).find((match) => match?.id === "root")?.loaderData as
      | { siteUrl?: string }
      | undefined;
    // No origin (the root's loader failed): no canonical or alternates, never a
    // guessed address. The server refuses to boot in production without one.
    if (root?.siteUrl) {
      meta.push(
        ...seoMeta({
          origin: root.siteUrl,
          page,
          language,
          title,
          description,
        }),
      );
    }
    return meta;
  };
}
