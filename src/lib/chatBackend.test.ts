import test from "node:test";
import assert from "node:assert/strict";
import {
  CHAT_PUBLISHABLE_KEY,
  CHAT_SUPABASE_ORIGIN,
  invalidateMessages,
  loadMessages,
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
