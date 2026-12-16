// Chat messages, claimed names and photos live in Supabase behind the
// polytrack-chat Edge Function and the public chat-photos Storage bucket. The
// old D1 chat tables are no longer written or read here; the legacy hub chat
// routes below forward to Supabase so cached clients keep working.
const CHAT_SUPABASE_ORIGIN = "https://efhwczxmqkhceamczhtx.supabase.co";
const CHAT_FUNCTION_ORIGIN = `${CHAT_SUPABASE_ORIGIN}/functions/v1/polytrack-chat`;
const CHAT_PUBLISHABLE_KEY = "sb_publishable_6H0sq1hqJzRwnKx5HizxbA_LqSNgyg5";
const CHAT_IMAGE_PATH = /^\/api\/chat\/images\/([a-zA-Z0-9-]{8,64})$/;
const CHAT_HOST = "poly2.benlaunches.icu";
const CHAT_ORIGIN = `https://${CHAT_HOST}`;
const CHAT_ORIGIN_ERROR = `Chat is only available on ${CHAT_HOST}.`;
// "Online now" counts the browser tabs that sent a heartbeat in the last three
// minutes, so a closed tab drops out on its own without a sign-out call. The
// window is reported with every answer, and the browser beats at 80% of it, so
// one heartbeat every few minutes keeps a session counted.
const PRESENCE_TTL_MS = 3 * 60 * 1000;
const PRESENCE_MAX_SESSIONS = 20_000;
let ready;

// The app calls this Worker directly from whatever domain it is deployed on,
// so every origin is allowed. Requests carry no cookies or credentials.
const cors = (r) => ({
  Vary: "Origin",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, authorization",
  "Access-Control-Max-Age": "86400",
});

const json = (r, d, s = 200) => {
  const h = cors(r);
  h["content-type"] = "application/json; charset=utf-8";
  h["cache-control"] = "no-store";
  return new Response(JSON.stringify(d), { status: s, headers: h });
};

const fail = (r, e, s = 400, extra = {}) => json(r, { ok: false, error: e, ...extra }, s);

const read = async (r) => {
  try {
    const b = await r.json();
    return b && typeof b === "object" ? b : null;
  } catch {
    return null;
  }
};

const clean = (v, n, f = "") => String(v == null ? "" : v).trim().slice(0, n) || f;

const ip = (r) => r.headers.get("cf-connecting-ip") || r.headers.get("x-forwarded-for") || "unknown";

function refererOrigin(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.origin : "";
  } catch {
    return "";
  }
}

function isAllowedChatSource(headers) {
  const origin = (headers.get("origin") || "").trim();
  const referer = (headers.get("referer") || "").trim();
  if (origin) {
    if (origin !== CHAT_ORIGIN) return false;
    return !referer || refererOrigin(referer) === CHAT_ORIGIN;
  }
  return Boolean(referer) && refererOrigin(referer) === CHAT_ORIGIN;
}

function chatOriginDenied() {
  return new Response(
    JSON.stringify({ ok: false, error: CHAT_ORIGIN_ERROR, code: "origin_not_allowed" }),
    {
      status: 403,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
        Vary: "Origin",
      },
    }
  );
}

const chatCors = (r) => ({
  ...cors(r),
  "Access-Control-Allow-Origin": CHAT_ORIGIN,
  "Access-Control-Allow-Headers": "content-type, authorization, x-client-info",
});

const digest = async (v) => {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v));
  return Array.from(new Uint8Array(d))
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("");
};


const equal = (a, b) => {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const x = new TextEncoder().encode(a);
  const y = new TextEncoder().encode(b);
  let n = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) n |= (x[i] || 0) ^ (y[i] || 0);
  return n === 0;
};

// CHECKOUT (temporary until a payment provider is connected)
const CHECKOUT_PRICE_CENTS = 100;
const CHECKOUT_SESSION_DAYS = 7;
const CHECKOUT_PASSWORD_ITERATIONS = 100000;
const CHECKOUT_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const hex = (buffer) =>
  Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

const unhex = (value) => {
  const bytes = new Uint8Array(value.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(value.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
};

const randomHex = (bytes = 32) => {
  const buffer = new Uint8Array(bytes);
  crypto.getRandomValues(buffer);
  return hex(buffer);
};

async function deriveCheckoutPassword(password, salt) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: unhex(salt),
      iterations: CHECKOUT_PASSWORD_ITERATIONS,
      hash: "SHA-256",
    },
    key,
    256
  );
  return hex(bits);
}

