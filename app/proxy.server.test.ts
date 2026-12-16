import { expect, test } from "bun:test";
import { trustedProxies } from "./proxy.server";

test("TRUST_PROXY unset or empty means no proxy", () => {
  expect(trustedProxies({})).toBeUndefined();
  expect(trustedProxies({ TRUST_PROXY: "  " })).toBeUndefined();
});

test("TRUST_PROXY is a hop count or a list of ranges", () => {
  expect(trustedProxies({ TRUST_PROXY: "1" })).toBe(1);
  expect(trustedProxies({ TRUST_PROXY: "10.0.0.0/8, 172.16.0.0/12" })).toEqual([
    "10.0.0.0/8",
    "172.16.0.0/12",
  ]);
});
