import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { LANGUAGES } from "../app/site/languages";
import { matchPath } from "../app/site/pages";

const ROOT = join(import.meta.dir, "..");

/** The internal links of an MDX text that name no ready page. */
export function brokenLinks(source: string): string[] {
  const links = [...source.matchAll(/\]\((\/[^)\s#]*)(?:#[^)]*)?\)/g)].map(
    (m) => m[1] as string,
  );
  return links.filter((href) => !matchPath(href));
}

if (import.meta.main) {
  const broken: string[] = [];
  for (const language of LANGUAGES) {
    const dir = join(ROOT, "content", language);
    for (const file of readdirSync(dir)) {
      for (const href of brokenLinks(readFileSync(join(dir, file), "utf8"))) {
        broken.push(`content/${language}/${file}: ${href}`);
      }
    }
  }
  if (broken.length) {
    console.error(`Broken internal links:\n${broken.join("\n")}`);
    process.exit(1);
  }
  console.log("Internal links resolve.");
}
