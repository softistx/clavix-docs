import { pageHeaders } from "@softistx/alxia-secure-headers";

/**
 * The security headers of every dynamic response, from `pageHeaders` of
 * `@softistx/alxia-secure-headers`: a strict, nonce-based Content-Security-Policy, HSTS
 * in a production build. `entry.server.tsx` hands the same nonce to React
 * Router and React. A new source goes in the directive that loads it, with its
 * reason; never in `default-src`, never `'unsafe-inline'` or `'unsafe-eval'`
 * in `script-src`.
 */
export function securityHeaders({
  production,
}: {
  readonly production: boolean;
}) {
  return pageHeaders({ https: production });
}
