import test from "node:test";
import assert from "node:assert/strict";

import { CHAT_HOST, CHAT_ORIGIN, isChatHost } from "./chatAccess";

test("chat access is limited to the poly2 host", () => {
  assert.equal(CHAT_HOST, "poly2.benlaunches.icu");
  assert.equal(CHAT_ORIGIN, "https://poly2.benlaunches.icu");

  assert.equal(isChatHost("poly2.benlaunches.icu"), true);
  assert.equal(isChatHost("POLY2.BENLAUNCHES.ICU."), true);
  assert.equal(isChatHost("mathclass.uk"), false);
  assert.equal(isChatHost("games.mathclass.uk"), false);
  assert.equal(isChatHost("poly2.benlaunches.icu.evil.example"), false);
  assert.equal(isChatHost("localhost"), false);
  assert.equal(isChatHost(""), false);
});

test("chat access reads the browser hostname when no hostname is passed", () => {
  const original = globalThis.window;
  try {
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: { location: { hostname: "poly2.benlaunches.icu" } },
    });
    assert.equal(isChatHost(), true);

    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: { location: { hostname: "games.mathclass.uk" } },
    });
    assert.equal(isChatHost(), false);
  } finally {
    Object.defineProperty(globalThis, "window", { configurable: true, value: original });
  }
});
