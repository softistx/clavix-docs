import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  ALLOWED_HASHES,
  ALLOWED_HOSTS,
  GITHUB_PATH,
  PRIVATE_NAME_HASHES,
  PRIVATE_WORDS,
} from "./private-names";

const ROOT = join(import.meta.dir, "..");
// The list file holds hashes and generic words only; the lockfile holds integrity hashes.
const SKIP_FILES = new Set(["bun.lock", "scripts/private-names.ts"]);
// The guard's own test has to write the forms it must catch (with a made-up name).
const SKIP_HOST_FILES = new Set(["scripts/private-names.test.ts"]);
// A token longer than this is a hash or a blob, not a word: no substring scan.
const MAX_SCANNED = 40;
const MIN_SUBSTRING = 4;
// File extensions that look like a top-level domain in `](file.md)` or `href="file.css"`.
const FILE_EXTENSION =
  /\.(?:md|mdx|ts|tsx|js|mjs|cjs|json|css|svg|png|jpe?g|webp|ico|html|txt|xml|yml|yaml|toml|sh|map|woff2?)$/i;

const cache = new Map<string, string>();
/** SHA-256 of a lower-cased name, in hex. */
export function hashName(name: string): string {
  const key = name.toLowerCase();
  let hash = cache.get(key);
  if (hash === undefined) {
    hash = new Bun.CryptoHasher("sha256").update(key).digest("hex");
    cache.set(key, hash);
  }
  return hash;
}

/** The candidate names a word may hide: the word, its camelCase pieces, its singular, and every substring. */
function candidates(segment: string): Set<string> {
  const out = new Set<string>();
  const add = (w: string) => {
    const lower = w.toLowerCase();
    if (!lower) return;
    out.add(lower);
    if (lower.endsWith("s")) out.add(lower.slice(0, -1));
  };
  add(segment);
  for (const piece of segment.split(
    /(?<=[a-z0-9])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])/,
  ))
    add(piece);
  if (segment.length <= MAX_SCANNED) {
    const lower = segment.toLowerCase();
    for (let i = 0; i < lower.length; i++)
      for (let j = i + MIN_SUBSTRING; j <= lower.length; j++)
        out.add(lower.slice(i, j));
  }
  return out;
}

/**
 * The private words of a text. Each alphanumeric word is split on camelCase,
 * tried with its trailing `s` removed, and scanned for every substring of
 * four letters or more (so `nameapp` and `names` are caught); runs of
 * hyphenated words are hashed whole (`a-b-c` gives `a-b`, `b-c`, `a-b-c`).
 * A few false positives are possible: allow one in `ALLOWED_HASHES`.
 */
export function findPrivateNames(
  text: string,
  hashes: readonly string[] = PRIVATE_NAME_HASHES,
  words: readonly string[] = PRIVATE_WORDS,
  allowed: readonly string[] = ALLOWED_HASHES,
): string[] {
  const known = new Set(hashes);
  const plain = new Set(words);
  const skip = new Set(allowed);
  const found = new Set<string>();
  const test = (candidate: string) => {
    const hash = hashName(candidate);
    if (skip.has(hash)) return;
    if (known.has(hash) || plain.has(candidate)) found.add(candidate);
  };
  for (const [word] of text.matchAll(/[a-z0-9]+(?:[-_][a-z0-9]+)*/gi)) {
    const parts = word.split(/[-_]/);
    for (let i = 0; i < parts.length; i++) {
      for (const c of candidates(parts[i] as string)) test(c);
      for (let j = i + 2; j <= parts.length; j++)
        test(parts.slice(i, j).join("-").toLowerCase());
    }
  }
  return [...found];
}

