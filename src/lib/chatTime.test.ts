import test from "node:test";
import assert from "node:assert/strict";
import { chatTimeMs, normalizeChatTime } from "./chatTime";

test("a timestamp with a zone keeps its instant", () => {
  assert.equal(normalizeChatTime("2026-12-09T01:23:45.000Z"), "2026-12-09T01:23:45.000Z");
  assert.equal(normalizeChatTime("2026-12-09T01:23:45+02:00"), "2026-12-09T01:23:45+02:00");
});

test("a bare database timestamp is read as UTC, not local time", () => {
  assert.equal(normalizeChatTime("2026-12-09 01:23:45"), "2026-12-09T01:23:45Z");
  assert.equal(normalizeChatTime("2026-12-09T01:23:45"), "2026-12-09T01:23:45Z");
  assert.equal(
    chatTimeMs("2026-12-09 01:23:45"),
    chatTimeMs("2026-12-09T01:23:45Z"),
    "both strings name the same moment"
  );
});

test("a value that is not a time gives no milliseconds", () => {
  assert.equal(Number.isNaN(chatTimeMs("")), true);
  assert.equal(Number.isNaN(chatTimeMs(null)), true);
  assert.equal(Number.isNaN(chatTimeMs("not a time")), true);
});
