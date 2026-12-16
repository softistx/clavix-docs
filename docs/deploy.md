# Deploy

The image is built from `Dockerfile` and holds `build/` only: the server bundle
runs on Bun with no `node_modules`.

```bash
docker build \
  --secret id=npm_read,env=NPM_SOFTISTX_READ_TOKEN \
  -t clavix-docs .
docker run --rm -p 3000:3000 -e SITE_URL=https://docs.clavixid.com clavix-docs
```

## Environment

| Variable      | Default                     | Effect                                                                                                                                                                                                        |
| ------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PORT`        | `3000`                      | the listening port                                                                                                                                                                                            |
| `HOST`        | `0.0.0.0`                   | the listening address                                                                                                                                                                                         |
| `SITE_URL`    | `https://docs.clavixid.com` | the origin of canonical URLs, hreflang and the sitemap, read at run time. Required in production: an empty value, or one that is not an `http(s)` URL, stops the boot. Outside production the default applies |
| `TRUST_PROXY` | unset                       | set behind a reverse proxy: a hop count (`1`) or comma-separated CIDR ranges; the client address and URL then come from its forwarded headers                                                                 |

## Health

`GET /health` answers `200 ok` before every middleware. The image's
`HEALTHCHECK` calls it.

## Headers

Every page carries a strict, nonce-based Content-Security-Policy and, in a
production build, HSTS. The site is rendered on every request (no
prerendering), so each response has its own nonce.
