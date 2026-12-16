import { compile } from "@mdx-js/mdx";
import { plugin } from "bun";

// Lets `bun test` import the pages' `.mdx` content, as Vite's MDX plugin does for the build.
plugin({
  name: "mdx",
  setup(build) {
    build.onLoad({ filter: /\.mdx$/ }, async ({ path }) => ({
      contents: String(
        await compile(await Bun.file(path).text(), {
          jsxImportSource: "react",
        }),
      ),
      loader: "js",
    }));
  },
});
