import test from "node:test";
import assert from "node:assert/strict";
import {
  FAKE_LIKES_MAX,
  FAKE_LIKES_MIN,
  FAKE_PLAYS_MAX,
  FAKE_PLAYS_MIN,
  fakeLikes,
  fakePlays,
} from "./fakePlays";
import { formatPlays } from "./playCounts";

test("fake plays stay between a few hundred and a few thousand", () => {
  for (const id of ["game-chess", "hf-baldis-basics", "hf-krunker", "cdn-smash-karts", "polytrack-050"]) {
    const count = fakePlays(id);
    assert.ok(Number.isInteger(count));
    assert.ok(count >= FAKE_PLAYS_MIN && count <= FAKE_PLAYS_MAX, `${id} -> ${count}`);
  }
});

test("fake plays are stable for the same game id", () => {
  assert.equal(fakePlays("game-chess"), fakePlays("game-chess"));
  assert.notEqual(fakePlays("game-chess"), fakePlays("game-chess-2"));
});

test("fake plays fit the compact play pill", () => {
  assert.match(formatPlays(fakePlays("hf-krunker")), /^\d+(\.\d)?k?$/);
});

test("fake likes stay in range, are stable and differ from fake plays", () => {
  for (const id of ["game-chess", "hf-baldis-basics", "hf-krunker", "cdn-smash-karts", "polytrack-050"]) {
    const likes = fakeLikes(id);
    assert.ok(Number.isInteger(likes));
    assert.ok(likes >= FAKE_LIKES_MIN && likes <= FAKE_LIKES_MAX, `${id} -> ${likes}`);
    assert.equal(fakeLikes(id), likes);
    assert.notEqual(fakeLikes(id), fakePlays(id));
    assert.match(formatPlays(likes), /^\d+(\.\d)?k?$/);
  }
});
