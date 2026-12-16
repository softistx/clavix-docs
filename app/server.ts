import { language } from "@softistx/alxia-language";
import { createServer } from "@softistx/alxia-react-router";
import { DEFAULT_LANGUAGE, LANGUAGES } from "~/site/languages";
import { siteUrl } from "~/site/seo";
import { proxyOption } from "./proxy.server";
import { securityHeaders } from "./security-headers.server";

// Fail at boot, not on the first request, when production has no SITE_URL.
siteUrl();

const server = createServer({
  // A liveness probe for the container, answered before every middleware.
  health: "/health",
  // Behind a reverse proxy (`TRUST_PROXY`): the client address and URL come from its headers.
  proxy: proxyOption(),
  configure: (app) =>
    app
      // First, so every response after it has the policy and the routes a nonce.
      .use(securityHeaders({ production: import.meta.env.PROD }))
      // The request's language is the URL's (`/en/...`, `/fr/...`): no cookie
      // and no Accept-Language, so a URL always shows the same page.
      .use(
        language({
          supported: LANGUAGES,
          fallback: DEFAULT_LANGUAGE,
          order: ["path"],
          contentLanguage: true,
        }),
      ),
});

export default server;

// What alxiaOf(context) reads in the loaders.
declare module "@softistx/alxia-react-router" {
  interface Register {
    server: typeof server;
  }
}
