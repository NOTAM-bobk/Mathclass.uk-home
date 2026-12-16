import test from "node:test";
import assert from "node:assert/strict";
import { invalidateMessages, loadMessagePage } from "./hubApi";

test("older chat history pages send the before cursor and read the page flags", async () => {
  const originalFetch = globalThis.fetch;
  const calls: string[] = [];
  globalThis.fetch = async (input) => {
    const url = String(input);
    calls.push(url);
    if (url.startsWith("/api/chat")) {
      return new Response(
        JSON.stringify({
          ok: true,
          messages: [
            {
              id: "old-1",
              createdAt: "2026-12-15T19:00:00.000Z",
              author: "Racer_1",
              text: "older message",
            },
          ],
          hasMore: true,
          nextCursor: "older_CURSOR-2",
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      );
    }
    return new Response("<!doctype html>", {
      status: 200,
      headers: { "content-type": "text/html" },
    });
  };

  try {
    invalidateMessages();
    const page = await loadMessagePage(100, "page_CURSOR-1");
    assert.equal(calls[0], "/api/chat/messages?limit=100&before=page_CURSOR-1");
    assert.equal(page.messages.length, 1);
    assert.equal(page.messages[0].text, "older message");
    assert.equal(page.hasMore, true);
    assert.equal(page.nextCursor, "older_CURSOR-2");
  } finally {
    globalThis.fetch = originalFetch;
    invalidateMessages();
  }
});

test("a missing page flag means there is no older history", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        ok: true,
        messages: [{ id: "m1", createdAt: "2026-12-15T20:00:00.000Z", author: "Guest", text: "hi" }],
      }),
      { status: 200, headers: { "content-type": "application/json" } }
    );

  try {
    const page = await loadMessagePage(25);
    assert.equal(page.hasMore, false);
    assert.equal(page.nextCursor, "");
    assert.equal(page.messages.length, 1);
  } finally {
    globalThis.fetch = originalFetch;
    invalidateMessages();
  }
});
