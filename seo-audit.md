# SEO audit — mathclass.uk / games.mathclass.uk

Date: 2026-12-12. Scope: the live hub at https://games.mathclass.uk and this repo
(`Mathclass-network/math_class-games`). Search Console property `sc-domain:mathclass.uk`.

## What Search Console showed

- Search results, last 90 days: 19 impressions, 0 clicks. Every query is a brand
  misspelling ("class matt", "maths class") or a generic "mathclass". No query
  contains "unblocked games".
- URL inspection, https://games.mathclass.uk/ — **Excluded by 'noindex' tag**
  (`BLOCKED_BY_META_TAG`), last crawl 2026-11-27.
- URL inspection, https://mathclass.uk/ — "Alternate page with proper canonical
  tag", Google's canonical is https://games.mathclass.uk/.
- Sitemaps: one, https://mathclass.uk/sitemap.xml, 729 URLs submitted, **0 indexed**,
  0 errors, last downloaded 2026-12-11.
- https://games.mathclass.uk/sitemap.xml did not exist.

## Findings, worst first

1. **The hub is noindex for every crawler.** `index.html` had
   `robots: noindex, nofollow, noarchive, nosnippet, noimageindex, notranslate, noai, noimageai`
   plus `googlebot` and `bingbot` noindex. This is the single reason the site has
   no search traffic. Fix: `index, follow, max-image-preview:large`. **FIXED.**
2. **`robots.txt` blocked the whole site.** `Disallow: /` with only `/$` and
   `/index.html$` allowed. No `Sitemap:` line. Fix: `Allow: /`, keep only the
   private paths out, and point at the sitemap. **FIXED.**
3. **There was no sitemap for the hub.** Fix: new `sitemap.xml` with the hub URL.
   The 729 game URLs are in the mathclass.uk sitemap, which is a different repo.
   **FIXED (hub).** Game URLs left as they are.
4. **The title was `math_games`** — 10 characters, no target words. The runtime also
   rewrote the tab title to that same string on every load (`DEFAULT_PAGE_TITLE`),
   so a fix in the HTML alone would have been undone. Fix: 48-character title with
   "unblocked games", in both places. **FIXED.**
5. **The meta description had no target words** and no game count. Fix: 143-character
   description that leads with "Play unblocked games in your browser". **FIXED.**
6. **No canonical tag.** `/`, `/index.html`, `/games` and every mirror served the
   same app with no canonical. Fix: `<link rel="canonical" href="https://games.mathclass.uk/">`
   plus `og:url`. **FIXED.**
7. **The only H1 was sr-only and said "math_games — browser games for a study
   break"**, with no target words. Fix: text now reads "Unblocked games for a study
   break — play free browser games on math_games". It stays sr-only, so the visual
   design is unchanged. **FIXED.**
8. **No structured data anywhere.** Fix: `WebSite` + `WebPage` JSON-LD in the head
   (valid, parses as JSON). **FIXED.**
   Left: `ItemList` and `VideoGame`. Both need a list of real game URLs, and the
   hub's game pages are generated game files, so this needs a build step. See 9.
9. **Game pages have no head at all.** `games/rb.html` (and the other 90 local game
   pages) carry only a charset tag, ZIP loader and the game payload — no title, no
   description, no H1, no canonical. They cannot rank. Fix needs a per-game head in
   the generated game files. **LEFT** — it changes game files, which is out of
   scope here, and the rich per-game pages already live on mathclass.uk (`/game/<id>`)
   in the other repo.
10. **A crawler gets an empty app shell.** `#root` is empty in the HTML; every game
    card and shelf heading appears only after React runs. Google renders JS, but
    this slows discovery and drops rich results. Title, description, canonical,
    robots and JSON-LD are now in the static HTML. **LEFT (by design, SPA).**
11. **Genres are filters, not URLs.** "See all" and the side nav change state with no
    `pushState`, so there are no crawlable category pages and no category-page
    internal links. Adding routes would change app structure and design. **LEFT.**
12. **The Vercel mirror sends `X-Robots-Tag: noindex`.** Left on purpose: it is a
    mirror, and the canonical now points every host at games.mathclass.uk.
13. **Cover images have no `width`/`height`.** They sit in a fixed-aspect box
    (16:10) and already use `srcset`, `loading="lazy"` and `decoding="async"`, so
    there is no layout shift. **LEFT** — no measured gain.
14. **`404.html` had no robots meta.** Fix: `noindex, follow`. **FIXED.**

## Speed signals

`dist/home.bundle-*.js` is 512 KB, `dist/styles.css` is prebuilt, and the Allo font
is self-hosted with a preload. The bundle is the biggest file. No change made: the
code is minified and split already, and a rewrite is outside an SEO fix.

## Not checked

- Live HTML was fetched through a renderer, not raw `curl` (the sandbox could not
  resolve `games.mathclass.uk`), so header and status codes were read in Search
  Console instead.
- Broken links and 404s: the rendered home page's card links all resolve to catalog
  URLs; no site-wide crawl was run.

## Search Console action

Resubmit https://games.mathclass.uk/sitemap.xml under `sc-domain:mathclass.uk` after
the deploy. Nothing else in Search Console was changed.
