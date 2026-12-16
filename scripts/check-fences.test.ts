import { expect, test } from "bun:test";
import { uncompiledFences } from "./check-fences";

const examples = [
  ['import { a } from "x";', "export const b = a();", "return b;"],
];

test("a fence that is lines of an example, re-indented, is compiled", () => {
  const page = "```ts fetch\n  export const b = a();\n\n  return b;\n```";
  expect(uncompiledFences(page, examples)).toEqual([]);
});

test("a fence no example holds is reported with its line", () => {
  const page = "text\n\n```ts\nexport const c = 1;\n```";
  expect(uncompiledFences(page, examples).map((f) => f.line)).toEqual([3]);
});

test("a schematic fence is excused, other languages are ignored", () => {
  const page =
    "```ts schematic\nnot a program\n```\n\n```bash\nnot a program\n```";
  expect(uncompiledFences(page, examples)).toEqual([]);
});

test("lines must be consecutive in the example", () => {
  const page = '```ts\nimport { a } from "x";\nreturn b;\n```';
  expect(uncompiledFences(page, examples)).toHaveLength(1);
});