const checkoutBearer = (r) => {
  const match = (r.headers.get("authorization") || "").match(/^Bearer\s+([a-f0-9]{64})$/i);
  return match ? match[1].toLowerCase() : "";
};

async function currentCheckoutUser(r, e) {
  const token = checkoutBearer(r);
  if (!token) return null;
  const tokenHash = await digest(token);
  const row = await e.DB.prepare(
    "SELECT u.id,u.name,u.email,s.expires_at FROM checkout_sessions s JOIN checkout_users u ON u.id = s.user_id WHERE s.token_hash = ?"
  )
    .bind(tokenHash)
    .first();
  if (!row) return null;
  if (Date.parse(row.expires_at) <= Date.now()) {
    await e.DB.prepare("DELETE FROM checkout_sessions WHERE token_hash = ?").bind(tokenHash).run();
    return null;
  }
  return { id: row.id, name: row.name, email: row.email };
}

async function openCheckoutSession(e, userId) {
  const token = randomHex(32);
  const now = new Date();
  const expires = new Date(now.getTime() + CHECKOUT_SESSION_DAYS * 86400000).toISOString();
  await e.DB.prepare(
    "INSERT INTO checkout_sessions(token_hash,user_id,created_at,expires_at) VALUES(?,?,?,?)"
  )
    .bind(await digest(token), userId, now.toISOString(), expires)
    .run();
  return token;
}

async function checkoutSignup(r, e) {
  if (r.method !== "POST") return fail(r, "Use POST to create an account.", 405);
  const limit = await checkRateLimit(e.DB, "checkout_signup:" + (await digest(ip(r))), 5, 3600);
  if (!limit.allowed) return fail(r, "Too many accounts from this connection. Try again later.", 429);

  const b = await read(r);
  const name = clean(b?.name, 60);
  const email = clean(b?.email, 200).toLowerCase();
  const password = typeof b?.password === "string" ? b.password : "";
  if (name.length < 2) return fail(r, "Enter the name for the account.", 422);
  if (name.length > 60) return fail(r, "Keep the name under 60 characters.", 422);
  if (!CHECKOUT_EMAIL.test(email)) return fail(r, "Enter a valid email address.", 422);
  if (password.length < 8) return fail(r, "Use at least 8 characters for the password.", 422);
  if (password.length > 200) return fail(r, "That password is too long.", 422);

  const existing = await e.DB.prepare("SELECT id FROM checkout_users WHERE email = ?")
    .bind(email)
    .first();
  if (existing) return fail(r, "An account with that email already exists. Sign in instead.", 409);

  const id = crypto.randomUUID();
  const salt = randomHex(16);
  const hash = await deriveCheckoutPassword(password, salt);
  try {
    await e.DB.prepare(
      "INSERT INTO checkout_users(id,created_at,name,email,password_hash,password_salt) VALUES(?,?,?,?,?,?)"
    )
      .bind(id, new Date().toISOString(), name, email, hash, salt)
      .run();
  } catch {
    return fail(r, "An account with that email already exists. Sign in instead.", 409);
  }

  const token = await openCheckoutSession(e, id);
  return json(r, { ok: true, user: { id, name, email }, token }, 201);
}

async function checkoutSignin(r, e) {
  if (r.method !== "POST") return fail(r, "Use POST to sign in.", 405);
  const limit = await checkRateLimit(e.DB, "checkout_signin:" + (await digest(ip(r))), 15, 600);
  if (!limit.allowed) {
    return fail(r, `Too many sign-in attempts. Try again in ${Math.ceil(limit.resetIn / 60)} minute(s).`, 429);
  }

  const b = await read(r);
  const email = clean(b?.email, 200).toLowerCase();
  const password = typeof b?.password === "string" ? b.password : "";
  if (!CHECKOUT_EMAIL.test(email) || !password) return fail(r, "Email or password is incorrect.", 401);

  const user = await e.DB.prepare(
    "SELECT id,name,email,password_hash,password_salt FROM checkout_users WHERE email = ?"
  )
    .bind(email)
    .first();
  const hash = user ? await deriveCheckoutPassword(password, user.password_salt) : "";
  if (!user || !equal(hash, user.password_hash)) {
    return fail(r, "Email or password is incorrect.", 401);
  }

  const token = await openCheckoutSession(e, user.id);
  return json(r, {
    ok: true,
    user: { id: user.id, name: user.name, email: user.email },
    token,
  });
}

