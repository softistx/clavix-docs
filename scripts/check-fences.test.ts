import { expect, test } from "bun:test";
import { uncompiledFences } from "./check-fences";

const examples = [
  ['import { a } from "x";', "export const b = a();", "return b;", "// end"],
];

test("a fence that is lines of an example, re-indented, is compiled", () => {
  const page =
    '```ts fetch\n  import { a } from "x";\n  export const b = a();\n\n  return b;\n```';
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

const unheld = "export const zz = 1;\nconst y = 2;\nreturn 3;";

test("bypass: an indented fence (list item) is checked", () => {
  const page = `- item\n\n  \`\`\`ts\n  ${unheld.replaceAll("\n", "\n  ")}\n  \`\`\``;
  expect(uncompiledFences(page, examples)).toHaveLength(1);
});

test("bypass: a ~~~ts fence is checked", () => {
  expect(uncompiledFences(`~~~ts\n${unheld}\n~~~`, examples)).toHaveLength(1);
});

test("bypass: an upper-case TS fence is checked", () => {
  expect(
    uncompiledFences(`\`\`\`TS\n${unheld}\n\`\`\``, examples),
  ).toHaveLength(1);
});

test("bypass: a four-backtick fence is checked, and a shorter run does not close it", () => {
  const page = `\`\`\`\`ts\n${unheld}\n\`\`\`\nmore\n\`\`\`\``;
  const found = uncompiledFences(page, examples);
  expect(found).toHaveLength(1);
  expect(found[0]?.lines).toContain("more");
});

test("bypass: schematic inside a title is not the marker", () => {
  const page = `\`\`\`ts title="schematic.ts"\n${unheld}\n\`\`\``;
  expect(uncompiledFences(page, examples)).toHaveLength(1);
  expect(
    uncompiledFences(
      `\`\`\`ts title="a" schematic\n${unheld}\n\`\`\``,
      examples,
    ),
  ).toEqual([]);
});

test("bypass: a one-line fence is never matched, unless it imports", () => {
  expect(uncompiledFences("```ts\n}\n```", [["}"]])).toHaveLength(1);
  expect(
    uncompiledFences('```ts\nimport { a } from "x";\n```', examples),
  ).toEqual([]);
});

test("bypass: a tsx fence is checked", () => {
  expect(
    uncompiledFences(`\`\`\`tsx\n${unheld}\n\`\`\``, examples),
  ).toHaveLength(1);
});
