import test from "node:test";
import assert from "node:assert/strict";

import {
  CHAT_HOST,
  CHAT_ORIGIN,
  isAllowedChatSource,
} from "../supabase/functions/polytrack-chat/access.ts";
import worker, { isAllowedChatRequest } from "../worker.js";

test("the chat backend accepts only the poly2 origin or referer", () => {
  assert.equal(CHAT_HOST, "poly2.benlaunches.icu");
  assert.equal(CHAT_ORIGIN, "https://poly2.benlaunches.icu");

  assert.equal(isAllowedChatSource(CHAT_ORIGIN, null), true);
  assert.equal(isAllowedChatSource(null, "https://poly2.benlaunches.icu/"), true);
  assert.equal(isAllowedChatSource(CHAT_ORIGIN, "https://poly2.benlaunches.icu/game/1"), true);

  assert.equal(isAllowedChatSource(null, null), false);
  assert.equal(isAllowedChatSource("", ""), false);
  assert.equal(isAllowedChatSource("null", null), false);
  assert.equal(isAllowedChatSource("https://chat.mathclass.uk", null), false);
  assert.equal(isAllowedChatSource("https://mathclass.uk", null), false);
  assert.equal(isAllowedChatSource("https://poly2.benlaunches.icu.evil.example", null), false);
  assert.equal(isAllowedChatSource("http://poly2.benlaunches.icu", null), false);
  assert.equal(isAllowedChatSource(null, "https://chat.mathclass.uk/"), false);
  assert.equal(isAllowedChatSource(null, "http://poly2.benlaunches.icu/"), false);
  assert.equal(isAllowedChatSource(CHAT_ORIGIN, "https://mathclass.uk/"), false);
});

test("the Worker chat proxy rejects other hosts and origins before calling upstream", async () => {
  const originalFetch = globalThis.fetch;
  const calls: {
    url: string;
    origin: string | null;
    referer: string | null;
    geminiKey: string | null;
  }[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const request = input instanceof Request ? input : new Request(input);
    calls.push({
      url: request.url,
      origin: request.headers.get("origin"),
      referer: request.headers.get("referer"),
      geminiKey: request.headers.get("x-chat-gemini-key"),
    });
    return new Response(JSON.stringify({ ok: true, messages: [] }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  }) as typeof fetch;

  try {
    const rejected = [
      new Request("https://mathclass.uk/api/chat/messages", {
        headers: { Origin: CHAT_ORIGIN },
      }),
      new Request("https://poly2.benlaunches.icu/api/chat/messages", {
        headers: { Origin: "https://mathclass.uk" },
      }),
      new Request("https://poly2.benlaunches.icu/api/chat/messages", {
        headers: { Origin: "https://chat.mathclass.uk" },
      }),
      new Request("https://poly2.benlaunches.icu/api/chat/messages", {
        headers: { Referer: "https://mathclass.uk/" },
      }),
      new Request("https://poly2.benlaunches.icu/api/chat/messages"),
      new Request("https://poly2.benlaunches.icu.evil.example/api/chat/messages", {
        headers: { Origin: CHAT_ORIGIN },
      }),
      new Request("https://poly2.benlaunches.icu/api/chat/messages", {
        headers: { Origin: CHAT_ORIGIN, Referer: "https://mathclass.uk/" },
      }),
    ];

    for (const request of rejected) {
      const response = await worker.fetch(request, {});
      assert.equal(response.status, 403, `${request.url} ${request.headers.get("origin")}`);
      const data = await response.json();
      assert.equal(data.ok, false);
      assert.equal(data.code, "origin_not_allowed");
      assert.equal(response.headers.get("access-control-allow-origin"), null);
    }
    assert.equal(calls.length, 0);

    const preflight = await worker.fetch(
      new Request("https://poly2.benlaunches.icu/api/chat/messages", {
        method: "OPTIONS",
        headers: { Origin: CHAT_ORIGIN, "Access-Control-Request-Method": "POST" },
      }),
      {}
    );
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers.get("access-control-allow-origin"), CHAT_ORIGIN);

    const allowed = await worker.fetch(
      new Request("https://poly2.benlaunches.icu/api/chat/messages?limit=5", {
        headers: { Referer: "https://poly2.benlaunches.icu/" },
      }),
      {}
    );
    assert.equal(allowed.status, 200);
    assert.equal(allowed.headers.get("access-control-allow-origin"), CHAT_ORIGIN);
    assert.equal(calls.length, 1);
    assert.equal(
      calls[0].url,
      "https://efhwczxmqkhceamczhtx.supabase.co/functions/v1/polytrack-chat/messages?limit=5"
    );
    assert.equal(calls[0].referer, "https://poly2.benlaunches.icu/");

    assert.equal(
      isAllowedChatRequest(
        new Request("https://poly2.benlaunches.icu/api/chat/images/12345678", {
          headers: { Origin: CHAT_ORIGIN },
        })
      ),
      true
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("message posts fail closed without a Cloudflare Gemini key and forward it when present", async () => {
  const originalFetch = globalThis.fetch;
  const calls: { url: string; geminiKey: string | null }[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const request = input instanceof Request ? input : new Request(input);
    calls.push({
      url: request.url,
      geminiKey: request.headers.get("x-chat-gemini-key"),
    });
    return new Response(JSON.stringify({ ok: true, message: { id: "m1" } }), {
      status: 201,
      headers: { "content-type": "application/json" },
    });
  }) as typeof fetch;

  const makePost = (headers: Record<string, string> = {}) =>
    new Request("https://poly2.benlaunches.icu/api/chat/messages", {
      method: "POST",
      headers: {
        Origin: CHAT_ORIGIN,
        "Content-Type": "application/json",
        ...headers,
      },
      body: JSON.stringify({ author: "Racer", text: "hello", owner: "test-owner-token-1234" }),
    });

  try {
    const missingEntry = await worker.fetch(makePost(), {});
    assert.equal(missingEntry.status, 503);
    assert.deepEqual(await missingEntry.json(), {
      ok: false,
      error: "Unable to send messages.",
      code: "moderation_unavailable",
    });
    assert.equal(calls.length, 0);

    const blankKey = await worker.fetch(makePost(), { GEMINI_API_KEY: "   " });
    assert.equal(blankKey.status, 503);
    assert.equal(calls.length, 0);

    const allowed = await worker.fetch(makePost({ "x-chat-gemini-key": "browser-tried" }), {
      GEMINI_API_KEY: "cf-gemini-test-key",
    });
    assert.equal(allowed.status, 201);
    assert.equal(allowed.headers.get("access-control-allow-origin"), CHAT_ORIGIN);
    assert.equal(calls.length, 1);
    assert.equal(
      calls[0].url,
      "https://efhwczxmqkhceamczhtx.supabase.co/functions/v1/polytrack-chat/messages"
    );
    assert.equal(calls[0].geminiKey, "cf-gemini-test-key");
  } finally {
    globalThis.fetch = originalFetch;
  }
});
