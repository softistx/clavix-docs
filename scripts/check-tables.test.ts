import { expect, test } from "bun:test";
import { compile } from "@mdx-js/mdx";
import { Glob } from "bun";
import remarkGfm from "remark-gfm";

// Tables are GFM: without `remarkGfm` (vite.config.ts) a pipe table renders as one paragraph
// of raw pipes. Every page is compiled the way the build does, and none may keep a row as text.
const files = [...new Glob("content/**/*.mdx").scanSync(".")];

test("there are pages to check", () => {
  expect(files.length).toBeGreaterThan(0);
});

for (const file of files) {
  test(`${file} has no pipe table left as text`, async () => {
    const source = await Bun.file(file).text();
    const out = String(
      await compile(source, {
        remarkPlugins: [remarkGfm],
        jsxImportSource: "react",
      }),
    );
    const hasTable = /^\|.*\|\s*$/m.test(source.replace(/```[\s\S]*?```/g, ""));
    if (hasTable) expect(out).toContain("_components.table");
    expect(out).not.toMatch(/"\| [^"]*\|/);
  });
}
