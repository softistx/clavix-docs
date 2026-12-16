import type { Config } from "@react-router/dev/config";

export default {
  // Server-rendered, and not prerendered on purpose: alxia serves a
  // prerendered page as a static file, before every middleware, so it would
  // lose the nonce-based Content-Security-Policy and the other security
  // headers (the nonce baked in the HTML is the build's, not the request's).
  // The pages are server-rendered with `SITE_URL` read at run time.
  ssr: true,
} satisfies Config;