async function checkoutSession(r, e) {
  if (r.method !== "GET") return fail(r, "Use GET for the current session.", 405);
  const user = await currentCheckoutUser(r, e);
  if (!user) return fail(r, "Sign in to continue.", 401);
  return json(r, { ok: true, user });
}

async function checkoutSignout(r, e) {
  if (r.method !== "POST") return fail(r, "Use POST to sign out.", 405);
  const token = checkoutBearer(r);
  if (token) {
    await e.DB.prepare("DELETE FROM checkout_sessions WHERE token_hash = ?")
      .bind(await digest(token))
      .run();
  }
  return json(r, { ok: true });
}

// Public and read-only: the number the checkout page shows as recent sales.
// Only a count leaves the Worker, never an address or an order.
async function checkoutStats(r, e) {
  if (r.method !== "GET") return fail(r, "Use GET for checkout stats.", 405);
  const since = new Date(Date.now() - 30 * 86400000).toISOString();
  const recent = await e.DB.prepare(
    "SELECT COUNT(*) AS n FROM checkout_orders WHERE created_at >= ?"
  )
    .bind(since)
    .first();
  const all = await e.DB.prepare("SELECT COUNT(*) AS n FROM checkout_orders").first();
  return json(r, {
    ok: true,
    lastMonth: Number(recent?.n || 0),
    total: Number(all?.n || 0),
  });
}

async function checkoutOrders(r, e) {
  if (r.method !== "POST") return fail(r, "Use POST to place an order.", 405);
  const user = await currentCheckoutUser(r, e);
  if (!user) return fail(r, "Sign in to finish the order.", 401);

  const limit = await checkRateLimit(e.DB, "checkout_order:" + user.id, 20, 3600);
  if (!limit.allowed) return fail(r, "Too many orders. Try again later.", 429);

  const b = await read(r);
  const method = clean(b?.method, 20);
  if (!["card", "paypal", "apple"].includes(method)) {
    return fail(r, "Choose a payment method.", 422);
  }
  const cardName = clean(b?.cardName, 80);
  let cardLast4 = clean(b?.cardLast4, 4);
  if (!/^\d{4}$/.test(cardLast4)) cardLast4 = "";
  if (method === "card" && !cardLast4) return fail(r, "That card number is incomplete.", 422);

  const id = `MC-${randomHex(4).toUpperCase()}`;
  const createdAt = new Date().toISOString();
  await e.DB.prepare(
    "INSERT INTO checkout_orders(id,created_at,user_id,name,email,method,amount_cents,card_name,card_last4,ip_hash,status) VALUES(?,?,?,?,?,?,?,?,?,?,'received')"
  )
    .bind(
      id,
      createdAt,
      user.id,
      user.name,
      user.email,
      method,
      CHECKOUT_PRICE_CENTS,
      cardName,
      cardLast4,
      await digest(ip(r))
    )
    .run();

  return json(
    r,
    {
      ok: true,
      order: {
        id,
        createdAt,
        method,
        amountCents: CHECKOUT_PRICE_CENTS,
        cardName,
        cardLast4,
      },
    },
    201
  );
}


async function handleSubscribe(r, e) {
  if (r.method === "OPTIONS") return corsResponse(r);
  if (r.method !== "POST") return fail(r, "Use POST to subscribe", 405);
  await schema(e);
  const ipHash = await digest(ip(r));
  const b = await read(r);
  const email = typeof b?.email === "string" ? b.email.trim().toLowerCase() : "";
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fail(r, "Please enter a valid email address.", 400);
  }
  const source = typeof b?.source === "string" ? b.source.slice(0, 50) : "popup";

  const limit = await checkRateLimit(e.DB, "subscribe:" + ipHash, 10, 3600);
  if (!limit.allowed) {
    return fail(r, "Too many subscription attempts. Please try again later.", 429);
  }

  try {
    await e.DB.prepare(
      "INSERT INTO newsletter_subscribers(created_at, email, source, ip_hash) VALUES(datetime('now'), ?, ?, ?) ON CONFLICT(email) DO NOTHING"
    ).bind(email, source, ipHash).run();
    return json(r, { ok: true, message: "Subscribed successfully" }, 200);
  } catch (err) {
    return fail(r, "Could not save subscriber.", 500);
  }
}


