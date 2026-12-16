import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  BLOCKED_WORD_LIST_URL,
  resetBlockedWordListCache,
  serverBlockedWordReason,
} from "../supabase/functions/polytrack-chat/blockedWords.ts";

const LIST_SOURCE = "# note\nsawyer\nsebastian\nporn\n";

function textResponse(body = LIST_SOURCE, status = 200) {
  return new Response(body, { status, headers: { "content-type": "text/plain" } });
}

test.beforeEach(() => {
  resetBlockedWordListCache();
});

test("the chat server loads the blocked list from the live site root", async () => {
  assert.equal(BLOCKED_WORD_LIST_URL, "https://poly2.benlaunches.icu/chatblockedwordlist.txt");
  const calls = [];
  const result = await serverBlockedWordReason(
    { text: "hey sawyer", author: "Racer" },
    {
      fetchImpl: async (url, init) => {
        calls.push({ url: String(url), cache: init?.cache });
        return textResponse();
      },
    }
  );
  assert.equal(result, "blocked");
  assert.deepEqual(calls, [{ url: BLOCKED_WORD_LIST_URL, cache: "no-store" }]);
});

test("the server rejects blocked words in the name or text, including lookalikes", async () => {
  const options = { fetchImpl: async () => textResponse() };
  const cases = [
    { author: "Racer", text: "hey sawyer" },
    { author: "Sawyer", text: "hello" },
    { author: "Racer", text: "s.a.w.y.e.r" },
    { author: "Racer", text: "seb4stian" },
    { author: "Racer", text: "p0rn" },
  ];
  for (const input of cases) {
    assert.equal(await serverBlockedWordReason(input, options), "blocked", JSON.stringify(input));
  }
  assert.equal(
    await serverBlockedWordReason({ author: "Racer", text: "hey racer" }, options),
    null
  );
});

test("the server fails closed when the list cannot be loaded or is not a list", async () => {
  const offline = await serverBlockedWordReason(
    { author: "Racer", text: "hello" },
    {
      fetchImpl: async () => {
        throw new Error("offline");
      },
    }
  );
  assert.equal(offline, "unavailable");

  resetBlockedWordListCache();
  const serverError = await serverBlockedWordReason(
    { author: "Racer", text: "hello" },
    { fetchImpl: async () => textResponse("nope", 503) }
  );
  assert.equal(serverError, "unavailable");

  resetBlockedWordListCache();
  const htmlFallback = await serverBlockedWordReason(
    { author: "Racer", text: "hello" },
    { fetchImpl: async () => textResponse("<!doctype html><html></html>") }
  );
  assert.equal(htmlFallback, "unavailable");

  resetBlockedWordListCache();
  const emptyList = await serverBlockedWordReason(
    { author: "Racer", text: "hello" },
    { fetchImpl: async () => textResponse("# only comments\n") }
  );
  assert.equal(emptyList, "unavailable");
});

test("the server caches the list and keeps the last good copy when a refresh fails", async () => {
  let now = 1_000;
  let calls = 0;
  let fail = false;
  const fetchImpl = async () => {
    calls += 1;
    if (fail) throw new Error("offline");
    return textResponse();
  };
  const options = () => ({ fetchImpl, now: () => now });

  assert.equal(
    await serverBlockedWordReason({ author: "Racer", text: "hey sawyer" }, options()),
    "blocked"
  );
  assert.equal(
    await serverBlockedWordReason({ author: "Racer", text: "hello" }, options()),
    null
  );
  assert.equal(calls, 1);

  now += 120_000;
  fail = true;
  assert.equal(
    await serverBlockedWordReason({ author: "Racer", text: "hey sawyer" }, options()),
    "blocked"
  );
  assert.equal(calls, 2);

  fail = false;
  assert.equal(
    await serverBlockedWordReason({ author: "Racer", text: "hello" }, options()),
    null
  );
  assert.equal(calls, 3);
});

test("the server rejects a word from the repository's real blocked list", async () => {
  const source = fs.readFileSync(path.resolve(process.cwd(), "chatblockedwordlist.txt"), "utf8");
  const result = await serverBlockedWordReason(
    { author: "Racer", text: "hey s.a.w.y.e.r" },
    { fetchImpl: async () => textResponse(source) }
  );
  assert.equal(result, "blocked");
});
