import test from "node:test";
import assert from "node:assert/strict";
import {
  ACCOUNT_CHANGE_EVENT,
  ACCOUNT_PUBLISHABLE_KEY,
  ACCOUNT_STORAGE_KEY,
  ACCOUNT_TOUCH_STORAGE_KEY,
  AccountError,
  deleteAccount,
  loadAccount,
  loadCloudSave,
  rememberCloudSave,
  resetAccountSaveCache,
  saveFingerprint,
  signInAccount,
  signOutAccount,
  signUpAccount,
  storeCloudSave,
  subscribeAccount,
  touchAccount,
  validatePassword,
  validateUsername,
} from "./account";

const TOKEN = "A".repeat(43);

function installStorage(initial: Record<string, string> = {}) {
  const store = new Map(Object.entries(initial));
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  };
  (globalThis as { window?: unknown }).window = new EventTarget();
  return store;
}

function seedAccount(username = "Racer_7") {
  localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify({ username, token: TOKEN }));
}

type Call = { url: string; init: RequestInit };

function mockFetch(handler: (url: string, init: RequestInit) => Response | Promise<Response>) {
  const calls: Call[] = [];
  globalThis.fetch = (async (input: unknown, init: RequestInit = {}) => {
    const url = String(input);
    calls.push({ url, init });
    return handler(url, init);
  }) as typeof fetch;
  return calls;
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

test("username and password rules match the backend wording", () => {
  assert.equal(validateUsername("  "), "Enter a username.");
  assert.equal(validateUsername("ab"), "Use 3 to 20 letters, numbers or underscores for the username.");
  assert.equal(validateUsername("bad name"), "Use 3 to 20 letters, numbers or underscores for the username.");
  assert.equal(validateUsername("a".repeat(21)), "Use 3 to 20 letters, numbers or underscores for the username.");
  assert.equal(validateUsername("Racer_7"), "");

  assert.equal(validatePassword("", "racer_7"), "Enter a password.");
  assert.equal(validatePassword("short", "racer_7"), "Use at least 8 characters for the password.");
  assert.equal(validatePassword("longenough1", "racer_7"), "");
  assert.equal(validatePassword("RACER_77", "racer_77"), "Choose a password that is not your username.");
  assert.equal(validatePassword("x".repeat(129), "racer_7"), "Use 128 characters or fewer for the password.");
});

test("signUpAccount checks the input, posts to /signup, stores the session and fires an event", async () => {
  installStorage();
  resetAccountSaveCache();
  let events = 0;
  const unsubscribe = subscribeAccount(() => {
    events += 1;
  });
  const calls = mockFetch(() => json({ ok: true, username: "Racer_7", token: TOKEN }, 201));

  await assert.rejects(
    () => signUpAccount("ab", "supersecret1"),
    (error: unknown) => error instanceof AccountError && error.code === "invalid_input"
  );
  assert.equal(calls.length, 0);

  const session = await signUpAccount(" Racer_7 ", "supersecret1");
  assert.deepEqual(session, { username: "Racer_7", token: TOKEN });
  assert.deepEqual(loadAccount(), session);
  assert.equal(events, 1);
  // Signing up already marked the account active, so the daily check waits.
  assert.equal(JSON.parse(localStorage.getItem(ACCOUNT_TOUCH_STORAGE_KEY) || "{}").token, TOKEN);
  assert.equal(await touchAccount(), false);
  assert.equal(calls.length, 1);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "/api/account/signup");
  assert.equal(calls[0].init.method, "POST");
  assert.equal((calls[0].init.headers as Headers).get("apikey"), ACCOUNT_PUBLISHABLE_KEY);
  assert.equal((calls[0].init.headers as Headers).get("authorization"), null);
  assert.deepEqual(JSON.parse(String(calls[0].init.body)), {
    username: "Racer_7",
    password: "supersecret1",
  });
  unsubscribe();
});