function schema(e) {
  if (!ready) {
    ready = e.DB.batch([
      e.DB.prepare(
        "CREATE TABLE IF NOT EXISTS page_views(id INTEGER PRIMARY KEY CHECK(id=1),total INTEGER NOT NULL DEFAULT 0,updated_at TEXT NOT NULL)"
      ),
      e.DB.prepare(
        "CREATE TABLE IF NOT EXISTS submissions(id INTEGER PRIMARY KEY AUTOINCREMENT,created_at TEXT NOT NULL,url TEXT NOT NULL DEFAULT '',message TEXT NOT NULL,ip_hash TEXT NOT NULL DEFAULT '',status TEXT NOT NULL DEFAULT 'new')"
      ),
      e.DB.prepare(
        "CREATE TABLE IF NOT EXISTS game_clicks(game_id TEXT PRIMARY KEY,game_name TEXT NOT NULL,game_url TEXT NOT NULL DEFAULT '',clicks INTEGER NOT NULL DEFAULT 0,updated_at TEXT NOT NULL)"
      ),
      // One row per game per UTC hour, so /api/games/stats can add up the
      // clicks from the last day. Old hours are pruned on the next click.
      e.DB.prepare(
        "CREATE TABLE IF NOT EXISTS game_click_hours(game_id TEXT NOT NULL,hour TEXT NOT NULL,clicks INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(game_id,hour))"
      ),
      e.DB.prepare(
        "CREATE INDEX IF NOT EXISTS idx_game_click_hours_hour ON game_click_hours(hour)"
      ),
      e.DB.prepare(
        "CREATE TABLE IF NOT EXISTS bug_reports(id INTEGER PRIMARY KEY AUTOINCREMENT,created_at TEXT NOT NULL,title TEXT NOT NULL DEFAULT '',description TEXT NOT NULL,game_url TEXT NOT NULL DEFAULT '',page_url TEXT NOT NULL DEFAULT '',browser_info TEXT NOT NULL DEFAULT '',ip_hash TEXT NOT NULL DEFAULT '',ip TEXT NOT NULL DEFAULT '',status TEXT NOT NULL DEFAULT 'open')"
      ),
      e.DB.prepare(
        "CREATE TABLE IF NOT EXISTS rate_limits(key TEXT PRIMARY KEY,count INTEGER NOT NULL DEFAULT 1,first_seen INTEGER NOT NULL,last_seen INTEGER NOT NULL)"
      ),
      e.DB.prepare(
        "CREATE TABLE IF NOT EXISTS game_flags(game_id TEXT PRIMARY KEY,verified INTEGER NOT NULL DEFAULT 0,buggy INTEGER NOT NULL DEFAULT 0,not_mobile INTEGER NOT NULL DEFAULT 0,blocked INTEGER NOT NULL DEFAULT 0,updated_at TEXT NOT NULL)"
      ),
      e.DB.prepare(
        "CREATE TABLE IF NOT EXISTS presence_sessions(id TEXT PRIMARY KEY,last_seen INTEGER NOT NULL)"
      ),
      e.DB.prepare(
        "CREATE INDEX IF NOT EXISTS idx_presence_last_seen ON presence_sessions(last_seen)"
      ),
      // Temporary Ultra checkout accounts. Passwords are PBKDF2-SHA256 with a
      // per-account salt; sessions are random tokens stored as SHA-256 hashes.
      e.DB.prepare(
        "CREATE TABLE IF NOT EXISTS checkout_users(id TEXT PRIMARY KEY,created_at TEXT NOT NULL,name TEXT NOT NULL,email TEXT NOT NULL UNIQUE,password_hash TEXT NOT NULL,password_salt TEXT NOT NULL)"
      ),
      e.DB.prepare(
        "CREATE TABLE IF NOT EXISTS checkout_sessions(token_hash TEXT PRIMARY KEY,user_id TEXT NOT NULL,created_at TEXT NOT NULL,expires_at TEXT NOT NULL)"
      ),
      e.DB.prepare(
        "CREATE INDEX IF NOT EXISTS idx_checkout_sessions_user ON checkout_sessions(user_id)"
      ),
      // Card numbers and CVC never reach the Worker; orders keep only the
      // cardholder name and the last four digits on the order record.
      e.DB.prepare(
        "CREATE TABLE IF NOT EXISTS checkout_orders(id TEXT PRIMARY KEY,created_at TEXT NOT NULL,user_id TEXT NOT NULL,name TEXT NOT NULL,email TEXT NOT NULL,method TEXT NOT NULL,amount_cents INTEGER NOT NULL,card_name TEXT NOT NULL DEFAULT '',card_last4 TEXT NOT NULL DEFAULT '',ip_hash TEXT NOT NULL DEFAULT '',status TEXT NOT NULL DEFAULT 'received')"
      ),
      e.DB.prepare(
        "CREATE INDEX IF NOT EXISTS idx_checkout_orders_user ON checkout_orders(user_id)"
      ),
      e.DB.prepare(
        "CREATE TABLE IF NOT EXISTS newsletter_subscribers(id INTEGER PRIMARY KEY AUTOINCREMENT,created_at TEXT NOT NULL,email TEXT NOT NULL UNIQUE,source TEXT NOT NULL DEFAULT '',ip_hash TEXT NOT NULL DEFAULT '')"
      ),
      e.DB.prepare(
        "CREATE INDEX IF NOT EXISTS idx_newsletter_subscribers_email ON newsletter_subscribers(email)"
      ),
    ])
      // Deployments created before the "not mobile optimized" tag have a game_flags
      // table without its column, so add it once instead of failing every flag read.
      .then(async () => {
        try {
          await e.DB.prepare("ALTER TABLE game_flags ADD COLUMN not_mobile INTEGER NOT NULL DEFAULT 0").run();
        } catch {}
        // Reports used to keep only a hash of the address, so add the column the
        // report view reads once instead of failing every report read.
        try {
          await e.DB.prepare("ALTER TABLE bug_reports ADD COLUMN ip TEXT NOT NULL DEFAULT ''").run();
        } catch {}
      })
      .catch((x) => {
        ready = null;
        return Promise.reject(x);
      });
  }
  return ready;
}

