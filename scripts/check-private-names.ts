import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import {
  ALLOWED_HOSTS,
  PRIVATE_NAME_HASHES,
  PRIVATE_WORDS,
} from "./private-names";

const ROOT = join(import.meta.dir, "..");
// This repository is public (the list file holds hashes and generic words only): no private name and no foreign host in any text file.
const SKIP_DIRS = new Set([
  "node_modules",
  "build",
  ".git",
  ".react-router",
  ".captures",
]);
const SKIP_FILES = new Set(["bun.lock", "scripts/private-names.ts"]);
const TEXT =
  /\.(tsx?|mjs|cjs|mdx?|json|css|ya?ml|svg|html|txt|toml|md|xml|sh)$|Dockerfile$|\.dockerignore$|\.gitignore$|\.npmrc$|LICENSE$/;

/** SHA-256 of a lower-cased name, in hex. */
export function hashName(name: string): string {
  return new Bun.CryptoHasher("sha256")
    .update(name.toLowerCase())
    .digest("hex");
}

/**
 * The words of a text that are private: each word and each hyphenated word is
 * hashed, and so is every run of its parts (`a-b-c` gives `a`, `b`, `c`, `a-b`,
 * `b-c`, `a-b-c`).
 */
export function findPrivateNames(
  text: string,
  hashes: readonly string[] = PRIVATE_NAME_HASHES,
  words: readonly string[] = PRIVATE_WORDS,
): string[] {
  const known = new Set(hashes);
  const plain = new Set(words);
  const found = new Set<string>();
  for (const [word] of text.matchAll(/[a-z0-9]+(?:-[a-z0-9]+)*/gi)) {
    const parts = word.toLowerCase().split("-");
    for (let i = 0; i < parts.length; i++) {
      for (let j = i + 1; j <= parts.length; j++) {
        const run = parts.slice(i, j).join("-");
        if (known.has(hashName(run)) || plain.has(run)) found.add(run);
      }
    }
  }
  return [...found];
}

/** The hosts of the URLs in a text that are not allowed. */
export function findForeignHosts(
  text: string,
  allowed: readonly RegExp[] = ALLOWED_HOSTS,
): string[] {
  const hosts = new Set<string>();
  for (const m of text.matchAll(/https?:\/\/([^\s/"'`)<>\\:]+)/gi)) {
    const host = (m[1] as string).toLowerCase();
    if (!allowed.some((re) => re.test(host))) hosts.add(host);
  }
  return [...hosts];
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
    const text = readFileSync(path, "utf8");
    // Report the hash, never the name: a hit must not print what it hides.
    const names = findPrivateNames(text).map(
      (n) => `private word (${hashName(n).slice(0, 8)})`,
    );
    const hosts = findForeignHosts(text).map((h) => `host ${h}`);
    if (names.length || hosts.length)
      found.push(`${rel}: ${[...names, ...hosts].join(", ")}`);
  }
  if (found.length) {
    console.error(`Not allowed in a public repository:\n${found.join("\n")}`);
    process.exit(1);
  }
  console.log("No private name, no foreign host.");
}
