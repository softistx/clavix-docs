import { readFileSync } from "node:fs";
import mdx from "@mdx-js/rollup";
import { reactRouter } from "@react-router/dev/vite";
import { alxia } from "@softistx/alxia-react-router/vite";
import { cspAssetsInlineLimit, nxgtMaterial } from "@softistx/material/vite";
import tailwindcss from "@tailwindcss/vite";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { defineConfig, type Plugin } from "vite";
import { rehypeFenceMeta } from "./rehype-fence-meta.ts";

/**
 * `page.mdx?raw` is the page's text, for the build-time outline. Loaded before
 * the MDX plugin, which would compile it.
 */
function mdxSource(): Plugin {
  return {
    name: "mdx-source",
    enforce: "pre",
    load(id) {
      if (!id.endsWith(".mdx?raw")) return null;
      const file = id.slice(0, -"?raw".length);
      return `export default ${JSON.stringify(readFileSync(file, "utf8"))};`;
    },
  };
}

/** The MDX plugin, for plain `.mdx` ids only: `page.mdx?raw` stays text (see `mdxSource`). */
function mdxPages(): Plugin {
  const plugin = mdx({
    jsxImportSource: "react",
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeSlug, rehypeFenceMeta],
  }) as Plugin & {
    transform: (this: unknown, code: string, id: string) => unknown;
  };
  const transform = plugin.transform;
  return {
    ...plugin,
    enforce: "pre",
    transform(code, id) {
      return id.includes("?") ? null : transform.call(this, code, id);
    },
  } as Plugin;
}

export default defineConfig({
  plugins: [
    mdxSource(),
    tailwindcss(),
    // The pages' content: `.mdx` files, compiled to React components. Headings
    // get ids (rehype-slug, the rule of material's buildDocToc) and a fence's
    // meta (`ts title="x"`) reaches material's CodeBlock.
    mdxPages(),
    ...nxgtMaterial({ csp: false, fonts: false, styles: false, pdf: false }),
    reactRouter(),
    alxia(),
  ],
  resolve: {
    tsconfigPaths: true,
    dedupe: ["react", "react-dom", "react-router", "react-hook-form"],
  },
  build: {
    // No source maps: nothing of the source ships. No font inlined as data:
    // (the CSP's font-src refuses it).
    sourcemap: false,
    assetsInlineLimit: cspAssetsInlineLimit,
  },
  ssr: { noExternal: ["@softistx/material", "@softistx/material-core"] },
});
