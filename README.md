# math_class Network
bug report: https://forms.gle/mwMz7hApSVHR9zPJ6

Watch any movie or show free and unblocked here: [math_class-streaming](https://github.com/NOTAM-bobk/math_class-streaming).

- **YouTube Proxy:** Watch YouTube videos (link not yet built)
- **More coming soon**

# Math Class

<div align="center">
  <img src="images/app-icon-512.png" alt="Math Class app icon" width="160">

  **A classroom-friendly browser game hub for quick, easy play.**

  [![Live site](https://img.shields.io/badge/Live-Site-2563eb?style=for-the-badge)](https://games.mathclass.uk)
  [![Version](https://img.shields.io/badge/Version-v1.7.6-7c3aed?style=for-the-badge)](src/lib/changelog.ts)
  [![License](https://img.shields.io/badge/License-MIT-16a34a?style=for-the-badge)](LICENSE)
</div>

Math Class brings hundreds of browser games and PolyTrack builds together in one organized, customizable hub. It includes search and filters, favourites, play stats, offline support, tab disguises, panic controls, and local privacy controls.

<div align="center">
  <table>
    <tr>
      <td><img src="covers/cdn-minecraft.webp" alt="Minecraft" width="180"></td>
      <td><img src="covers/cdn-among-us.webp" alt="Among Us" width="180"></td>
      <td><img src="covers/cdn-roblox.webp" alt="Roblox" width="180"></td>
    </tr>
    <tr>
      <td><img src="covers/cdn-shell-shockers.webp" alt="Shell Shockers" width="180"></td>
      <td><img src="covers/cdn-slitherio.webp" alt="Slither.io" width="180"></td>
      <td><img src="covers/game-block-blast.jpg" alt="Block Blast" width="180"></td>
    </tr>
  </table>
</div>

## Highlights

| | |
| --- | --- |
| **Game catalog** | Search, category filters, Editor's Picks, verified games, bug flags, and sorting. |
| **Flexible layouts** | Switch between compact row cards and an artwork-first cover mosaic. |
| **Your device, your data** | Favourites and recently played games remain on the current device. |
| **Detailed stats** | Track session time, launches, games played, and most-played titles locally. |
| **Privacy controls** | Set a tab cloak, panic redirect, Site Lock password, and blocked-search behavior. |
| **Offline ready** | Download the hub and selected games for cache-first play during a schedule. |
| **Bug reports** | Send a bug report from the in-app form to the hub. |

## Live mirrors

| Mirror | Notes |
| --- | --- |
| [mathclass.uk](https://mathclass.uk) | Full site mirror (apex domain) |
| [games.mathclass.uk](https://games.mathclass.uk) | Primary mirror hostname; may not resolve |
| [poly2.benlaunches.icu](https://poly2.benlaunches.icu) | Original mirror |
| [polytrack.sawyerbobk563.deno.net](https://polytrack.sawyerbobk563.deno.net) | May lag behind updates |
| [polytrack.sawyerbobk563.workers.dev](https://polytrack.sawyerbobk563.workers.dev) | Cloudflare mirror |
| [basket-random-1df0d.containers.snapdeploy.app](https://basket-random-1df0d.containers.snapdeploy.app) | May take a minute to start |
| [vh-prod-math-class-main-6f638f-09230ec8.livemy.site](https://vh-prod-math-class-main-6f638f-09230ec8.livemy.site) | May lag behind updates |

## Google Sites backup embeds

Ready-to-paste embed codes for the ten most-played games and one hub block that lists all ten are in [embeds/google-sites/README.md](embeds/google-sites/README.md). Each game block is self-contained and tries the mirrors in order on its own, so it keeps working when `poly2.benlaunches.icu` or another host is blocked. The game list, mirror order and generated files live in `scripts/build-google-sites-embeds.mjs`; run `npm run build:embeds` after changing it. The Google Sites chat embed was removed: chat only runs on `poly2.benlaunches.icu`.

## Quick start

**Requirements:** Node.js 18+ and npm.

```bash
npm install
npm run build
```

## Deploy your own

<p align="center">
  <a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FNOTAM-bobk%2Fmath_class"><img src="https://vercel.com/button" alt="Deploy with Vercel"></a>
  <a href="https://deploy.workers.cloudflare.com/?url=github.com/NOTAM-bobk/math_class"><img src="https://deploy.workers.cloudflare.com/button" alt="Deploy to Cloudflare"></a>
  <a href="https://app.netlify.com/start/deploy?repository=https://github.com/NOTAM-bobk/math_class"><img src="https://www.netlify.com/img/deploy/button.svg" alt="Deploy to Netlify"></a>
  <a href="https://render.com/deploy?repo=https://github.com/NOTAM-bobk/math_class"><img src="https://render.com/images/deploy-to-render-button.svg" alt="Deploy to Render"></a>
</p>

Each button creates a fresh copy in your account and deploys from `main`. Vercel and Cloudflare run the full application and API. Netlify and Render serve the static front end and proxy `/api/*` to the primary Cloudflare deployment at `games.mathclass.uk`, so chat, game and hub routes work through the same backend; GIF search uses that deployment's GIPHY key, and no second origin is needed.

The `*.workers.dev` aliases only expose the game and version routes; the full API is on `games.mathclass.uk`. Vercel rewrites `/api/mp/*` to the game Worker and lets `/api/hub/*` go to the hub Worker, so it does not depend on that alias.

| Host | What you get | After the first deploy |
| --- | --- | --- |
| **Vercel** | Full app: `api/` functions and `vercel.json` rewrites. | Add `GIPHY_API_KEY` to enable GIF search. `games/` stays in `.vercelignore` for Vercel's size limit, so Cloudflare serves the self-hosted builds. |
| **Cloudflare Workers** | Full app: `worker.js`, `worker-api.js` and every static file through `wrangler.jsonc`. | Set the Worker secrets listed under [Environment variables](#environment-variables). The button uses Workers Builds. |
| **Netlify** | Static front end with `netlify.toml`; `/api/*` is proxied to `games.mathclass.uk`. | No build secrets. Chat, games and hub routes work; GIF search uses the primary deployment's GIPHY key or its built-in fallback. |
| **Render** | Static front end with `render.yaml`; `/api/*` is proxied to `games.mathclass.uk`. | Same scope as Netlify. |

The repo is self-contained: every game cover lives in `covers/`, the catalog is committed as `catalog.json`, and no image API or screenshot service is needed at runtime. A fork deploys as-is.

```bash
git clone https://github.com/<you>/math_class.git
cd math_class
npm ci
npm run build
```

- **Cloudflare (complete copy):** `npx wrangler deploy`. The Worker serves the repo's static assets, including `games/`, `0.5.0/` and `covers/`; set `GIPHY_API_KEY` as a Worker secret if you want to override the built-in fallback (`npx wrangler secret put GIPHY_API_KEY`). See [what the Cloudflare Worker does](#what-the-cloudflare-worker-does).
- **poly2 mirror (automatic):** `.github/workflows/deploy-poly2.yml` deploys every push to `main` to the `math-class` Worker in the `mathclass:netowrk` account, which serves `poly2.benlaunches.icu`. Add one repository secret, `CLOUDFLARE_API_TOKEN` (Account → Workers Scripts: Edit); the account ID, Worker name and mirror URL are built in. Without the secret the job tests, builds and skips the deploy, so forks need no setup.
- **Vercel:** import the fork with the committed `vercel.json`. Covers, icons, lazy chunks and PolyTrack ship with the deployment; the large `games/` folder stays in `.vercelignore` to fit Vercel's deployment size limit, so Cloudflare serves that part of the catalogue.
- **Netlify / Render (static front end):** the committed `netlify.toml` or `render.yaml` sets the build command, publish directory, SPA fallback and `/api/*` proxy. Use a Node 18+ build image; no extra build flags are needed. The proxy points at `https://games.mathclass.uk`; change that host in the config file if you deploy your own backend.

To add artwork for a new game, drop a 512px `covers/<game-id>.webp` or run `npm run build:covers` for feed games. `npm run build:cover-art` fills any gaps from the imported games' own art, and `npm run build:cover-meta` rebuilds the responsive renditions and `covers/meta.json`. The catalog build then marks every game with a local cover. A locally drawn cover is the last resort, so a card never falls back to an external screenshot service.

## Environment variables

Two runtime key types are used. They are not needed to build or browse the catalogue, and there are no client-side secrets: the hub Worker owns the D1 database for presence, page views, play counts and bug reports; chat messages, claimed names and photos live in Supabase. The Supabase project URL and publishable key are public and committed in `src/lib/hubApi.ts`; the chat Edge Function reads the Supabase secret key from Supabase's own function environment, while the Cloudflare site Worker keeps the Gemini moderation key and forwards it only on message posts, so no browser secret exists.

| Key | Where it goes | Required? | What it does |
| --- | --- | --- | --- |
| `GIPHY_API_KEY` | Vercel project → Settings → Environment Variables, a Cloudflare Worker secret, or `.env` locally | Optional | Overrides the server-side GIPHY key used by `/api/gifs`, `/api/media/gifs` and `/api/media/gif`. The server checks this value first, then the fallback constant in `worker-api.js` (Cloudflare) or `api/media/[type].js` (Vercel); that constant is empty until the site key is added. If neither is set, GIF search returns `503` and the chat picker falls back. |
| `GEMINI_API_KEY` | Cloudflare site Worker `math-class` secret (`npx wrangler secret put GEMINI_API_KEY --name math-class`) | Required for chat | Google AI Studio Gemini API key (`https://aistudio.google.com/api-keys`). The Cloudflare Worker keeps this key in its environment, not Supabase. On `POST /api/chat/messages` it adds the key to the server-to-server request, and the Edge Function calls Gemini with it before saving anything. Every message, including attached photos and captions, must pass that AI check. A flagged message is not saved and returns "Don't be a naughty boy."; a missing Cloudflare key or a failed Gemini call refuses the message with `503` and "Unable to send messages." instead of sending it unchecked. The key is never sent to the browser. |
| `GEMINI_MODERATION_MODEL` | Supabase Edge Function `polytrack-chat` secrets | Optional | Overrides the moderation model. Defaults to `gemini-3.5-flash-lite`, a current low-cost model with image input and structured output. |

```bash
# Cloudflare site Worker (worker.js)
npx wrangler secret put GIPHY_API_KEY          # optional override
npx wrangler secret put GEMINI_API_KEY --name math-class

# Supabase chat Edge Function (project efhwczxmqkhceamczhtx)
npx supabase functions deploy polytrack-chat --no-verify-jwt --project-ref efhwczxmqkhceamczhtx
```

You can also set `GEMINI_API_KEY` in the Cloudflare dashboard under the `math-class` Worker's Settings → Variables and Secrets, as a Secret. Do not set it in Supabase: the Worker forwards it to the Edge Function only for message posts. Redeploy `polytrack-chat` after changing the function source or model setting.

For Vercel, set `GIPHY_API_KEY` in the project's environment variables if you do not want to use the committed fallback. It is read only by `api/media/[type].js` and the Worker, never by the browser, and is not a `VITE_*` variable.

The site no longer uses `VERCEL_ORIGIN`: GIF search and FreeToGame pages are handled inside `worker-api.js`, so Cloudflare, Vercel and any custom domain use the same code. Vercel's copies live in `api/media/[type].js`.

Build scripts also accept optional, build-only variables such as `COVER_SCREENSHOT_ORIGIN`, `CHECK_BASE`, `GM_START`, `GM_PAGES`, `GM_REFRESH` and `FTG_REFRESH`; none are needed for a normal deploy.

## What the Cloudflare Worker does

`wrangler.jsonc` deploys `worker.js` as the `polytrack` Worker, with the repository root as its static asset directory. `run_worker_first` lists only `/api/*` and the site routes (`/`, `/games`, `/game/*`, `/genre/*`, `/settings`, `/bug`); every other file is answered by the asset store without running the Worker. It is a full deployment, not a static mirror.

Only the listed routes count against the Workers request limit. A catalog page needs a few dozen files (covers, chunks, fonts, `catalog.json`), so running the Worker on all of them costs a few dozen requests per visit; with the list above a visit costs one. Keep new static files out of `run_worker_first`, and put `Cache-Control` for them in `_headers`, which Cloudflare applies to asset responses only.

- **Site routes:** answers `/`, `/index.html`, `/games`, `/games/`, `/game/*`, `/genre/*`, `/settings`, `/bug` and the SPA routes behind them. All other files, including the games, covers, fonts and chunks, come from the asset store, and an unknown path gets `404.html` with a real 404.
- **Hub proxy:** forwards `/api/hub/*` to the D1-backed hub Worker at `https://polytrack-hub-api.sawyerbobk563.workers.dev`. That separate Worker owns presence, page views, play counts, game clicks, bug reports, newsletter signups, game flags and the temporary checkout tables.
- **Chat backend proxy:** forwards `/api/chat/*` to the Supabase `polytrack-chat` Edge Function, and `/api/chat/images/:id` to the public `chat-photos` Storage bucket. This keeps chat on the site's own origin when a school network blocks `supabase.co`.
- **Site APIs:** handles `/api/submissions`, `/api/gifs`, `/api/media/gifs`, `/api/media/gif` and `/api/media/ftg`. GIPHY and FreeToGame are served here directly, so the Worker does not depend on another deployment's origin.
- **Game proxies:** forwards `/api/mp/*` to `games.mathpapers.org`, `/api/g/*` to the configured external game hosts, `/api/proxy/*` to the listed CDNs, and `/api/cover` to the screenshot service. Vercel rewrites `/api/mp/*` to the Cloudflare game Worker at `https://polytrack.sawyerbobk563.workers.dev`, so the largest game traffic path does not run a Vercel Function and is cached at the edge.
- **Unknown APIs:** returns JSON `404` for an unknown `/api/*` path instead of `index.html`, so API clients never receive HTML.
- **Bindings:** only `ASSETS`. It does not own a database; the hub Worker's D1 database (`polytrack-hub-db`) is separate. `GIPHY_API_KEY` is the only optional Worker secret.

| Route | Served by |
| --- | --- |
| `/api/hub/*` | the D1 hub Worker (`polytrack-hub-api`) |
| `/api/chat/*`, `/api/chat/images/:id` | Supabase `polytrack-chat` Edge Function and `chat-photos` Storage |
| `/api/gifs`, `/api/media/gifs` | `worker-api.js` calls GIPHY directly |
| `/api/media/gif` | `worker-api.js` proxies a GIPHY image so blocked media hosts still load |
| `/api/media/ftg` | `worker-api.js` returns a sandboxed FreeToGame page |
| `/api/cover`, `/api/version`, `/api/mp/*`, `/api/proxy/og*` | `worker.js` |

Deploy or update it with:

```bash
npx wrangler deploy
npx wrangler secret put GIPHY_API_KEY   # optional override
```

The hub Worker source is `cf/polytrack-hub-worker.js` and its D1 binding manifest is `cf/polytrack-hub.manifest.json`. The browser calls the hardcoded hub URL directly for presence, play counts, game clicks and bug reports, with `/api/hub` as a fallback. The hub source allows every origin for the non-chat routes; redeploy that Worker after changing it so direct calls work on a custom domain. Its `/api/messages`, `/api/chat/username`, `/api/chat/images` and `/api/chat/images/:id` routes proxy to Supabase only for requests from `https://poly2.benlaunches.icu`, and the chat Worker route and Edge Function enforce the same origin. The old D1 chat path is retired, so no chat request reads or writes D1.

The chat backend source is `supabase/functions/polytrack-chat/index.ts`, with origin checks in `supabase/functions/polytrack-chat/access.ts`, Gemini moderation in `supabase/functions/polytrack-chat/moderation.ts`, its schema in `supabase/migrations/20261215210000_polytrack_chat.sql` and keyset paging function in `supabase/migrations/20261215213000_chat_history_paging.sql`. It runs in Supabase project `efhwczxmqkhceamczhtx` (`polytrack-chat`, JWT verification off) on four RLS-protected tables (`chat_messages`, `chat_usernames`, `chat_images`, `chat_rate_limits`) and the public `chat-photos` Storage bucket. Chat only runs on `poly2.benlaunches.icu`: the app hides the chat panel, links and settings on every other host, and the Edge Function and Workers reject requests whose `Origin` and `Referer` are not that HTTPS origin with `403`, `code: "origin_not_allowed"`. Messages and photos have no expiry. `/api/chat/messages` returns the newest page (up to 100 rows) with `hasMore` and a `nextCursor`; pass that cursor as `before` to load older pages, so the client can show the whole saved history. Before a message is saved, `POST /api/chat/messages` checks the display name and caption against `chatblockedwordlist.txt`, which the function loads from `https://poly2.benlaunches.icu/chatblockedwordlist.txt` and caches briefly. A listed word rejects the message with `422`, `code: "message_blocked"`, before Gemini is called or any name is claimed. If the list cannot be loaded and no good copy is cached, the message is refused with `503`, `code: "moderation_unavailable"`, instead of being saved unchecked. Then the function loads any attached photo and sends the display name, caption and photo to Gemini. A fixed server-side screen blocks racism, slurs (including leet and letter-separated forms), fights, violence and gun terms before Gemini is called, and the Gemini prompt blocks the same categories. A flagged message returns `422` with `code: "message_blocked"` and `error: "Don't be a naughty boy."`; no name is claimed and no row is inserted. A missing key, timeout, network error or malformed Gemini answer fails closed with `503`, `code: "moderation_unavailable"` and the message "Unable to send messages.". The browser calls `/api/chat/*` first and falls back to the Edge Function URL on static hosts without a proxy; images fall back to the public Storage URL. The publishable key in `src/lib/hubApi.ts` is public by design and only identifies the project; the Supabase secret key stays in Supabase's Edge Function environment, while `GEMINI_API_KEY` stays in the Cloudflare Worker environment and is forwarded only on message posts. No message can be stored unless the AI check runs and returns allowed; a missing Worker key or failed Gemini check fails closed with `503`. The main chat shows a first-open disclaimer and requires ticking \"I will be a good boy\" before messages load; the answer is remembered in this browser. After that, the browser limits sends to 5 messages per minute with a 5-second gap. The Edge Function also limits each IP to 20 messages per minute, 6 photo uploads per 10 minutes and 12 name claims per 10 minutes. To reconfigure a fork, change the Supabase origin in `src/lib/hubApi.ts`, `worker.js` and `vercel.json`, apply both migrations, create the `chat-photos` bucket, set `GEMINI_API_KEY` on the Cloudflare Worker, and deploy the Edge Function with `--no-verify-jwt`.

The site no longer has a bot challenge. Turnstile is gone from the browser, the Vercel functions and the Worker; chat sends are limited in the browser with localStorage and per IP by the chat Edge Function, bug posts still use the Worker's per-IP limit, and no Turnstile env vars are needed on either host.

## Improvement plan: retention, quality, satisfaction, ad revenue

Taken from the live `poly2.benlaunches.icu` mirror on 2026-12-02 — 58 listed games, four "coming soon" cards, and the home-page chat log — read against the routes above. Ordered by impact per hour of work.

### 1. Play games in-page instead of in a new tab

Every card opens the game in a new tab today. That means one pageview per visit, no ad impression while someone is actually playing, and a visitor lost completely if the game turns out to be dead. This is the highest-leverage change on the list.

- [ ] Add `/play/<slug>` that frames the game (`<iframe sandbox="allow-scripts allow-same-origin allow-pointer-lock">`) with title, controls note and tags, plus an "open in new tab / fullscreen" escape hatch for games that break when framed.
- [ ] Keep the direct `games/*.html` URLs working — mirrors and shared links depend on them.
- [ ] Track `play_start` separately from `play_click`, so the catalogue can tell "opened" from "actually played".
- [ ] Do the same for the subdomain-hosted titles (BitLife, Slope, Cut the Rope, Monster Truck, HexGL). Check frame and proxy headers per host before assuming they will embed.

### 2. Make the ✅ Verified badge mean something

The chat reports several dead games. In this category a kid who hits two broken games assumes the whole site is dead and does not come back.

- [ ] Nightly job (GitHub Action + Playwright) that loads each game at 1366×768, 1920×1080 and 390×844, clicks the start control, and asserts that something rendered.
- [ ] On failure, clear the verified badge and drop the game from "Most played". Write the result through the Worker's own flag routes (`/api/games/flags`); this site no longer reads them, so badges stay device-local until a shared read comes back.
- [ ] Re-check these first, reported by users: Retro Bowl (start button clipped), Basket Random, BitLife, Tiny Fishing (blocked), Flappy Bird, Slope, Moto X3M (keyboard stops working after switching tabs).
- [ ] Attach the last check result to bug reports, so a report arrives with a verdict already on it.

### 3. Discovery and social proof

- [ ] Public play counts currently read 22, 15, 4, 2, blank. That is negative social proof — hide counts under ~50, or replace them with "played today" or a rating.
- [ ] Sorting is "Most played" first, so a handful of games take nearly all the traffic and the other fifty are dead weight. Add a Game of the Day, three daily picks, and a random button.
- [ ] Per-game best score — local first, then the D1 hub worker. The cheapest reason for anyone to come back tomorrow.
- [ ] Resolve or date the four "coming soon" cards. An undated promise reads as an abandoned project.

### 4. Favourites that survive a cleared cache

Favourites are device-local (`localStorage`) today, and this audience moves between a school Chromebook and a phone.

- [ ] A 6-character sync code held in the hub worker — no email, no password, school-safe.
- [ ] Export/import favourites as a URL or a small file as the fallback.

### 5. Treat the chat as the retention feature

It is the only genuinely alive part of the site, and it is already where bug reports and game requests arrive.

- [ ] Per-game rooms, plus "N playing now" on the card (presence via the hub worker).
- [ ] Public "you asked, it's live" replies on requests — the Worker's own `/api/hub/submit-game` route still stores requests, though this site no longer has a submit form.
- [ ] Show the most recently fixed bug on the home page. It is visible proof the site is maintained.

### 6. Harden the panic and cloak path

- [ ] Panic must fire while focus is inside a game frame — that is the same root cause as the Moto X3M keyboard bug.
- [ ] Remember the disguise per tab, and make it reachable from every page, not just Settings.
- [ ] One key, no modifier.

### 7. Ad revenue

- [ ] Impressions per session is the real lever. Item 1 is worth more than any new ad unit.
- [ ] One slot above and one below the frame on `/play/*`, one on the home page. No interstitial before a game loads; if used at all, on exit only.
- [ ] Sell the existing "Ad space" box directly. A short media kit with sessions, countries and age band will beat a network CPM here, because school networks run ad blockers and most networks either reject or underpay unblocked-game traffic.
- [ ] Read the terms of each ad network you use before scaling it. Network policy on this content category is the usual cause of a sudden, total revenue loss.

### Risk worth naming

Several listed titles are commercial — Nitrome's Bad Ice-Cream, Bloons TD4, Retro Bowl, the Henry Stickmin series, Papa's Pizzeria. Hosting them without a licence is the one issue that can end the project outright (takedown, host suspension, or ad account ban), and the "Education" framing does not change that. A smaller catalogue of licensed or original games is the durable version of this site.