async function checkRateLimit(db, key, maxRequests, windowSeconds) {
  try {
    const now = Math.floor(Date.now() / 1000);
    const row = await db.prepare("SELECT count, first_seen FROM rate_limits WHERE key = ?").bind(key).first();
    if (!row) {
      await db.prepare("INSERT INTO rate_limits (key, count, first_seen, last_seen) VALUES (?, 1, ?, ?)").bind(key, now, now).run();
      return { allowed: true, remaining: maxRequests - 1, resetIn: windowSeconds };
    }

    if (now - row.first_seen > windowSeconds) {
      await db.prepare("UPDATE rate_limits SET count = 1, first_seen = ?, last_seen = ? WHERE key = ?").bind(now, now, key).run();
      return { allowed: true, remaining: maxRequests - 1, resetIn: windowSeconds };
    }

    if (row.count >= maxRequests) {
      const resetIn = Math.max(1, windowSeconds - (now - row.first_seen));
      return { allowed: false, remaining: 0, resetIn };
    }

    await db.prepare("UPDATE rate_limits SET count = count + 1, last_seen = ? WHERE key = ?").bind(now, key).run();
    return {
      allowed: true,
      remaining: maxRequests - (row.count + 1),
      resetIn: Math.max(1, windowSeconds - (now - row.first_seen)),
    };
  } catch {
    return { allowed: true, remaining: 1, resetIn: windowSeconds };
  }
}

// Legacy hub chat routes forward to the Supabase backend. Cached pages call
// these paths, so keeping them alive means old clients read and write the same
// Supabase tables without touching D1.
function relayChatResponse(r, upstream, sendBody = true) {
  const headers = new Headers(upstream.headers);
  headers.delete("content-encoding");
  headers.delete("content-length");
  for (const [name, value] of Object.entries(chatCors(r))) headers.set(name, value);
  return new Response(sendBody ? upstream.body : null, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers,
  });
}

async function proxyChatApi(r, path) {
  try {
    const headers = new Headers();
    for (const name of ["content-type", "accept", "authorization", "origin", "referer"]) {
      const value = r.headers.get(name);
      if (value) headers.set(name, value);
    }
    headers.set("apikey", CHAT_PUBLISHABLE_KEY);
    // Keep the visitor's address so per-visitor rate limits still work.
    headers.set("x-forwarded-for", ip(r));
    const init = { method: r.method, headers };
    if (r.method !== "GET" && r.method !== "HEAD") init.body = await r.arrayBuffer();
    const target = `${CHAT_FUNCTION_ORIGIN}${path}${new URL(r.url).search}`;
    return relayChatResponse(r, await fetch(target, init));
  } catch {
    return fail(r, "The chat service is unavailable right now.", 502);
  }
}

