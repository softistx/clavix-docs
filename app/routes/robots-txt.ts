import { robotsTxt, siteUrl } from "~/site/seo";

/** `/robots.txt`, from `SITE_URL`, read at run time. */
export function loader() {
  return new Response(robotsTxt(siteUrl()), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