/** Every `host` and what follows it, in the URL-like forms of a text. */
function urlLike(text: string): { host: string; rest: string }[] {
  const out: { host: string; rest: string }[] = [];
  const push = (host: string | undefined, rest: string | undefined) => {
    if (!host) return;
    const h = host.toLowerCase().replace(/\.$/, "");
    if (FILE_EXTENSION.test(h)) return;
    out.push({ host: h, rest: rest ?? "" });
  };
  // any scheme followed by two slashes and a host, and the protocol-relative form (a dot is required there)
  for (const m of text.matchAll(
    /(?<![\w/:.-])(?:[a-z][a-z0-9+.-]*:)?\/\/(?:[^\s/@"'`<>]*@)?([^\s/:"'`)<>\\?#\]]+)([^\s"'`<>)]*)/gi,
  )) {
    const host = m[1] as string;
    const scheme = m[0].includes("://");
    if (scheme || /^[\w-]+(?:\.[\w-]+)+$/.test(host)) push(host, m[2]);
  }
  // the scp-like form of a git remote
  for (const m of text.matchAll(
    /\b[\w.-]+@([a-z0-9-]+(?:\.[a-z0-9-]+)+):(?!\/\/)([^\s"'`<>]*)/gi,
  ))
    push(m[1], `:${m[2]}`);
  // markdown links `](host/path)` and attributes href=, src=, action=, poster= with a bare host
  for (const m of text.matchAll(
    /\]\(\s*<?([a-z0-9-]+(?:\.[a-z0-9-]+)+)(?=[/):?#\s>])([^\s)>]*)/gi,
  ))
    push(m[1], m[2]);
  for (const m of text.matchAll(
    /\b(?:href|src|action|poster|srcset)\s*=\s*\{?\s*["'`]([a-z0-9-]+(?:\.[a-z0-9-]+)+)(?=[/"'`?#\s])([^"'`\s]*)/gi,
  ))
    push(m[1], m[2]);
  return out;
}

/**
 * The hosts a text names that are not allowed: any scheme, protocol-relative
 * `//host`, `git@host:` and bare hosts in markdown links and href or src
 * attributes. Bare prose such as "see host.tld/x" is not scanned: it would
 * flag file names and domains of examples too often.
 */
export function findForeignHosts(
  text: string,
  allowed: readonly RegExp[] = ALLOWED_HOSTS,
): string[] {
  const hosts = new Set<string>();
  for (const { host, rest } of urlLike(text)) {
    if (host === "github.com" && GITHUB_PATH.test(rest)) continue;
    if (allowed.some((re) => re.test(host))) continue;
    hosts.add(host);
  }
  return [...hosts];
}

/** The tracked and new files, minus what git ignores, that are not binary. */
function* textFiles(): Generator<{ rel: string; text: string }> {
  const list = Bun.spawnSync(
    ["git", "ls-files", "--cached", "--others", "--exclude-standard", "-z"],
    { cwd: ROOT },
  ).stdout.toString();
  for (const rel of list.split("\0").filter(Boolean)) {
    if (SKIP_FILES.has(rel)) continue;
    let buffer: Buffer;
    try {
      buffer = readFileSync(join(ROOT, rel));
    } catch {
      continue; // listed, then deleted
    }
    if (buffer.subarray(0, 8000).includes(0)) continue; // binary
    yield { rel, text: buffer.toString("utf8") };
  }
}

if (import.meta.main) {
  const found: string[] = [];
  for (const { rel, text } of textFiles()) {
    // Report the hash, never the name: a hit must not print what it hides.
    const names = findPrivateNames(text).map(
      (n) => `private word (${hashName(n).slice(0, 8)})`,
    );
    const hosts = SKIP_HOST_FILES.has(rel)
      ? []
      : findForeignHosts(text).map((h) => `host ${h}`);
    if (names.length || hosts.length)
      found.push(`${rel}: ${[...names, ...hosts].join(", ")}`);
  }
  if (found.length) {
    console.error(`Not allowed in a public repository:\n${found.join("\n")}`);
    process.exit(1);
  }
  console.log("No private name, no foreign host.");
}