async function proxyChatImage(r, id) {
  if (r.method !== "GET" && r.method !== "HEAD") return fail(r, "Use GET for chat photos.", 405);
  try {
    const upstream = await fetch(
      `${CHAT_SUPABASE_ORIGIN}/storage/v1/object/public/chat-photos/${id}`,
      { method: r.method }
    );
    if (upstream.ok) {
      const response = relayChatResponse(r, upstream, r.method !== "HEAD");
      response.headers.set("cache-control", "public, max-age=31536000, immutable");
      return response;
    }
    return fail(r, "That photo is gone.", 404);
  } catch {
    return fail(r, "The chat service is unavailable right now.", 502);
  }
}

async function views(r, e) {
  if (r.method === "GET") {
    const q = await e.DB.prepare("SELECT total FROM page_views WHERE id=1").first();
    return json(r, { ok: true, total: Number(q?.total || 0) });
  }
  await e.DB.prepare(
    "INSERT INTO page_views VALUES(1,1,?) ON CONFLICT(id) DO UPDATE SET total=total+1,updated_at=excluded.updated_at"
  )
    .bind(new Date().toISOString())
    .run();
  const q = await e.DB.prepare("SELECT total FROM page_views WHERE id=1").first();
  return json(r, { ok: true, total: Number(q?.total || 1) });
}

// ONLINE NOW (live presence)
// A tab posts its session id every few minutes while it is open; the reply is
// the number of sessions seen inside the presence window.
async function presence(r, e) {
  const now = Date.now();
  const cutoff = now - PRESENCE_TTL_MS;

  if (r.method === "POST") {
    const b = await read(r);
    const id = clean(b?.id, 64);
    if (!id) return fail(r, "A session id is required.", 422);

    const limit = await checkRateLimit(e.DB, "presence:" + (await digest(ip(r))), 40, 60);
    if (!limit.allowed) return fail(r, "Slow down on heartbeats.", 429);

    // Stale sessions are dropped on every heartbeat, but a runaway table gets a
    // full sweep first so the delete always has something to reclaim.
    const total = await e.DB.prepare("SELECT COUNT(*) AS n FROM presence_sessions").first();
    if (Number(total?.n || 0) > PRESENCE_MAX_SESSIONS) {
      await e.DB.prepare("DELETE FROM presence_sessions").run();
    }
    await e.DB.prepare(
      "INSERT INTO presence_sessions(id,last_seen) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET last_seen=excluded.last_seen"
    )
      .bind(id, now)
      .run();
    await e.DB.prepare("DELETE FROM presence_sessions WHERE last_seen < ?").bind(cutoff).run();
  } else if (r.method !== "GET") {
    return fail(r, "Method not allowed.", 405);
  }

  const q = await e.DB.prepare(
    "SELECT COUNT(*) AS n FROM presence_sessions WHERE last_seen >= ?"
  )
    .bind(cutoff)
    .first();
  return json(r, { ok: true, online: Number(q?.n || 0), windowSeconds: PRESENCE_TTL_MS / 1000 });
}

function recentHour(now = Date.now()) {
  return new Date(now).toISOString().slice(0, 13);
}

