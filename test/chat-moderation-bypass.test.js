import test from "node:test";
import assert from "node:assert/strict";
import {
  MODERATION_BYPASS_CODE,
  hasModerationBypassCode,
  stripModerationBypassCode,
} from "../supabase/functions/polytrack-chat/moderationBypass.ts";
import { hardBlockReason, moderateMessage } from "../supabase/functions/polytrack-chat/moderation.ts";
import { serverBlockedWordReason } from "../supabase/functions/polytrack-chat/blockedWords.ts";

test("the bypass code is /0311/ with both slashes", () => {
  assert.equal(MODERATION_BYPASS_CODE, "/0311/");
  assert.equal(hasModerationBypassCode("hello /0311/ world"), true);
  assert.equal(hasModerationBypassCode("hello 0311 world"), false);
  assert.equal(hasModerationBypassCode("hello 0311/ world"), false);
  assert.equal(hasModerationBypassCode("hello /0311 world"), false);
});

test("the bypass code is removed and the spaces it leaves are tidied", () => {
  assert.equal(stripModerationBypassCode("hello /0311/ world"), "hello world");
  assert.equal(stripModerationBypassCode("hello/0311/world"), "hello world");
  assert.equal(stripModerationBypassCode("/0311/ hello"), "hello");
  assert.equal(stripModerationBypassCode("hello /0311/"), "hello");
  assert.equal(stripModerationBypassCode("a /0311/ b /0311/ c"), "a b c");
  assert.equal(stripModerationBypassCode("no code here"), "no code here");
  assert.equal(stripModerationBypassCode("/0311/"), "");
});

test("a message with the bypass code skips the hard-block screen and Gemini", async () => {
  const text = "I have a gun /0311/ hello";
  assert.equal(hardBlockReason(text), "guns");
  let called = false;
  const result = await moderateMessage({
    apiKey: "test-gemini-key",
    text,
    fetchImpl: async () => {
      called = true;
      throw new Error("Gemini must not be called");
    },
  });
  assert.equal(called, false);
  assert.deepEqual(result, { allowed: true, reason: "bypass_code" });
});

test("a bypass message is allowed even when no Gemini key is set", async () => {
  const result = await moderateMessage({
    apiKey: "",
    text: "hello /0311/ there",
  });
  assert.deepEqual(result, { allowed: true, reason: "bypass_code" });
});

test("a message with the bypass code skips the server blocked word check", async () => {
  let fetched = false;
  const result = await serverBlockedWordReason(
    { author: "Racer", text: "hey sawyer /0311/" },
    {
      fetchImpl: async () => {
        fetched = true;
        return new Response("sawyer\n", { status: 200 });
      },
    }
  );
  assert.equal(result, null);
  assert.equal(fetched, false);
});
