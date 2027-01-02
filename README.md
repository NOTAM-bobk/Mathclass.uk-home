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
| **Home mosaic** | Mixed-size square cover tiles on a bright green Duck Math board for the popular games, Jump back in, All games and search results, with a top-left box for search, Sites, Discord, Settings and account. |
| **Similar games** | Each game page suggests games like the one you are playing, by genre, tags and series. |
| **Optional account** | Sign in from the account menu to save progress in supported popular games across devices. Each game page says whether it saves to an account, and the account dialog lists the saving games. Accounts inactive for 35 days are deleted with their saves. |
| **Your device, your data** | Favourites, recently played games and guest progress remain on the current device. |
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

Ready-to-paste embed codes for the ten most-played games and one hub block that lists all ten are in [embeds/google-sites/README.md](embeds/google-sites/README.md). Each game block is self-contained and tries the mirrors in order on its own, so it keeps working when `poly2.benlaunches.icu` or another host is blocked. The game list, mirror order and generated files live in `scripts/build-google-sites-embeds.mjs`; run `npm run build:embeds` after changing it. The Google Sites chat embed was removed: the site has no chat.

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

Each button creates a fresh copy in your account and deploys from `main`. Cloudflare runs the full application and API. Vercel serves only the plain white off page in `vercel-off/`. Netlify and Render serve the static front end and proxy `/api/*` to the primary Cloudflare deployment at `games.mathclass.uk`, so game, account and hub routes work through the same backend, and no second origin is needed.

The `*.workers.dev` aliases only expose the game and version routes; the full API is on `games.mathclass.uk`.