async function games(r, e) {
  if (r.method === "GET") {
    // The last 24 hours, counted from the start of the hour 23 hours ago, so
    // the window holds 24 whole buckets and never drops the current one.
    const since = recentHour(Date.now() - 23 * 60 * 60 * 1000);
    const [top, recent] = await Promise.all([
      e.DB.prepare("SELECT game_id,game_name,game_url,clicks FROM game_clicks ORDER BY clicks DESC,game_name ASC LIMIT 200").all(),
      e.DB.prepare(
        "SELECT game_id,SUM(clicks) AS recent FROM game_click_hours WHERE hour >= ? GROUP BY game_id ORDER BY recent DESC LIMIT 100"
      )
        .bind(since)
        .all(),
    ]);
    const recentById = new Map((recent.results || []).map((x) => [x.game_id, Number(x.recent || 0)]));
    // A game that was played today can sit far outside the all-time 200, so
    // the 24 hour rows are added on top of that list instead of filtered by it.
    const topRows = top.results || [];
    const seen = new Set(topRows.map((x) => x.game_id));
    const extraIds = [...recentById.keys()].filter((id) => !seen.has(id));
    let extraRows = [];
    if (extraIds.length) {
      const placeholders = extraIds.map(() => "?").join(",");
      const extra = await e.DB.prepare(
        `SELECT game_id,game_name,game_url,clicks FROM game_clicks WHERE game_id IN (${placeholders})`
      )
        .bind(...extraIds)
        .all();
      extraRows = extra.results || [];
    }
    return json(r, {
      ok: true,
      games: [...topRows, ...extraRows].map((x) => ({
        id: x.game_id,
        name: x.game_name,
        url: x.game_url,
        clicks: Number(x.clicks || 0),
        recentClicks: recentById.get(x.game_id) || 0,
      })),
    });
  }
  const b = await read(r);
  const id = clean(b?.id, 120);
  const name = clean(b?.name, 160, "Game");
  const url = clean(b?.url, 500);
  if (!id) return fail(r, "A game id is required.", 422);
  const now = new Date().toISOString();
  const hour = recentHour();
  await e.DB.batch([
    e.DB.prepare(
      "INSERT INTO game_clicks VALUES(?,?,?,1,?) ON CONFLICT(game_id) DO UPDATE SET game_name=excluded.game_name,game_url=excluded.game_url,clicks=game_clicks.clicks+1,updated_at=excluded.updated_at"
    ).bind(id, name, url, now),
    e.DB.prepare(
      "INSERT INTO game_click_hours(game_id,hour,clicks) VALUES(?,?,1) ON CONFLICT(game_id,hour) DO UPDATE SET clicks=game_click_hours.clicks+1"
    ).bind(id, hour),
    // Three days of buckets are plenty for a 24 hour read and keep D1 small.
    e.DB.prepare("DELETE FROM game_click_hours WHERE hour < ?").bind(recentHour(Date.now() - 72 * 60 * 60 * 1000)),
  ]);
  const q = await e.DB.prepare("SELECT game_id,game_name,game_url,clicks FROM game_clicks WHERE game_id=?").bind(id).first();
  const recent = await e.DB.prepare(
    "SELECT SUM(clicks) AS recent FROM game_click_hours WHERE game_id=? AND hour >= ?"
  )
    .bind(id, recentHour(Date.now() - 23 * 60 * 60 * 1000))
    .first();
  return json(r, {
    ok: true,
    game: {
      id: q.game_id,
      name: q.game_name,
      url: q.game_url,
      clicks: Number(q.clicks || 0),
      recentClicks: Number(recent?.recent || 0),
    },
  }, 201);
}

