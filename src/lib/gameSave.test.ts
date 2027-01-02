import test from "node:test";
import assert from "node:assert/strict";
import {
  applyGameSave,
  beginGameSaveSession,
  canSaveGame,
  captureGameSave,
  readGameSave,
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
  store.set("polytrack_v4_prod_user_0", '{"track":1}');
  store.set("polytrack_player_account", '{"username":"x","token":"y"}');
  store.set("polytrack_play_stats", "{}");

  const result = captureGameSave("save-test-1");
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.deepEqual(result.items, {
    level: "4",
    best: "1200",
    polytrack_v4_prod_user_0: '{"track":1}',
  });
  assert.equal(result.keys, 3);

  const slot = JSON.parse(store.get("polytrack_game_save:save-test-1") || "{}");
  assert.deepEqual(slot.items, {
    level: "4",
    best: "1200",
    polytrack_v4_prod_user_0: '{"track":1}',
  });
});

test("game keys that start with polytrack_ are saved while real hub keys are dropped", () => {
  const store = installBrowser();
  beginGameSaveSession("save-polytrack");
  store.set("polytrack_v4_prod_migrated", "true");
  store.set("polytrack_v4_prod_user_0", '{"track":"x"}');
  store.set("polytrack_v3_settings", "{}");
  store.set("polytrack_bloons_td4_progress_backup", "{}");
  store.set("polytrack_play_stats", "{}");
  store.set("polytrack_theme", "light");
  store.set("polytrack_player_account", "{}");
  store.set("math_class_lock", "x");

  const result = captureGameSave("save-polytrack");
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.deepEqual(Object.keys(result.items).sort(), [
    "polytrack_bloons_td4_progress_backup",
    "polytrack_v3_settings",
    "polytrack_v4_prod_migrated",
    "polytrack_v4_prod_user_0",
  ]);

  const applied = applyGameSave(
    "save-polytrack",
    {
      ...result.items,
      polytrack_v4_prod_user_0: "new",
      polytrack_play_stats: "x",
      polytrack_player_account: "x",
      "polytrack_game_save:save-polytrack": "x",
    },
    { replace: true }
  );
  assert.equal(applied, true);
  assert.equal(store.get("polytrack_v4_prod_user_0"), "new");
  assert.equal(store.get("polytrack_v3_settings"), "{}");
  // Hub keys already on the device stay untouched and never enter the save.
  assert.equal(store.get("polytrack_play_stats"), "{}");
  const slot = JSON.parse(store.get("polytrack_game_save:save-polytrack") || "{}");
  assert.equal(slot.items.polytrack_play_stats, undefined);
  assert.equal(slot.items.polytrack_player_account, undefined);
  assert.equal(slot.items["polytrack_game_save:save-polytrack"], undefined);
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
  assert.deepEqual(readGameSave("save-test-5")?.items, { level: "7" });
  assert.equal(readGameSave("save-test-5")?.savedAt, 99);
  const restored = restoreGameSave("save-test-5");
  assert.deepEqual(restored, { ok: true, keys: 1, savedAt: 99 });
  assert.equal(store.get("level"), "7");
});

test("applyGameSave does nothing for an empty or hub-only save", () => {
  const store = installBrowser();
  assert.equal(applyGameSave("save-test-6", {}), false);
  assert.equal(applyGameSave("save-test-6", { polytrack_theme: "dark", math_class_lock: "1" }), false);
  assert.equal(store.size, 0);
});

test("canSaveGame accepts only pages on this site", () => {
  installBrowser();
  assert.equal(canSaveGame("/games/2048.html"), true);
  assert.equal(canSaveGame("https://games.mathclass.uk/games/slope.html"), true);
  assert.equal(canSaveGame("https://example.com/game.html"), false);
  assert.equal(canSaveGame("http://games.mathclass.uk/games/slope.html"), false);
});