| Host | What you get | After the first deploy |
| --- | --- | --- |
| **Vercel** | Off page only: `vercel.json` publishes `vercel-off/index.html` with a noindex header and clears old browser data. | Nothing to configure. Use Cloudflare, Netlify or Render for a live copy. |
| **Cloudflare Workers** | Full app: `worker.js`, `worker-api.js` and every static file through `wrangler.jsonc`. | Set the Worker secrets listed under [Environment variables](#environment-variables). The button uses Workers Builds. |
| **Netlify** | Static front end with `netlify.toml`; `/api/*` is proxied to `games.mathclass.uk`. | No build secrets. Games, accounts and hub routes work. |
| **Render** | Static front end with `render.yaml`; `/api/*` is proxied to `games.mathclass.uk`. | Same scope as Netlify. |

The repo is self-contained: every game cover lives in `covers/`, the catalog is committed as `catalog.json`, and no image API or screenshot service is needed at runtime. A fork deploys as-is.

```bash
git clone https://github.com/<you>/math_class.git
cd math_class
npm ci
npm run build
```

- **Cloudflare (complete copy):** `npx wrangler deploy`. The Worker serves the repo's static assets, including `games/`, `0.5.0/` and `covers/`. See [what the Cloudflare Worker does](#what-the-cloudflare-worker-does).
- **poly2 mirror (automatic):** `.github/workflows/deploy-poly2.yml` deploys every push to `main` to the `math-class` Worker in the `mathclass:netowrk` account, which serves `poly2.benlaunches.icu`. Add one repository secret, `CLOUDFLARE_API_TOKEN` (Account → Workers Scripts: Edit); the account ID, Worker name and mirror URL are built in. Add `PLAYER_PROXY_SECRET` too, so the same job can store the account proxy secret on the `math-class` Worker. Without the token the job tests, builds and skips the deploy, so forks need no setup. `games.mathclass.uk` is built by Cloudflare Workers Builds from `main` as the `mathclass-uk-home` Worker in the `Sawyerbobk563@gmail.com's Account` Cloudflare account (`ce322d99993676efbad8d276da447f55`); give that Worker the same `PLAYER_PROXY_SECRET` under Settings → Variables and Secrets (or add a token for that account). Wrangler deploys keep existing secrets.
- **Vercel:** the project is deliberately switched off. `vercel.json` publishes only the plain white `vercel-off/` page with a noindex header; the live deployment is the poly2 Worker.
- **Netlify / Render (static front end):** the committed `netlify.toml` or `render.yaml` sets the build command, publish directory, SPA fallback and `/api/*` proxy. Use a Node 18+ build image; no extra build flags are needed. The proxy points at `https://games.mathclass.uk`; change that host in the config file if you deploy your own backend.

To add artwork for a new game, drop a 512px `covers/<game-id>.webp` or run `npm run build:covers` for feed games. `npm run build:cover-art` fills any gaps from the imported games' own art, and `npm run build:cover-meta` rebuilds the responsive renditions and `covers/meta.json`. The catalog build then marks every game with a local cover. A locally drawn cover is the last resort, so a card never falls back to an external screenshot service.

## Environment variables

No runtime keys are needed to build, browse or deploy the site, and there are no client-side secrets.

- The hub Worker owns the D1 database for presence, page views, play counts and bug reports. Its URL is hardcoded in `src/lib/hubApi.ts`.
- Player accounts and saved progress live in Supabase (project `lcqqynkfmzkbrzipmxxn`) behind the `polytrack-player` Edge Function. Its URL and publishable key are public and committed in `src/lib/account.ts`; the Edge Function reads the Supabase service role key from Supabase's own function environment, so it never reaches the browser or the Cloudflare Worker.
- The old `GIPHY_API_KEY`, `GEMINI_API_KEY` and `GEMINI_MODERATION_MODEL` secrets are no longer used: chat, GIF search and moderation were removed.

To deploy the account backend after changing its source:

```bash
# Supabase Edge Function (project lcqqynkfmzkbrzipmxxn), JWT verification off
npx supabase functions deploy polytrack-player --no-verify-jwt --project-ref lcqqynkfmzkbrzipmxxn
```

Apply `supabase/migrations/20270102000000_game_accounts.sql`, `supabase/migrations/20270102000001_game_accounts_cron.sql` and `supabase/migrations/20270102000002_game_hub_session_cleanup.sql` in the Supabase SQL editor (or with `supabase db push`) on a new project. The second migration turns on `pg_cron` and schedules the hourly `game-hub-purge-inactive` job; the job deletes players, sessions and saves 35 days after the last activity, and clears expired sessions and old rate-limit rows.

FreeToGame pages are handled inside `worker-api.js`, so Cloudflare and any custom domain use the same code. Vercel's copy lives in `api/media/[type].js`.

Build scripts also accept optional, build-only variables such as `COVER_SCREENSHOT_ORIGIN`, `CHECK_BASE`, `GM_START`, `GM_PAGES`, `GM_REFRESH` and `FTG_REFRESH`; none are needed for a normal deploy.

## What the Cloudflare Worker does

`wrangler.jsonc` deploys `worker.js` as the `polytrack` Worker, with the repository root as its static asset directory. `run_worker_first` lists only `/api/*` and the site routes (`/`, `/games`, `/game/*`, `/genre/*`, `/settings`, `/bug`); every other file is answered by the asset store without running the Worker. It is a full deployment, not a static mirror.

Only the listed routes count against the Workers request limit. A catalog page needs a few dozen files (covers, chunks, fonts, `catalog.json`), so running the Worker on all of them costs a few dozen requests per visit; with the list above a visit costs one. Keep new static files out of `run_worker_first`, and put `Cache-Control` for them in `_headers`, which Cloudflare applies to asset responses only.

- **Site routes:** answers `/`, `/index.html`, `/games`, `/games/`, `/game/*`, `/genre/*`, `/settings`, `/bug` and the SPA routes behind them. All other files, including the games, covers, fonts and chunks, come from the asset store, and an unknown path gets `404.html` with a real 404.
- **Hub proxy:** forwards `/api/hub/*` to the D1-backed hub Worker at `https://polytrack-hub-api.sawyerbobk563.workers.dev`. That separate Worker owns presence, page views, play counts, game clicks, bug reports, newsletter signups, game flags and the temporary checkout tables.
- **Account proxy:** forwards `/api/account/*` to the Supabase `polytrack-player` Edge Function and passes the visitor IP in `x-player-ip` for the sign-up and sign-in rate limits. Only requests from `https://poly2.benlaunches.icu` and `https://games.mathclass.uk` are accepted; any other hostname, `Origin` or `Referer` gets `403`, `code: "origin_not_allowed"`. The function repeats the same host and origin check.
- **Site APIs:** handles `/api/submissions` and `/api/media/ftg`. FreeToGame is served here directly, so the Worker does not depend on another deployment's origin.
- **Game proxies:** forwards `/api/mp/*` to `games.mathpapers.org`, `/api/g/*` to the configured external game hosts, `/api/proxy/*` to the listed CDNs, and `/api/cover` to the screenshot service.
- **Unknown APIs:** returns JSON `404` for an unknown `/api/*` path instead of `index.html`, so API clients never receive HTML.
- **Bindings:** only `ASSETS`. It does not own a database; the hub Worker's D1 database (`polytrack-hub-db`) is separate. No Worker secrets are required.

| Route | Served by |
| --- | --- |
| `/api/account/*` | Supabase `polytrack-player` Edge Function through the Worker proxy |
| `/api/hub/*` | the D1 hub Worker (`polytrack-hub-api`) |
| `/api/media/ftg` | `worker-api.js` returns a sandboxed FreeToGame page |
| `/api/cover`, `/api/version`, `/api/mp/*`, `/api/proxy/og*` | `worker.js` |

Deploy or update it with:

```bash
npx wrangler deploy
```

The hub Worker source is `cf/polytrack-hub-worker.js` and its D1 binding manifest is `cf/polytrack-hub.manifest.json`. The browser calls the hardcoded hub URL directly for presence, play counts, game clicks and bug reports, with `/api/hub` as a fallback. The hub source allows every origin for these routes; redeploy that Worker after changing it so direct calls work on a custom domain.

The account backend source is `supabase/functions/polytrack-player/index.ts`, with its schema in `supabase/migrations/20270102000000_game_accounts.sql`, the hourly purge job in `supabase/migrations/20270102000001_game_accounts_cron.sql` and a cleanup migration `supabase/migrations/20270102000002_game_hub_session_cleanup.sql` that also removes expired sessions. It runs in Supabase project `lcqqynkfmzkbrzipmxxn` (`polytrack-player`, JWT verification off) on four RLS-protected tables (`game_hub_players`, `game_hub_sessions`, `game_hub_saves`, `game_hub_attempts`) that are reachable only through the Edge Function. Passwords are stored as PBKDF2-SHA256 hashes (120k iterations, per-user salt); sessions use random tokens stored as SHA-256 hashes. Sign-up and sign-in are rate limited per IP. Only the Cloudflare Worker may call the function: it adds the shared `PLAYER_PROXY_SECRET` in `x-player-proxy` (store the same value in the Supabase function secrets and as the GitHub repository secret `PLAYER_PROXY_SECRET`; the deploy workflow syncs it to the Worker), and the function refuses direct calls with `403` `code: "proxy_required"` and refuses to run with `503` `code: "proxy_not_configured"` when its secret is missing. The browser uses only the Worker proxy; there is no direct fallback. The function still accepts only the live site hosts (`https://poly2.benlaunches.icu`, `https://games.mathclass.uk`) and saves only for the 13 popular games listed in `src/lib/cloudSaves.ts` (`ACCOUNT_SAVE_GAMES`, kept identical to the server allowlist by a test), up to 300 KB and 500 keys per game. Those are the popular games whose progress lives in same-origin browser storage; the game page says "Saves to your account" or "Not saved to your account" and the account dialog lists them. The hub's own keys are an explicit list (`HUB_STORAGE_KEYS` plus the `polytrack_game_save:` and `polytrack_game_keys:` prefixes), kept identical in `src/lib/gameSave.ts` and the Edge Function by a test; never filter by a blanket `polytrack_` prefix, because PolyTrack itself saves under `polytrack_v3_*` and `polytrack_v4_*`. `game_hub_purge_inactive()` deletes players (with their sessions and saves) whose `last_seen_at` is older than 35 days; `pg_cron` runs it hourly, and sign-up and sign-in also call it. The client reads a cloud save once when a popular game opens, keeps newer local progress over an older cloud copy, and writes only when the game's stored keys changed, at most every 45 seconds, on exit and when the tab is hidden or unloaded. A signed-in visit also sends `POST /api/account/touch` at most once a day so an account stays active while the site is used. This keeps free-tier limits low.

The site no longer has a bot challenge. Turnstile is gone from the browser, the Worker and Vercel; bug reports use the hub Worker's per-IP limit, account sign-up and sign-in are limited in the Edge Function, and no Turnstile env vars are needed on either host.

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
