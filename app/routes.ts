import {
  index,
  layout,
  type RouteConfig,
  route,
} from "@react-router/dev/routes";
import { LANGUAGES } from "./site/languages";
import { readyPages } from "./site/pages";

/**
 * One route per ready page and language, from the page registry
 * (`app/site/pages.ts`): the URLs are defined there only. Every page shares
 * `routes/article.tsx`; the id tells which content it shows.
 */
export default [
  index("routes/root-redirect.ts"),
  route("sitemap.xml", "routes/sitemap-xml.ts", { id: "sitemap" }),
  route("robots.txt", "routes/robots-txt.ts", { id: "robots" }),
  layout("routes/docs-layout.tsx", [
    ...LANGUAGES.flatMap((language) =>
      readyPages().map((page) =>
        route(
          page.slug ? `${language}/${page.slug}` : language,
          "routes/article.tsx",
          {
            id: `${page.id}.${language}`,
          },
        ),
      ),
    ),
    route("*", "routes/not-found.tsx"),
  ]),
] satisfies RouteConfig;
