import test from "node:test";
import assert from "node:assert/strict";
import {
  CHAT_PUBLISHABLE_KEY,
  CHAT_SUPABASE_ORIGIN,
  ChatSendError,
  invalidateMessages,
  loadMessages,
  sendMessage,
} from "./hubApi";

const IMAGE_ID = "123e4567-e89b-12d3-a456-426614174000";

test("chat reads use the site proxy, then fall back to the Supabase function", async () => {
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; headers: Headers }> = [];
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    calls.push({ url, headers: new Headers(init?.headers) });
    if (url.startsWith("/api/chat")) {
      // A static host that has no proxy answers with the HTML shell.
      return new Response("<!doctype html><html></html>", {
        status: 200,
        headers: { "content-type": "text/html" },
      });
    }
    return new Response(
      JSON.stringify({
        ok: true,
        messages: [
          {
            id: "m1",
            createdAt: "2026-12-15T20:00:00.000Z",
            author: "Racer_130",
            text: "hello",
            image: `/api/chat/images/${IMAGE_ID}`,
          },
        ],
      }),
      { status: 200, headers: { "content-type": "application/json" } }
    );
  };

  try {
    invalidateMessages();
    const messages = await loadMessages(5);
    assert.equal(calls[0].url, "/api/chat/messages?limit=5");
    assert.equal(calls[0].headers.get("apikey"), CHAT_PUBLISHABLE_KEY);
    assert.equal(
      calls[1].url,
      `${CHAT_SUPABASE_ORIGIN}/functions/v1/polytrack-chat/messages?limit=5`
    );
    assert.equal(calls[1].headers.get("apikey"), CHAT_PUBLISHABLE_KEY);
    assert.equal(messages[0].image, `/api/chat/images/${IMAGE_ID}`);

    // The missing proxy is remembered, so the next fresh read goes straight to
    // the Supabase Edge Function.
    invalidateMessages();
    await loadMessages(5);
    assert.equal(calls.length, 3);
    assert.equal(
      calls[2].url,
      `${CHAT_SUPABASE_ORIGIN}/functions/v1/polytrack-chat/messages?limit=5`
    );
  } finally {
    globalThis.fetch = originalFetch;
    invalidateMessages();
  }
});

test("a Gemini moderation block surfaces as a non-retryable ChatSendError", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        ok: false,
        error: "Don't be a naughty boy.",
        code: "message_blocked",
        moderated: true,
      }),
      { status: 422, headers: { "content-type": "application/json" } }
    );

  try {
    await assert.rejects(
      () => sendMessage("Racer_130", "bad message"),
      (error) => {
        assert.ok(error instanceof ChatSendError);
        assert.equal(error.message, "Don't be a naughty boy.");
        assert.equal(error.code, "message_blocked");
        assert.equal(error.status, 422);
        assert.equal(error.moderated, true);
        return true;
      }
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("an unavailable moderator is reported without the naughty wording", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        ok: false,
        error: "The chat can't check messages right now. Please try again in a moment.",
        code: "moderation_unavailable",
      }),
      { status: 503, headers: { "content-type": "application/json" } }
    );

  try {
    await assert.rejects(
      () => sendMessage("Racer_130", "hello"),
      (error) => {
        assert.ok(error instanceof ChatSendError);
        assert.equal(error.message, "Unable to send messages.");
        assert.equal(error.code, "moderation_unavailable");
        assert.equal(error.status, 503);
        assert.equal(error.moderated, false);
        return true;
      }
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
