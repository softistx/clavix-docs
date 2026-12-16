import mdx from "@mdx-js/rollup";
import { reactRouter } from "@react-router/dev/vite";
import { alxia } from "@softistx/alxia-react-router/vite";
import { cspAssetsInlineLimit, nxgtMaterial } from "@softistx/material/vite";
import tailwindcss from "@tailwindcss/vite";
import rehypeSlug from "rehype-slug";
import { defineConfig } from "vite";
import { rehypeFenceMeta } from "./rehype-fence-meta.ts";

export default defineConfig({
  plugins: [
    tailwindcss(),
    // The pages' content: `.mdx` files, compiled to React components. Headings
    // get ids (rehype-slug, the rule of material's buildDocToc) and a fence's
    // meta (`ts title="x"`) reaches material's CodeBlock.
    {
      enforce: "pre",
      ...mdx({
        jsxImportSource: "react",
        rehypePlugins: [rehypeSlug, rehypeFenceMeta],
      }),
    },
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
