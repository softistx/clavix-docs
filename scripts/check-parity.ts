import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { LANGUAGES } from "../app/site/languages";
import { PAGES } from "../app/site/pages";

const ROOT = join(import.meta.dir, "..");

/** The `##` and `###` headings of an MDX text, fences skipped, in order. */
export function headingLevels(source: string): string[] {
  const levels: string[] = [];
  let fenced = false;
  for (const line of source.split("\n")) {
    if (line.startsWith("```")) fenced = !fenced;
    else if (!fenced) {
      const m = /^(#{2,3}) /.exec(line);
      if (m) levels.push(m[1] as string);
    }
  }
  return levels;
}

/** Problems of the content: a page missing in a language, or a different outline. */
export function parityProblems(root = ROOT): string[] {
  const problems: string[] = [];
  const dir = (l: string) => join(root, "content", l);
  for (const page of PAGES) {
    const present = LANGUAGES.filter((l) =>
      existsSync(join(dir(l), `${page.id}.mdx`)),
    );
    if (page.ready && present.length !== LANGUAGES.length) {
      problems.push(
        `${page.id}: written in ${present.join(", ") || "no language"} only`,
      );
    }
    if (!page.ready && present.length) {
      problems.push(`${page.id}: has content but is not ready in the registry`);
    }
    if (present.length === LANGUAGES.length) {
      const [first, ...rest] = present.map((l) =>
        headingLevels(
          readFileSync(join(dir(l), `${page.id}.mdx`), "utf8"),
        ).join(""),
      );
      if (rest.some((outline) => outline !== first)) {
        problems.push(`${page.id}: the headings differ between languages`);
      }
    }
  }
  for (const l of LANGUAGES) {
    for (const file of readdirSync(dir(l))) {
      const id = file.replace(/\.mdx$/, "");
      if (!PAGES.some((p) => p.id === id)) {
        problems.push(`content/${l}/${file}: no such page in the registry`);
      }
    }
  }
  return problems;
}

if (import.meta.main) {
  const problems = parityProblems();
  if (problems.length) {
    console.error(`Content parity:\n${problems.join("\n")}`);
    process.exit(1);
  }
  console.log("fr/en parity holds.");
}
