import { hashName } from "./check-private-names";

const name = Bun.argv[2];
if (!name) {
  console.error("usage: bun scripts/hash-name.ts <name>");
  process.exit(1);
}
console.log(hashName(name));
