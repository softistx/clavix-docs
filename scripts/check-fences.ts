import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { LANGUAGES } from "../app/site/languages";

const ROOT = join(import.meta.dir, "..");

/** A fence's meta word that excuses it from compilation: pseudo-code, not a program. */
export const SCHEMATIC = "schematic";

export type Fence = { line: number; meta: string; lines: string[] };

/** The fewest non-blank lines a fence may have to count as matched, unless it holds an import. */
export const MIN_LINES = 3;

/** Does the meta carry `schematic` as a bare token (not inside a quoted value such as title="...")? */
export function isSchematic(meta: string): boolean {
  const bare = meta.replace(/"[^"]*"|'[^']*'/g, " ");
  return bare.split(/\s+/).includes(SCHEMATIC);
}

/** Every `ts` / `tsx` / `typescript` fence of an MDX text, with its meta and its non-blank trimmed lines. */
export function tsFences(source: string): Fence[] {
  const lines = source.split("\n");
  const fences: Fence[] = [];
  for (let i = 0; i < lines.length; i++) {
    // ``` or ~~~ (3 or more), any indentation, any case of the language.
    const open = /^\s*(`{3,}|~{3,})\s*(ts|tsx|typescript)\b(.*)$/i.exec(
      lines[i] as string,
    );
    if (!open) continue;
    const marker = open[1] as string;
    const close = new RegExp(`^\\s*${marker[0]}{${marker.length},}\\s*$`);
    const body: string[] = [];
    let j = i + 1;
    while (j < lines.length && !close.test(lines[j] as string)) {
      body.push(lines[j] as string);
      j++;
    }
    fences.push({
      line: i + 1,
      meta: (open[3] ?? "").trim(),
      lines: body.map((l) => l.trim()).filter((l) => l !== ""),
    });
    i = j;
  }
  return fences;
}

const normalized = (source: string): string[] =>
  source
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l !== "");

/** Is the fence a run of consecutive lines of one example (indentation and blank lines aside)? */
export function isCompiled(fence: Fence, examples: string[][]): boolean {
  const { lines } = fence;
  // Too short to prove anything (a lone `}` is a line of every file) unless it imports.
  if (lines.length < MIN_LINES && !lines.some((l) => /^import\s/.test(l)))
    return false;
  return examples.some((file) => {
    for (let start = 0; start + lines.length <= file.length; start++) {
      if (lines.every((l, k) => file[start + k] === l)) return true;
    }
    return false;
  });
}

/** The fences of a text that no example holds and that are not marked schematic. */
export function uncompiledFences(
  source: string,
  examples: string[][],
): Fence[] {
  return tsFences(source).filter(
    (fence) => !isSchematic(fence.meta) && !isCompiled(fence, examples),
  );
}

if (import.meta.main) {
  const dir = join(ROOT, "examples");
  const examples = readdirSync(dir, { recursive: true })
    .map(String)
    .filter((file) => /\.tsx?$/.test(file))
    .map((file) => normalized(readFileSync(join(dir, file), "utf8")));
  const missing: string[] = [];
  for (const language of LANGUAGES) {
    const contentDir = join(ROOT, "content", language);
    for (const file of readdirSync(contentDir)) {
      const source = readFileSync(join(contentDir, file), "utf8");
      for (const fence of uncompiledFences(source, examples)) {
        missing.push(`content/${language}/${file}:${fence.line}`);
      }
    }
  }
  if (missing.length) {
    console.error(
      `A ts fence must be lines of a file of examples/ (compiled by check:examples), or carry the "${SCHEMATIC}" meta word:\n${missing.join("\n")}`,
    );
    process.exit(1);
  }
  console.log("Every ts fence is compiled or marked schematic.");
}
