// The page saves a downloaded pack into the cache the root worker reads. When
// the two names drift apart, every saved game stays unplayable offline with no
// error to show for it, so pin both to one value.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { GAME_PACK_CACHE } from "../src/lib/gamePacks";

const swSource = fs.readFileSync(path.resolve(process.cwd(), "sw.js"), "utf8");
const workerName = /const GAME_PACK_CACHE = "([^"]+)"/.exec(swSource)?.[1];

test("the pack cache name in sw.js matches the one the page writes to", () => {
  assert.ok(workerName, "sw.js must declare GAME_PACK_CACHE");
  assert.equal(workerName, GAME_PACK_CACHE);
});

test("sw.js never answers a failed load with a cached offline page", () => {
  // The failure page is built per request and never stored, so a device cannot
  // get stuck on it after one dropped connection.
  assert.equal(/cache\.put\([^)]*offlinePage|put\(request, (await )?offlinePage/.test(swSource), false);
});