async function submit(r, e) {
  const b = await read(r);
  const message = clean(b?.message, 2000);
  const raw = clean(b?.url, 500);
  if (message.length < 3) return fail(r, "Write at least 3 characters so we know what to add.", 422);
  let url = "";
  if (raw) {
    try {
      const u = new URL(/^https?:\/\//i.test(raw) ? raw : "https://" + raw);
      if (!["http:", "https:"].includes(u.protocol) || !u.hostname.includes(".")) throw 0;
      url = u.toString();
    } catch {
      return fail(r, "That link is not valid.", 422);
    }
  }
  const q = await e.DB.prepare("INSERT INTO submissions(created_at,url,message,ip_hash) VALUES(?,?,?,?)")
    .bind(new Date().toISOString(), url, message, await digest(ip(r)))
    .run();
  return json(r, { ok: true, id: q.meta?.last_row_id || null }, 201);
}

// BUG REPORTING
async function bugs(r, e) {
  if (r.method !== "POST") return fail(r, "Use POST to submit bug reports.", 405);
  const clientIp = ip(r);
  const ipHash = await digest(clientIp);

  // Rate limit: 5 bug reports per 10 minutes (600s)
  const rl = await checkRateLimit(e.DB, "bug:" + ipHash, 5, 600);
  if (!rl.allowed) {
    return fail(
      r,
      `Rate limit reached. Please wait ${Math.ceil(rl.resetIn / 60)} minute(s) before submitting another report.`,
      429,
      { resetIn: rl.resetIn }
    );
  }

  const b = await read(r);
  const description = clean(b?.description, 3000);
  if (description.length < 3) {
    return fail(r, "Please describe the bug with at least 3 characters.", 422);
  }

  const title = clean(b?.title, 150, description.slice(0, 60) + (description.length > 60 ? "…" : ""));
  const gameUrl = clean(b?.gameUrl || b?.game_url, 500);
  const pageUrl = clean(b?.pageUrl || b?.page_url, 500);
  const browserInfo = clean(b?.browserInfo || b?.browser_info, 300);

  const createdAt = new Date().toISOString();
  const ipAddress = clean(clientIp, 100, "unknown");
  const q = await e.DB.prepare(
    "INSERT INTO bug_reports (created_at, title, description, game_url, page_url, browser_info, ip_hash, ip, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'open')"
  )
    .bind(createdAt, title, description, gameUrl, pageUrl, browserInfo, ipHash, ipAddress)
    .run();

  return json(
    r,
    {
      ok: true,
      id: q.meta?.last_row_id || null,
      message: "Bug report submitted successfully! Thank you for helping improve the site.",
    },
    201
  );
}

// GAME FLAGS (VERIFIED, BUG-TAGGED & NOT MOBILE OPTIMIZED)
async function gameFlags(r, e) {
  if (r.method === "GET") {
    try {
      const q = await e.DB.prepare(
        "SELECT game_id, verified, buggy, not_mobile, blocked FROM game_flags WHERE verified = 1 OR buggy = 1 OR not_mobile = 1 OR blocked = 1"
      ).all();
      const verified = [];
      const buggy = [];
      const notMobile = [];
      for (const row of q.results || []) {
        if (row.verified) verified.push(row.game_id);
        if (row.buggy) buggy.push(row.game_id);
        if (row.not_mobile) notMobile.push(row.game_id);
      }
      return json(r, { ok: true, verified, buggy, notMobile });
    } catch {
      return json(r, { ok: true, verified: [], buggy: [], notMobile: [], blocked: [] });
    }
  }
  return fail(r, "Use GET for game flags.", 405);
}

async function handleRequest(r, e) {
  const p = new URL(r.url).pathname.replace(/\/+$/, "") || "/";
    const chatImage = p.match(CHAT_IMAGE_PATH);
    const isChatRoute =
      p === "/api/messages" ||
      p === "/api/chat/username" ||
      p === "/api/chat/images" ||
      Boolean(chatImage);
    if (isChatRoute && !isAllowedChatSource(r.headers)) return chatOriginDenied();
    if (r.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: isChatRoute ? chatCors(r) : cors(r),
      });
    }
    try {
      if (p === "/" || p === "/api/health") {
        return json(r, { ok: true, service: "polytrack-hub-api" });
      }
      // Chat routes are handled before the D1 schema check, so no chat request
      // touches the hub database at all. They only answer the live poly2
      // origin, and the old chat.mathclass.uk copy is blocked here too.
      if (p === "/api/messages") return proxyChatApi(r, "/messages");
      if (p === "/api/chat/username") return proxyChatApi(r, "/username");
      if (p === "/api/chat/images") return proxyChatApi(r, "/upload");
      if (chatImage) return proxyChatImage(r, chatImage[1]);
      if (p === "/api/reactions") return fail(r, "Chat reactions are no longer available.", 410);
      await schema(e);
      if (p === "/api/views") return views(r, e);
      if (p === "/api/presence") return presence(r, e);
      if (p === "/api/games/stats") return games(r, e);
      if (p === "/api/games/click") return games(r, e);
      if (p === "/api/submit") return submit(r, e);
      if (p === "/api/bugs") return bugs(r, e);
      if (p === "/api/games/flags") return gameFlags(r, e);
      if (p === "/api/checkout/signup") return checkoutSignup(r, e);
      if (p === "/api/checkout/signin") return checkoutSignin(r, e);
      if (p === "/api/checkout/session") return checkoutSession(r, e);
      if (p === "/api/checkout/signout") return checkoutSignout(r, e);
      if (p === "/api/checkout/stats") return checkoutStats(r, e);
      if (p === "/api/checkout/orders") return checkoutOrders(r, e);
      if (p === "/api/newsletter/subscribe" || p === "/api/subscribe") return handleSubscribe(r, e);
      return fail(r, "No such endpoint.", 404);
    } catch {
      return fail(r, "The hub API is unavailable right now.", 500);
    }
}

export default {
  async fetch(r, e) {
    const response = await handleRequest(r, e);
    const headers = new Headers(response.headers);
    headers.set("X-Robots-Tag", "noindex, nofollow");
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};
