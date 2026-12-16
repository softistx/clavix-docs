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

test("does not match inside another word", () => {
  expect(find(`the ${NAME}x sign`)).toEqual([]);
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

test("a URL host is allowed or reported", () => {
  const foreign = `${"https"}://other.${"dev"}/a`;
  expect(
    findForeignHosts(
      `https://docs.clavixid.com/en https://auth.example.com/x ${foreign}`,
    ),
  ).toEqual(["other.dev"]);
});
