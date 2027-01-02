import test from "node:test";
import assert from "node:assert/strict";
import worker, { isAllowedPlayerRequest } from "../worker.js";

const POLY = "https://poly2.benlaunches.icu";
const GAMES = "https://games.mathclass.uk";
const FUNCTION_ORIGIN = "https://lcqqynkfmzkbrzipmxxn.supabase.co/functions/v1/polytrack-player";
const PROXY_SECRET = "worker-proxy-secret-for-tests";
const ENV = { PLAYER_PROXY_SECRET: PROXY_SECRET };

test("only the two live site hosts may call the account proxy", () => {
  assert.equal(
    isAllowedPlayerRequest(new Request(`${POLY}/api/account/signup`, { headers: { Origin: POLY } })),
    true
  );
  assert.equal(
    isAllowedPlayerRequest(new Request(`${GAMES}/api/account/login`, { headers: { Origin: GAMES } })),
    true
  );
  assert.equal(
    isAllowedPlayerRequest(
      new Request(`${POLY}/api/account/save/polytrack-050`, { headers: { Referer: `${POLY}/game/polytrack-050` } })
    ),
    true
  );
  assert.equal(
    isAllowedPlayerRequest(
      new Request(`${GAMES}/api/account/account`, { headers: { Origin: GAMES, Referer: `${GAMES}/` } })
    ),
    true
  );

  const rejected = [
    new Request("https://mathclass.uk/api/account/signup", { headers: { Origin: "https://mathclass.uk" } }),
    new Request(`${POLY}.evil.example/api/account/signup`, { headers: { Origin: POLY } }),
    new Request(`${POLY}/api/account/signup`),
    new Request(`${POLY}/api/account/signup`, { headers: { Origin: "http://poly2.benlaunches.icu" } }),
    new Request(`${POLY}/api/account/signup`, { headers: { Origin: GAMES } }),
    new Request(`${POLY}/api/account/signup`, { headers: { Origin: POLY, Referer: `${GAMES}/` } }),
    new Request(`${GAMES}/api/account/signup`, { headers: { Referer: `${POLY}/` } }),
    new Request(`${POLY}/api/account/signup`, { headers: { Origin: "null" } }),
  ];
  for (const request of rejected) {
    assert.equal(isAllowedPlayerRequest(request), false, `${request.url} ${request.headers.get("origin")}`);
  }
});

