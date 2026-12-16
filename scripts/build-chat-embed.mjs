// Builds embeds/google-sites/chat.html: a self-contained chat panel for Google
// Sites that talks straight to the Supabase project behind the main site's
// chat, with no site proxy in between.
//
// Run: npm run build:embeds
// Check the committed files are current: node scripts/build-google-sites-embeds.mjs --check

import { transform } from "esbuild";

// Must match the public constants in src/lib/hubApi.ts. The test suite checks
// that both files stay in step.
export const CHAT_SUPABASE_ORIGIN = "https://efhwczxmqkhceamczhtx.supabase.co";
export const CHAT_PUBLISHABLE_KEY = "sb_publishable_6H0sq1hqJzRwnKx5HizxbA_LqSNgyg5";
export const CHAT_FUNCTION_ORIGIN = `${CHAT_SUPABASE_ORIGIN}/functions/v1/polytrack-chat`;
export const CHAT_PHOTO_ORIGIN = `${CHAT_SUPABASE_ORIGIN}/storage/v1/object/public/chat-photos/`;

/** Parses chatblockedwordlist.txt: one word per line, comments and blanks ignored. */
export function parseBlockedWords(source) {
  const seen = new Set();
  for (const raw of String(source).split(/\r?\n/)) {
    const word = raw.replace(/#.*$/, "").trim().toLowerCase();
    if (word) seen.add(word);
  }
  return [...seen];
}

function jsonForScript(value) {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function chatCss() {
  return `#mc{position:fixed;inset:0;box-sizing:border-box;min-height:320px;padding:8px;background:#09090b;color:#f4f4f5;font:13px/1.45 system-ui,sans-serif}
#mc *{box-sizing:border-box}
#mc [hidden]{display:none!important}
#mc button,#mc input{font:inherit;color:inherit}
#mc button{cursor:pointer}
#mc :focus-visible{outline:2px solid #fbbf24;outline-offset:2px}
.p{display:flex;flex-direction:column;height:100%;max-width:780px;margin:auto;overflow:hidden;border:1px solid #ffffff14;border-radius:16px;background:#1d1d1d}
.h{display:flex;align-items:center;gap:8px;padding:9px 12px;border-bottom:1px solid #ffffff0f}
.h b{margin-right:auto;font-size:13px;color:#e4e4e7}
.s{display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:99px;background:#ffffff08;color:#d4d4d8;font-size:11px}
.s:before{content:"";width:6px;height:6px;border-radius:50%;background:#fbbf24}
.s[data-s=e]:before{background:#71717a}
.r{width:28px;height:28px;padding:0;border:0;border-radius:50%;background:#ffffff08;color:#a1a1aa;font-size:17px}
.l{display:flex;flex:1;flex-direction:column;gap:8px;min-height:0;padding:10px;overflow-y:auto;background:#00000029}
.g{display:flex;flex-direction:column;align-items:flex-start;gap:2px}
.g.u{align-items:flex-end}
.m{display:flex;gap:6px;padding:0 4px;font-size:11px;color:#71717a}
.m b{color:#d4d4d8;overflow-wrap:anywhere}
.b{max-width:88%;padding:7px 10px;border:1px solid #ffffff0f;border-radius:14px;background:#ffffff0d;color:#e4e4e7;font-size:12.5px;overflow-wrap:anywhere}
.g.u .b{border-color:transparent;background:#fafafa;color:#09090b}
.b img{display:block;max-width:100%;max-height:200px;border-radius:9px}
.b .t{white-space:pre-wrap}
.b img+.t{margin-top:5px}
.n{margin:auto;padding:24px 12px;text-align:center;color:#a1a1aa;font-size:12px}
.e{margin:0 9px 6px;padding:7px 10px;border-radius:10px;background:#f59e0b1a;color:#fde68a;font-size:11px}
.f{display:flex;align-items:center;gap:6px;padding:9px;border-top:1px solid #ffffff0a;background:#191919}
.f input[type=text]{min-width:0;height:34px;padding:0 8px;border:1px solid #ffffff0f;border-radius:8px;background:#ffffff0a;font-size:12px;outline:0}
.f input[type=text]:focus{border-color:#ffffff52}
.f input::placeholder{color:#71717a}
.nm{flex:0 0 auto;width:72px;font-size:11px!important;color:#d4d4d8!important}
.ms{flex:1}
.f button{height:34px;padding:0 9px;border:0;border-radius:8px;background:#ffffff0d;color:#d4d4d8;font-size:11px;font-weight:600}
.f button:disabled{opacity:.35;cursor:not-allowed}
.sd{background:#fafafa!important;color:#09090b!important}
@media(max-width:420px){#mc{padding:0}.p{border:0;border-radius:0}.f{gap:5px;padding:8px}}`;
}

function chatMarkup() {
  return `<div id="mc">
<div class="p">
<header class="h"><b>Math Class Chat</b><span class="s" data-s="l" role="status">Connecting…</span><button class="r" type="button" aria-label="Refresh chat" title="Refresh chat">↻</button></header>
<div class="l" role="log" aria-live="polite" aria-label="Chat messages" tabindex="0"></div>
<div class="e" role="alert" hidden></div>
<form class="f"><input class="nm" type="text" maxlength="24" placeholder="Name" aria-label="Your display name" autocomplete="nickname"><input class="ms" type="text" maxlength="280" placeholder="Message" aria-label="Message" autocomplete="off"><input class="fi" type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden><button class="ph" type="button" title="Send a photo">Photo</button><button class="sd" type="submit">Send</button></form>
</div>
</div>`;
}

function chatJs(blockedWords) {
  return `(function () {
  var R = document.getElementById("mc");
  if (!R || R.getAttribute("data-mc") === "1") return;
  R.setAttribute("data-mc", "1");

  var SITE = ${jsonForScript(CHAT_SUPABASE_ORIGIN)};
  var API = SITE + "/functions/v1/polytrack-chat";
  var KEY = ${jsonForScript(CHAT_PUBLISHABLE_KEY)};
  var PHOTO = SITE + "/storage/v1/object/public/chat-photos/";
  var BAD = new RegExp("\\\\b(?:" + ${jsonForScript(blockedWords)}.join("|") + ")\\\\b", "gi");
  var UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

  var L = R.querySelector(".l"), E = R.querySelector(".e");
  var S = R.querySelector(".s"), RF = R.querySelector(".r");
  var F = R.querySelector(".f"), NM = R.querySelector(".nm"), MS = R.querySelector(".ms");
  var FI = R.querySelector(".fi"), PH = R.querySelector(".ph"), SD = R.querySelector(".sd");

  function get(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var OWNER = get("polytrack_chat_owner");
  if (!/^[a-zA-Z0-9-]{16,128}$/.test(OWNER)) {
    var bytes = new Uint8Array(24);
    crypto.getRandomValues(bytes);
    OWNER = "";
    for (var i = 0; i < 24; i++) OWNER += ("0" + bytes[i].toString(16)).slice(-2);
    put("polytrack_chat_owner", OWNER);
  }
  var NICK = get("polytrack_nickname") || "Racer_" + Math.floor(100 + Math.random() * 900);
  NM.value = NICK;

  function censor(s) {
    return String(s || "").replace(BAD, function (w) { return w[0] + "*".repeat(w.length - 2) + w.slice(-1); });
  }
  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function api(path, opt) {
    opt = opt || {};
    opt.cache = "no-store";
    opt.headers = Object.assign({ apikey: KEY }, opt.headers || {});
    return fetch(API + path, opt);
  }
  async function read(res) { try { return await res.json(); } catch (e) { return {}; } }

  var M = [], LOADED = false, OFF = false, BUSY = false, SENDING = false, UP = null, STICK = true;
  function norm(m) {
    return { id: String(m.id || ""), createdAt: String(m.createdAt || ""), author: String(m.author || "Guest"), text: String(m.text || ""), image: String(m.image || "") };
  }
  function stamp(m) { return Date.parse(m.createdAt) || 0; }
  function cmp(a, b) { return stamp(a) - stamp(b) || a.id.localeCompare(b.id); }
  function merge(list) {
    var by = Object.create(null);
    M.concat(list).forEach(function (m) { if (m.id) by[m.id] = m; });
    M = Object.keys(by).map(function (k) { return by[k]; }).sort(cmp);
  }
  function row(m) {
    var a = esc(censor(m.author));
    var match = m.image.match(UUID), src = match ? PHOTO + match[0] : "";
    return '<div class="g' + (m.author === NICK ? " u" : "") + '"><div class="m"><b>' + a + "</b><time>" +
      new Date(m.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + "</time></div>" +
      '<div class="b">' + (src ? '<a href="' + src + '" target="_blank" rel="noopener noreferrer"><img src="' + src + '" alt="Photo from ' + a + '" loading="lazy" referrerpolicy="no-referrer"></a>' : "") +
      (m.text ? '<div class="t">' + esc(censor(m.text)) + "</div>" : "") + "</div></div>";
  }
  function render() {
    if (!LOADED) L.innerHTML = '<div class="n">' + (OFF ? "Chat is offline. Tap ↻ to retry." : "Connecting to chat…") + "</div>";
    else if (!M.length) L.innerHTML = '<div class="n">No messages yet. Say hi!</div>';
    else L.innerHTML = M.map(row).join("");
  }
  function near() { return L.scrollHeight - L.scrollTop - L.clientHeight < 80; }
  function status(text, bad) { S.textContent = text; S.setAttribute("data-s", bad ? "e" : "k"); }
  function error(text) {
    if (text) { E.textContent = text; E.hidden = false; } else E.hidden = true;
  }
  function sync() {
    SD.disabled = SENDING || (!MS.value.trim() && !UP);
    PH.disabled = SENDING;
    MS.disabled = SENDING;
    NM.disabled = SENDING;
  }

  async function load() {
    if (BUSY) return;
    BUSY = true; RF.disabled = true;
    try {
      var res = await api("/messages?limit=100"), data = await read(res);
      if (!res.ok || !data.ok) throw Error();
      M = (Array.isArray(data.messages) ? data.messages : []).map(norm).sort(cmp);
      LOADED = true; OFF = false;
      status("Live"); error("");
      render(); L.scrollTop = L.scrollHeight; STICK = true;
    } catch (e) {
      OFF = true; status("Offline", true);
      if (!LOADED) { error("Chat is offline. Tap ↻ to retry."); render(); }
      else error("Could not refresh chat.");
    } finally {
      BUSY = false; RF.disabled = false;
    }
  }

  async function poll() {
    if (document.visibilityState === "hidden" || BUSY || SENDING) return;
    if (!LOADED) { load(); return; }
    try {
      var res = await api("/messages?limit=20"), data = await read(res);
      if (!res.ok || !data.ok) return;
      var before = M.length, atEnd = near();
      merge((Array.isArray(data.messages) ? data.messages : []).map(norm));
      if (OFF) { OFF = false; status("Live"); error(""); }
      if (M.length > before) {
        var top = L.scrollTop;
        render();
        L.scrollTop = atEnd ? L.scrollHeight : top;
        STICK = atEnd;
      }
    } catch (e) {}
  }

  async function send() {
    if (SENDING) return;
    var text = MS.value.trim();
    if (!text && !UP) return;
    SENDING = true; sync(); error("");
    try {
      var payload = { author: (NICK || "Guest").slice(0, 32), text: text, owner: OWNER };
      if (UP) {
        var up = await api("/upload", { method: "POST", headers: { "Content-Type": UP.type || "image/jpeg" }, body: UP });
        var upData = await read(up);
        if (!up.ok || !upData.path) {
          var upErr = Error(upData.error || "Photo upload failed.");
          upErr.code = up.status;
          throw upErr;
        }
        payload.image = upData.path;
      }
      var res = await api("/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      var data = await read(res);
      if (!res.ok || !data.message) {
        var err = Error(data.error || "Message not sent.");
        err.code = res.status;
        throw err;
      }
      UP = null; PH.textContent = "Photo"; PH.title = "Send a photo";
      M.push(norm(data.message)); M.sort(cmp);
      MS.value = ""; error("");
      render(); L.scrollTop = L.scrollHeight; STICK = true;
    } catch (e) {
      error(e && e.message ? e.message : "Message not sent.");
      if (e && e.code === 409) { NM.focus(); NM.select(); }
    } finally {
      SENDING = false; sync();
    }
  }

  NM.addEventListener("change", function () {
    var wanted = NM.value.trim().slice(0, 24) || NICK;
    NICK = wanted; NM.value = wanted;
    put("polytrack_nickname", wanted);
  });
  NM.addEventListener("keydown", function (e) {
    if (e.key === "Enter") { e.preventDefault(); NM.blur(); MS.focus(); }
  });
  PH.onclick = function () {
    if (UP) { UP = null; PH.textContent = "Photo"; PH.title = "Send a photo"; sync(); }
    else FI.click();
  };
  FI.onchange = function () {
    var file = FI.files && FI.files[0];
    FI.value = "";
    if (!file) return;
    if (file.size > 512000) { error("Photos must be under 500 KB."); return; }
    UP = file; PH.textContent = "Photo ✓"; PH.title = "Photo attached. Click to remove."; error(""); sync();
  };
  MS.addEventListener("input", sync);
  F.addEventListener("submit", function (e) { e.preventDefault(); send(); });
  RF.onclick = load;
  L.addEventListener("scroll", function () { STICK = near(); });
  L.addEventListener("load", function (e) {
    if (STICK && e.target.tagName === "IMG") L.scrollTop = L.scrollHeight;
  }, true);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") poll(); });

  sync();
  render();
  load();
  window.setInterval(poll, 15000);
})();`;
}

async function minify(code, loader) {
  const result = await transform(code, {
    loader,
    minify: true,
    target: loader === "js" ? "es2018" : undefined,
    legalComments: "none",
  });
  return result.code.trim();
}

/** Builds the complete, paste-ready Google Sites chat embed. */
export async function buildChatEmbed({ blockedWords = [] } = {}) {
  const css = await minify(chatCss(), "css");
  const js = await minify(chatJs(blockedWords), "js");
  return [
    "<!-- Google Sites embed: Chat, connected directly to Supabase. Generated by scripts/build-chat-embed.mjs; edit the generator, not this file. -->",
    `<style>${css}</style>`,
    chatMarkup(),
    `<script>${js}</script>`,
  ].join("\n") + "\n";
}
