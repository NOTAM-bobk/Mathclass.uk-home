# OpenFront (offline build)

This folder is a static build of OpenFront, https://github.com/openfrontio/OpenFrontIO
(upstream commit 2e931ad), set up to run from this site with no outside servers.

- Code: AGPL-3.0 (LICENSE-AGPL-3.0.txt). Map, flag and other files from the
  upstream `resources/` folder: CC BY-SA 4.0 (LICENSE-ASSETS.txt).
- The upstream `proprietary/` files (logo, key art, music, font) are NOT included.
  They were replaced with plain placeholders made for this build.
- Our changes to the source are in `math_class-offline.patch`: solo and tutorial
  only, a fetch/WebSocket guard that refuses other origins, no ad, analytics or
  captcha scripts, account/store menus hidden, and 13 maps kept.

Rebuild: clone upstream at 2e931ad, apply the patch, swap in placeholder
`proprietary/` files, remove the unused `resources/maps/*` folders, then
`npx vite build --base /games/openfront/` and render `static/index.html` with
`src/server/RenderHtml.ts` (`CDN_BASE=/games/openfront`).
