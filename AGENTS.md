# clavix-docs

The public documentation site of Clavix, at docs.clavixid.com. React Router 8
on Bun, rendered by `@softistx/alxia-react-router`, built on
`@softistx/material`'s Doc shell. English and French, one URL per language.
The pattern is `softistx-site`'s; the conventions are the `alxia-web`
plugin's `build-an-alxia-website` skill.

Global rules: `~/.claude/CLAUDE.md`. This file states only what is this
repository's own.

## This repository is public

- **No private name, no infrastructure detail.** What must not appear lives in
  one list of SHA-256 hashes, `scripts/private-names.ts` (add a name with
  `bun scripts/hash-name.ts <name>`, never in plain text), with a host
  allowlist for URLs. `bun run check:private` tokenizes every tracked text
  file, hashes each word and fails on a hit or a foreign host, printing the
  hash prefix and never the name. It scans every tracked or new non-binary file, whatever its extension; the binary share image (`public/og-default.png`) is checked by hand. Published packages (`@softistx/...`) are public and
  may be named.
- No source map ships (`build.sourcemap: false`, `bun run check:no-maps`).
- `bun run smoke` starts the production build and checks that it refuses to
  start without `SITE_URL`, then that `/en`, `/fr`, a page, the 404 page and
  the sitemap answer.
- `TRUST_PROXY` (a hop count or CIDR ranges) is read by `app/proxy.server.ts`
  and handed to `createServer({ proxy })`.
- No token, no secret in a file or a log. The registry read token reaches the
  install through `NPM_SOFTISTX_READ_TOKEN` (a BuildKit secret in the image).
- `@softistx/material` and the `@softistx/alxia*` packages are restricted
  packages, and depending on them from a public repository is deliberate: the
  built site bundles them, and nothing of them is republished.

## Where things go

- `app/site/pages.ts` is the one registry of pages. A URL is never written by
  hand: `pageHref`, `matchPath`, `switchHref`. Slugs are English. The routes,
  the sidebar, the sitemap and the hreflang alternates all read it.
- `ready: false` lists a page in the sidebar as « Soon » with no link and no
  URL. Set it to `true` when `content/en/<id>.mdx` and `content/fr/<id>.mdx`
  both exist.
- `content/<lang>/<id>.mdx` is one page. It exports `description` and
  `updated` (`YYYY-MM-DD`). Fences take `title`, `filename` or `label`
  (`rehype-fence-meta.ts`). `bun run check:parity` requires the same pages and
  the same heading levels in both languages.
- `app/site/titles.ts` holds the titles and the interface text, typed
  `Record<Language, ...>`.
- `app/site/seo.ts` builds canonical, hreflang (with `x-default`), Open Graph,
  `sitemap.xml` and `robots.txt`. `SITE_URL` is read at run time.
- Layout comes from material: `Doc`, `DocPage`, `docMdxComponents`. Never a
  hand-made component material ships; a gap is filed on nxgt-material.
- `examples/` holds the TypeScript examples shown on pages, compiled against
  published packages only (`bun run check:examples`).

## Rules of the stack

- Strict nonce CSP, no `'unsafe-inline'` in `script-src`, so no prerendering.
- `/health` answers before every middleware.
- `bun check` is the type checker; the Biome write script is `fix`.
- No `/` search shortcut: search is `Mod+K` (material's default).
- The language comes from the URL only (`/` redirects to `/en`).

## Checks

`bun run verify` is the green bar: Biome, typecheck, parity, private names,
links, examples, tests, build, no source maps.
