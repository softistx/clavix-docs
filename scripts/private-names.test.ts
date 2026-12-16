import { expect, test } from "bun:test";
import { findPrivateNames } from "./check-private-names";
import { PRIVATE_NAMES } from "./private-names";

const NAME = PRIVATE_NAMES[0];

test("finds a private name as a whole word, in any case", () => {
  expect(findPrivateNames(`see ${NAME.toUpperCase()} for more`)).toEqual([
    NAME,
  ]);
});

test("does not match inside another word", () => {
  expect(findPrivateNames(`the ${NAME}x sign`)).toEqual([]);
});

test("a package scope is not a private name", () => {
  expect(findPrivateNames("@softistx/alxia-react-router")).toEqual([]);
});
