import { sitemapXml, siteUrl } from "~/site/seo";

/** `/sitemap.xml`, from `SITE_URL`, read at run time. */
export function loader() {
  return new Response(sitemapXml(siteUrl()), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