test("the Worker account proxy rejects other hosts and origins before calling upstream", async () => {
  const originalFetch = globalThis.fetch;
  const calls: { url: string; method: string; headers: Headers; body: string }[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const request = input instanceof Request ? input : new Request(input, init);
    const body =
      request.method === "GET" || request.method === "HEAD" ? "" : await request.clone().text();
    calls.push({ url: request.url, method: request.method, headers: new Headers(request.headers), body });
    return new Response(JSON.stringify({ ok: true, token: "x" }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  }) as typeof fetch;

  try {
    const rejected = [
      new Request("https://mathclass.uk/api/account/signup", {
        method: "POST",
        headers: { Origin: POLY, "Content-Type": "application/json" },
        body: "{}",
      }),
      new Request(`${GAMES}/api/account/signup`, {
        method: "POST",
        headers: { Origin: POLY, "Content-Type": "application/json" },
        body: "{}",
      }),
      new Request(`${POLY}/api/account/signup`, {
        method: "POST",
        headers: { Origin: "https://evil.example", "Content-Type": "application/json" },
        body: "{}",
      }),
      new Request(`${POLY}/api/account/signup`, { method: "POST", body: "{}" }),
      new Request(`${POLY}.evil.example/api/account/signup`, {
        headers: { Origin: `${POLY}.evil.example` },
      }),
    ];
    for (const request of rejected) {
      const response = await worker.fetch(request, ENV);
      assert.equal(response.status, 403, request.url);
      assert.equal(response.headers.get("access-control-allow-origin"), null);
      const data = await response.json();
      assert.equal(data.ok, false);
      assert.equal(data.code, "origin_not_allowed");
    }
    assert.equal(calls.length, 0);

    const preflight = await worker.fetch(
      new Request(`${POLY}/api/account/signup`, {
        method: "OPTIONS",
        headers: { Origin: POLY, "Access-Control-Request-Method": "POST" },
      }),
      ENV
    );
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers.get("access-control-allow-origin"), POLY);
    assert.equal((preflight.headers.get("access-control-allow-methods") || "").includes("DELETE"), true);
    assert.equal(calls.length, 0);

    // A client that tries to choose its own proxy secret or IP gets neither:
    // the Worker overwrites both headers with its own secret and real address.
    const allowed = await worker.fetch(
      new Request(`${GAMES}/api/account/signup?ref=menu`, {
        method: "POST",
        headers: {
          Origin: GAMES,
          "Content-Type": "application/json",
          "cf-connecting-ip": "203.0.113.9",
          "x-player-ip": "1.2.3.4",
          "x-player-proxy": "forged-secret",
          apikey: "public-key",
        },
        body: JSON.stringify({ username: "Racer_7", password: "supersecret1" }),
      }),
      ENV
    );
    assert.equal(allowed.status, 200);
    assert.equal(allowed.headers.get("access-control-allow-origin"), GAMES);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, `${FUNCTION_ORIGIN}/signup?ref=menu`);
    assert.equal(calls[0].method, "POST");
    assert.equal(calls[0].headers.get("x-player-proxy"), PROXY_SECRET);
    assert.equal(calls[0].headers.get("x-player-ip"), "203.0.113.9");
    assert.equal(calls[0].headers.get("origin"), GAMES);
    assert.equal(calls[0].headers.get("apikey"), "public-key");
    assert.equal(calls[0].body, JSON.stringify({ username: "Racer_7", password: "supersecret1" }));

    await worker.fetch(
      new Request(`${POLY}/api/account/save/polytrack-050`, {
        method: "PUT",
        headers: { Origin: POLY, "Content-Type": "application/json", Authorization: "Bearer abc" },
        body: JSON.stringify({ data: { level: "2" } }),
      }),
      ENV
    );
    assert.equal(calls.length, 2);
    assert.equal(calls[1].url, `${FUNCTION_ORIGIN}/save/polytrack-050`);
    assert.equal(calls[1].method, "PUT");
    assert.equal(calls[1].headers.get("authorization"), "Bearer abc");
    assert.equal(calls[1].headers.get("x-player-proxy"), PROXY_SECRET);
    assert.equal(calls[1].body, JSON.stringify({ data: { level: "2" } }));
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("the Worker refuses account calls when its proxy secret is not set", async () => {
  const originalFetch = globalThis.fetch;
  let fetched = 0;
  globalThis.fetch = (async () => {
    fetched += 1;
    return new Response("{}", { status: 200 });
  }) as typeof fetch;
  try {
    for (const env of [{}, { PLAYER_PROXY_SECRET: "   " }]) {
      const response = await worker.fetch(
        new Request(`${POLY}/api/account/login`, {
          method: "POST",
          headers: { Origin: POLY, "Content-Type": "application/json" },
          body: "{}",
        }),
        env
      );
      assert.equal(response.status, 503);
      assert.equal(response.headers.get("access-control-allow-origin"), POLY);
      const data = await response.json();
      assert.equal(data.ok, false);
      assert.equal(data.code, "player_proxy_unconfigured");
    }
    assert.equal(fetched, 0);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("the Worker answers 502 when the account service cannot be reached", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () => {
    throw new Error("offline");
  }) as typeof fetch;
  try {
    const response = await worker.fetch(
      new Request(`${POLY}/api/account/login`, {
        method: "POST",
        headers: { Origin: POLY, "Content-Type": "application/json" },
        body: "{}",
      }),
      ENV
    );
    assert.equal(response.status, 502);
    assert.equal(response.headers.get("access-control-allow-origin"), POLY);
    const data = await response.json();
    assert.equal(data.ok, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("the removed chat and GIF routes answer 404 JSON", async () => {
  for (const path of ["/api/chat/messages", "/api/gifs", "/api/media/gifs", "/api/media/gif"]) {
    const response = await worker.fetch(
      new Request(`${POLY}${path}`, { headers: { Origin: POLY } }),
      ENV
    );
    assert.equal(response.status, 404, path);
    const data = await response.json();
    assert.equal(data.ok, false);
  }
});
