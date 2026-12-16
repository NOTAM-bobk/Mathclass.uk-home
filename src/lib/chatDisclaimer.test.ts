import test from "node:test";
import assert from "node:assert/strict";

import {
  CHAT_DISCLAIMER_KEY,
  CHAT_PROMISE_TEXT,
  acceptChatDisclaimer,
  isChatDisclaimerAccepted,
} from "./chatDisclaimer";

const store = new Map<string, string>();

Object.defineProperty(globalThis, "localStorage", {
  configurable: true,
  value: {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, String(value)),
    removeItem: (key: string) => store.delete(key),
    clear: () => store.clear(),
    key: (index: number) => [...store.keys()][index] ?? null,
    get length() {
      return store.size;
    },
  },
});

test("the chat disclaimer starts closed and opens after it is accepted", () => {
  localStorage.clear();
  assert.equal(isChatDisclaimerAccepted(), false);
  assert.equal(CHAT_PROMISE_TEXT, "I will be a good boy");

  acceptChatDisclaimer();
  assert.equal(isChatDisclaimerAccepted(), true);
  assert.equal(localStorage.getItem(CHAT_DISCLAIMER_KEY), "accepted");

  // A second acceptance is harmless and keeps the same remembered answer.
  acceptChatDisclaimer();
  assert.equal(isChatDisclaimerAccepted(), true);
});

test("blocked storage keeps the chat disclaimer closed without throwing", () => {
  const original = globalThis.localStorage;
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: () => {
        throw new Error("storage blocked");
      },
      setItem: () => {
        throw new Error("storage blocked");
      },
    },
  });

  try {
    assert.equal(isChatDisclaimerAccepted(), false);
    assert.doesNotThrow(() => acceptChatDisclaimer());
  } finally {
    Object.defineProperty(globalThis, "localStorage", { configurable: true, value: original });
  }
});