test("signInAccount passes server errors through and signOutAccount clears the session", async () => {
  installStorage();
  resetAccountSaveCache();
  mockFetch(() => json({ ok: false, error: "Wrong username or password.", code: "invalid_credentials" }, 401));
  await assert.rejects(
    () => signInAccount("Racer_7", "wrongpassword"),
    (error: unknown) =>
      error instanceof AccountError &&
      error.status === 401 &&
      error.code === "invalid_credentials" &&
      error.message === "Wrong username or password."
  );
  assert.equal(loadAccount(), null);

  seedAccount();
  resetAccountSaveCache();
  const calls = mockFetch(() => json({ ok: true }));
  await signOutAccount();
  assert.equal(loadAccount(), null);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "/api/account/logout");
  assert.equal((calls[0].init.headers as Headers).get("authorization"), `Bearer ${TOKEN}`);
  assert.equal(calls[0].init.keepalive, true);
});

test("a stored session with a bad token is ignored", () => {
  installStorage({ [ACCOUNT_STORAGE_KEY]: JSON.stringify({ username: "Racer_7", token: "too-short" }) });
  assert.equal(loadAccount(), null);
  installStorage({ [ACCOUNT_STORAGE_KEY]: "{not json" });
  assert.equal(loadAccount(), null);
});

test("cloud saves drop hub keys, skip unchanged data and write once per change", async () => {
  installStorage();
  resetAccountSaveCache();
  mockFetch(() => json({ ok: true }));
  assert.equal(await storeCloudSave("game-2048", { best: "4096" }), "skipped");
  assert.equal(await loadCloudSave("game-2048"), null);

  seedAccount();
  resetAccountSaveCache();
  const calls = mockFetch((_url, init) =>
    json({ ok: true, unchanged: init.method !== "PUT" && false })
  );

  // A save read sets the starting point, so closing the game untouched sends nothing.
  rememberCloudSave("game-2048", { best: "4096", theme: "dark", polytrack_theme: "dark" });
  assert.equal(await storeCloudSave("game-2048", { theme: "dark", best: "4096" }), "unchanged");
  assert.equal(calls.length, 0);

  const changed = await storeCloudSave("game-2048", {
    best: "8192",
    theme: "dark",
    polytrack_theme: "dark",
    math_class_lock: "secret",
  });
  assert.equal(changed, "saved");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "/api/account/save/game-2048");
  assert.equal(calls[0].init.method, "PUT");
  assert.deepEqual(JSON.parse(String(calls[0].init.body)), {
    data: { best: "8192", theme: "dark" },
  });
  assert.equal((calls[0].init.headers as Headers).get("authorization"), `Bearer ${TOKEN}`);

  // The same keys in a different order are still the same save.
  assert.equal(await storeCloudSave("game-2048", { theme: "dark", best: "8192" }), "unchanged");
  assert.equal(calls.length, 1);

  // Only hub keys is the same as nothing to save.
  assert.equal(await storeCloudSave("game-2048", { polytrack_theme: "dark" }), "skipped");
  assert.equal(calls.length, 1);
  assert.equal(saveFingerprint({ a: "1", b: "2" }), saveFingerprint({ b: "2", a: "1" }));
});

test("loadCloudSave returns the clean save and a 401 session end clears the account", async () => {
  installStorage();
  seedAccount();
  resetAccountSaveCache();
  mockFetch(() =>
    json({
      ok: true,
      save: {
        data: { score: "120", polytrack_theme: "dark", math_class_lock: "x" },
        updatedAt: "2027-01-02T00:00:00.000Z",
      },
    })
  );
  const save = await loadCloudSave("game-2048");
  assert.deepEqual(save, { data: { score: "120" }, updatedAt: "2027-01-02T00:00:00.000Z" });

  mockFetch(() => json({ ok: false, error: "Your sign-in has ended. Sign in again.", code: "session_expired" }, 401));
  await assert.rejects(
    () => loadCloudSave("game-2048"),
    (error: unknown) => error instanceof AccountError && error.code === "session_expired"
  );
  assert.equal(loadAccount(), null);

  // With the session gone, a save request sends nothing.
  let called = false;
  globalThis.fetch = (async () => {
    called = true;
    return json({ ok: true });
  }) as typeof fetch;
  assert.equal(await storeCloudSave("game-2048", { score: "121" }), "skipped");
  assert.equal(called, false);
});

