import test from "node:test";
import assert from "node:assert/strict";
import {
  applyGameSave,
  beginGameSaveSession,
  canSaveGame,
  captureGameSave,
  restoreGameSave,
} from "./gameSave";

function installBrowser(initial: Record<string, string> = {}) {
  const store = new Map(Object.entries(initial));
  const storage = {
    get length() {
      return store.size;
    },
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => store.clear(),
  };
  (globalThis as { window?: unknown }).window = {
    location: { origin: "https://games.mathclass.uk", href: "https://games.mathclass.uk/" },
    localStorage: storage,
  };
  (globalThis as { localStorage?: unknown }).localStorage = storage;
  return store;
}

test("captureGameSave copies only the keys the game changed and never hub keys", () => {
  const store = installBrowser({
    polytrack_theme: "dark",
    math_class_lock: "1",
    unrelated_old_key: "keep me",
  });
  beginGameSaveSession("save-test-1");
  store.set("level", "4");
  store.set("best", "1200");
  store.set("polytrack_player_account", '{"username":"x","token":"y"}');

  const result = captureGameSave("save-test-1");
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.deepEqual(result.items, { level: "4", best: "1200" });
  assert.equal(result.keys, 2);

  const slot = JSON.parse(store.get("polytrack_game_save:save-test-1") || "{}");
  assert.deepEqual(slot.items, { level: "4", best: "1200" });
});

test("captureGameSave reports an empty save when the game wrote nothing", () => {
  installBrowser({ polytrack_theme: "dark" });
  beginGameSaveSession("save-test-2");
  const result = captureGameSave("save-test-2");
  assert.deepEqual(result, { ok: false, reason: "empty" });
});

test("keys saved before stay in the slot when the next visit does not change them", () => {
  const store = installBrowser();
  beginGameSaveSession("save-test-3");
  store.set("coins", "50");
  assert.equal(captureGameSave("save-test-3").ok, true);

  // Next visit: the restored value is unchanged, but it still belongs to the game.
  beginGameSaveSession("save-test-3");
  store.set("new_key", "unlocked");
  const result = captureGameSave("save-test-3");
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.deepEqual(result.items, { coins: "50", new_key: "unlocked" });
});

test("applyGameSave with replace swaps the old save for the cloud copy and filters hub keys", () => {
  const store = installBrowser();
  beginGameSaveSession("save-test-4");
  store.set("old_progress", "3");
  assert.equal(captureGameSave("save-test-4").ok, true);

  const applied = applyGameSave(
    "save-test-4",
    { cloud_progress: "9", polytrack_theme: "light", math_class_lock: "x" },
    { replace: true, savedAt: 1234 }
  );
  assert.equal(applied, true);
  assert.equal(store.get("cloud_progress"), "9");
  assert.equal(store.get("old_progress"), undefined);
  assert.equal(store.get("polytrack_theme"), undefined);
  assert.equal(store.get("math_class_lock"), undefined);

  const slot = JSON.parse(store.get("polytrack_game_save:save-test-4") || "{}");
  assert.deepEqual(slot.items, { cloud_progress: "9" });
  assert.equal(slot.savedAt, 1234);
  const owned = JSON.parse(store.get("polytrack_game_keys:save-test-4") || "[]");
  assert.deepEqual(owned, ["cloud_progress"]);
});

test("restoreGameSave puts the cloud copy back for the game to read", () => {
  const store = installBrowser();
  beginGameSaveSession("save-test-5");
  assert.equal(applyGameSave("save-test-5", { level: "7" }, { savedAt: 99 }), true);
  store.delete("level");
  store.delete("polytrack_game_save:save-test-5");

  // A fresh visit still finds the copy: restore reads the local slot.
  store.set(
    "polytrack_game_save:save-test-5",
    JSON.stringify({ version: 1, savedAt: 99, items: { level: "7" } })
  );
  const restored = restoreGameSave("save-test-5");
  assert.deepEqual(restored, { ok: true, keys: 1, savedAt: 99 });
  assert.equal(store.get("level"), "7");
});

test("applyGameSave does nothing for an empty or hub-only save", () => {
  const store = installBrowser();
  assert.equal(applyGameSave("save-test-6", {}), false);
  assert.equal(applyGameSave("save-test-6", { polytrack_theme: "dark", math_class_x: "1" }), false);
  assert.equal(store.size, 0);
});

test("canSaveGame accepts only pages on this site", () => {
  installBrowser();
  assert.equal(canSaveGame("/games/2048.html"), true);
  assert.equal(canSaveGame("https://games.mathclass.uk/games/slope.html"), true);
  assert.equal(canSaveGame("https://example.com/game.html"), false);
  assert.equal(canSaveGame("http://games.mathclass.uk/games/slope.html"), false);
});
