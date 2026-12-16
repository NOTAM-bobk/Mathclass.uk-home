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
  const calls: { url: string; origin: string | null; referer: string | null }[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const request = input instanceof Request ? input : new Request(input);
    calls.push({
      url: request.url,
      origin: request.headers.get("origin"),
      referer: request.headers.get("referer"),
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
