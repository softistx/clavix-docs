import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { PRIVATE_NAMES } from "./private-names";

const ROOT = join(import.meta.dir, "..");
// This repository is public: no private name in any tracked text. The list itself is exempt.
const SKIP_DIRS = new Set([
  "node_modules",
  "build",
  ".git",
  ".react-router",
  ".captures",
]);
const SKIP_FILES = new Set(["scripts/private-names.ts", "bun.lock"]);
const TEXT =
  /\.(tsx?|mdx?|json|css|ya?ml|svg|html|txt|toml|md)$|Dockerfile$|\.dockerignore$|\.gitignore$/;

const pattern = new RegExp(
  `(?<![\\w-])(${PRIVATE_NAMES.map((n) => n.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")).join("|")})(?![\\w-])`,
  "gi",
);

/** The private names a text holds, lower-cased and without repeats. */
export function findPrivateNames(text: string): string[] {
  return [
    ...new Set(
      [...text.matchAll(pattern)].map((m) => (m[1] as string).toLowerCase()),
    ),
  ];
}

function* files(dir: string): Generator<string> {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) yield* files(path);
    else if (TEXT.test(entry)) yield path;
  }
}

if (import.meta.main) {
  const found: string[] = [];
  for (const path of files(ROOT)) {
    const rel = relative(ROOT, path);
    if (SKIP_FILES.has(rel)) continue;
    const names = findPrivateNames(readFileSync(path, "utf8"));
    if (names.length) found.push(`${rel}: ${names.join(", ")}`);
  }
  if (found.length) {
    console.error(`Private names in a public repository:\n${found.join("\n")}`);
    process.exit(1);
  }
  console.log("No private name.");
}
