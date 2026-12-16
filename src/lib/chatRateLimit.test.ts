import test from "node:test";
import assert from "node:assert/strict";

import { checkChatRateLimit, recordChatSend } from "./chatRateLimit";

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

test("chat cooldown is stored and survives a reload", () => {
  localStorage.clear();

  assert.deepEqual(checkChatRateLimit(10_000), { allowed: true });
  recordChatSend(10_000);

  const limited = checkChatRateLimit(10_500);
  assert.equal(limited.allowed, false);
  if (!limited.allowed) assert.match(limited.message, /try again in 5s/i);

  assert.deepEqual(checkChatRateLimit(15_000), { allowed: true });
  assert.deepEqual(JSON.parse(localStorage.getItem("math_class_chat_send_times") || "[]"), [10_000]);
});

test("chat allows five sends in a minute, then asks the sender to wait", () => {
  localStorage.clear();

  for (let index = 0; index < 5; index += 1) {
    recordChatSend(5_100 * index);
  }

  const limited = checkChatRateLimit(25_500);
  assert.equal(limited.allowed, false);
  if (!limited.allowed) {
    assert.ok(limited.retryInMs > 0);
    assert.match(limited.message, /message limit reached/i);
  }

  assert.deepEqual(checkChatRateLimit(61_001), { allowed: true });
});
