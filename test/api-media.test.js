const assert = require("node:assert/strict");
const test = require("node:test");
const handler = require("../api/media/[type].js");

function mockResponse() {
  return {
    headers: {},
    statusCode: 200,
    setHeader(name, value) {
      this.headers[name] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    send(value) {
      this.body = value;
      return this;
    },
    json(value) {
      this.body = value;
      return this;
    },
    end() {
      return this;
    },
  };
}

test("media route no longer serves avatar proxies", async () => {
  const res = mockResponse();
  await handler(
    {
      method: "GET",
      query: { type: "avatar" },
      headers: { host: "mathclass.uk" },
      url: "/api/media/avatar?seed=Racer&style=bottts",
    },
    res,
  );

  assert.equal(res.statusCode, 404);
  assert.equal(res.body.ok, false);
});

test("media route preserves the cover proxy behavior", async () => {
  const originalFetch = global.fetch;
  const target = "https://example.com/game";
  let requestedUrl;
  global.fetch = async (url) => {
    requestedUrl = url;
    return {
      ok: true,
      headers: { get: () => "image/webp" },
      arrayBuffer: async () => Uint8Array.from([1, 2, 3]).buffer,
    };
  };

  try {
    const res = mockResponse();
    await handler(
      {
        method: "GET",
        query: { type: "cover" },
        url: `/api/media/cover?url=${encodeURIComponent(target)}`,
      },
      res,
    );

    assert.equal(requestedUrl, `https://image.thum.io/get/width/800/crop/800/${target}`);
    assert.equal(res.statusCode, 200);
    assert.equal(res.headers["Content-Type"], "image/webp");
    assert.deepEqual(res.body, Buffer.from([1, 2, 3]));
  } finally {
    global.fetch = originalFetch;
  }
});

test("media route no longer serves the old chat GIF routes", async () => {
  for (const type of ["gifs", "gif"]) {
    const res = mockResponse();
    await handler(
      {
        method: "GET",
        query: { type },
        url: `/api/media/${type}`,
      },
      res,
    );
    assert.equal(res.statusCode, 404);
    assert.equal(res.body.ok, false);
  }
});

test("media route brings the publisher page behind a FreeToGame launch", async () => {
  const originalFetch = global.fetch;
  let requestedUrl;
  global.fetch = async (url) => {
    requestedUrl = String(url);
    return {
      ok: true,
      status: 200,
      url: "https://www.elvenar.com/",
      headers: { get: () => "text/html; charset=utf-8" },
      text: async () => "<!doctype html><html><head><title>Elvenar</title></head><body>play</body></html>",
    };
  };

  try {
    const res = mockResponse();
    await handler(
      {
        method: "GET",
        query: { type: "ftg", slug: "elvenar" },
        url: "/api/media/ftg?slug=elvenar",
      },
      res,
    );

    assert.equal(requestedUrl, "https://www.freetogame.com/open/elvenar");
    assert.equal(res.statusCode, 200);
    assert.equal(res.headers["Content-Type"], "text/html; charset=utf-8");
    assert.equal(res.body.includes('<base href="https://www.elvenar.com/">'), true);
    assert.equal(res.headers["Content-Security-Policy"].startsWith("sandbox"), true);
  } finally {
    global.fetch = originalFetch;
  }
});

