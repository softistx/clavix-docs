import { expect, test } from "bun:test";
import {
  findForeignHosts,
  findPrivateNames,
  hashName,
} from "./check-private-names";

// A made-up name: its hash is added here, in the test only.
const NAME = "zzfakeapp";
const HASHES = [hashName(NAME)];
const find = (text: string) => findPrivateNames(text, HASHES, []);

test("finds a private name as a whole word, in any case", () => {
  expect(find(`see ${NAME.toUpperCase()} for more`)).toEqual([NAME]);
});

test("finds it inside a hyphenated word", () => {
  expect(find(`the ${NAME}-widget and a-${NAME}`)).toEqual([NAME]);
});

test("finds a plural, a compound, a camelCase and a dotted form", () => {
  expect(find(`${NAME}s`)).toEqual([NAME]);
  expect(find(`${NAME}app`)).toEqual([NAME]);
  expect(find("ZzFakeApp")).toEqual([NAME]);
  expect(find(`${NAME}.ui and my_${NAME}`)).toEqual([NAME]);
});

test("an allowed hash is not reported", () => {
  expect(findPrivateNames(NAME, HASHES, [], HASHES)).toEqual([]);
});

test("a package scope is not a private name", () => {
  expect(find("@softistx/alxia-react-router")).toEqual([]);
});

test("a plain infrastructure word is found", () => {
  expect(findPrivateNames("a ZzWord rule", [], ["zzword"])).toEqual(["zzword"]);
});

test("the shipped list holds no plain private name", () => {
  expect(findPrivateNames("clavix docs for your API")).toEqual([]);
});

const BAD = `evil.${"dev"}`;
// A real top-level domain that is also a file extension: never skipped after a scheme.
const MD = `evil.${"md"}`;
const SH = `evil.${"sh"}`;
test.each([
  [`//${BAD}/x`],
  [`wss://${BAD}`],
  [`ftp://${BAD}/f`],
  [`git@${BAD}:x/y.git`],
  [`[a](${BAD}/x)`],
  [`<a href="//${BAD}">`],
  [`<img src="${BAD}/a.png">`],
  [`[a]: ${BAD}/x`],
  [`<a href=${BAD}/x>`],
  [`<img srcset="a.png 1x, ${BAD}/b.png 2x">`],
  [`<img srcset="${BAD}/a.png 1x, b.png 2x">`],
  [`{"url":"https:\\/\\/${BAD}\\/x"}`],
])("a foreign host in %s is reported", (text) => {
  expect(findForeignHosts(text)).toEqual([BAD]);
});

test("a file-extension TLD is reported after a scheme, never skipped", () => {
  expect(findForeignHosts(`https://${MD}/x`)).toEqual([MD]);
  expect(findForeignHosts(`https://${SH}/x`)).toEqual([SH]);
  expect(findForeignHosts(`//${MD}/x`)).toEqual([MD]);
  expect(findForeignHosts(`git@${SH}:a/b.git`)).toEqual([SH]);
});

test("a bare file name in a link or attribute is not a host", () => {
  expect(
    findForeignHosts(
      '[a](notes.md) [b]: guide.mdx <a href=page.html> <img src="a.png" srcset="a.png 1x, b.png 2x">',
    ),
  ).toEqual([]);
});

test("allowed forms are not reported", () => {
  expect(
    findForeignHosts(
      "[a](./b.md) [c](#d) [e](quickstart.mdx) // a comment https://docs.clavixid.com/en //docs.clavixid.com/x",
    ),
  ).toEqual([]);
  expect(findForeignHosts("https://github.com/softistx/clavix-docs")).toEqual(
    [],
  );
  expect(findForeignHosts("git@github.com:softistx/x.git")).toEqual([]);
  const gh = `github.${"com"}`;
  expect(findForeignHosts(`https://${gh}/someone/x`)).toEqual([gh]);
});

test("a URL host is allowed or reported", () => {
  const foreign = `${"https"}://other.${"dev"}/a`;
  expect(
    findForeignHosts(
      `https://docs.clavixid.com/en https://auth.example.com/x ${foreign}`,
    ),
  ).toEqual(["other.dev"]);
});