test("storeCloudSave forgets the session when the server says it ended", async () => {
  installStorage();
  seedAccount();
  resetAccountSaveCache();
  mockFetch(() => json({ ok: false, error: "Your sign-in has ended. Sign in again.", code: "session_expired" }, 401));
  await assert.rejects(
    () => storeCloudSave("game-2048", { score: "120" }),
    (error: unknown) => error instanceof AccountError && error.status === 401
  );
  assert.equal(loadAccount(), null);
});

test("deleteAccount deletes on the server and forgets the device session", async () => {
  installStorage();
  seedAccount();
  resetAccountSaveCache();
  const calls = mockFetch(() => json({ ok: true }));
  await deleteAccount();
  assert.equal(loadAccount(), null);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "/api/account/account");
  assert.equal(calls[0].init.method, "DELETE");
  assert.equal((calls[0].init.headers as Headers).get("authorization"), `Bearer ${TOKEN}`);

  // An expired session has not deleted the account: say so and clear the dead session.
  seedAccount();
  resetAccountSaveCache();
  mockFetch(() => json({ ok: false, error: "Your sign-in has ended. Sign in again.", code: "session_expired" }, 401));
  await assert.rejects(
    () => deleteAccount(),
    (error: unknown) => error instanceof AccountError && error.code === "session_expired" && error.status === 401
  );
  assert.equal(loadAccount(), null);

  // A real failure keeps the session so the player can try again.
  seedAccount();
  resetAccountSaveCache();
  mockFetch(() => json({ ok: false, error: "The account could not be deleted. Try again." }, 500));
  await assert.rejects(() => deleteAccount(), /could not be deleted/);
  assert.deepEqual(loadAccount(), { username: "Racer_7", token: TOKEN });
});

test("the client only calls the site proxy and treats an HTML answer as unreachable", async () => {
  installStorage();
  resetAccountSaveCache();
  const calls = mockFetch(
    () =>
      new Response("<!doctype html><html></html>", {
        status: 200,
        headers: { "content-type": "text/html" },
      })
  );
  await assert.rejects(() => signInAccount("Racer_7", "supersecret1"), /Can't reach the account service/);
  assert.equal(calls.length, 1, "there is no direct fallback to the account function");
  assert.equal(calls[0].url, "/api/account/login");
  assert.equal((calls[0].init.headers as Headers).get("apikey"), ACCOUNT_PUBLISHABLE_KEY);
  assert.equal(loadAccount(), null);

  // A JSON refusal from the Worker is shown as usual, not as a network error.
  mockFetch(() => json({ ok: false, error: "Accounts are only available through the website.", code: "proxy_required" }, 403));
  await assert.rejects(
    () => signInAccount("Racer_7", "supersecret1"),
    (error: unknown) => error instanceof AccountError && error.code === "proxy_required" && error.status === 403
  );
});

test("touchAccount sends at most one activity check a day and clears an ended session", async () => {
  installStorage();
  seedAccount();
  resetAccountSaveCache();
  const calls = mockFetch(() => json({ ok: true, username: "Racer_7" }));
  assert.equal(await touchAccount(), true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "/api/account/touch");
  assert.equal(calls[0].init.method, "POST");
  assert.equal((calls[0].init.headers as Headers).get("authorization"), `Bearer ${TOKEN}`);
  assert.equal(await touchAccount(), false);
  assert.equal(calls.length, 1, "a second visit on the same day sends nothing");
  assert.equal(await touchAccount(true), true);
  assert.equal(calls.length, 2);

  mockFetch(() => json({ ok: false, error: "Your sign-in has ended. Sign in again.", code: "session_expired" }, 401));
  assert.equal(await touchAccount(true), false);
  assert.equal(loadAccount(), null);

  // A guest sends nothing.
  installStorage();
  let called = false;
  globalThis.fetch = (async () => {
    called = true;
    return json({ ok: true });
  }) as typeof fetch;
  assert.equal(await touchAccount(true), false);
  assert.equal(called, false);
});

test("account change events use the documented event name", () => {
  assert.equal(ACCOUNT_CHANGE_EVENT, "polytrack-account-change");
});
