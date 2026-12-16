import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const BUILD = join(import.meta.dir, "..", "build");

function* files(dir: string): Generator<string> {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) yield* files(path);
    else yield path;
  }
}

/** The source maps a build holds: none ships. */
export function sourceMaps(dir = BUILD): string[] {
  return [...files(dir)].filter((f) => /\.map(\.br|\.gz)?$/.test(f));
}

if (import.meta.main) {
  const maps = sourceMaps();
  if (maps.length) {
    console.error(`Source maps in the build:\n${maps.join("\n")}`);
    process.exit(1);
  }
  console.log("No source map in the build.");
}
