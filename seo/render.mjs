// Shared SEO rendering.
//
// The static build (scripts/build-seo.mjs) and the Cloudflare Worker
// (worker.js) both use these functions, so a page has the same head tags,
// structured data and crawlable text whether it was prerendered at build time
// or injected when a game page is requested.
//
// Everything here is pure: no DOM, no filesystem and no network, so it can run
// in Workers, in Node and in the test runner.

export const SITE_URL = "https://games.mathclass.uk";
export const SITE_NAME = "math_games";
export const SITE_ALTERNATE_NAME = "Math Class Games";
export const SITE_LOGO = `${SITE_URL}/images/app-icon-512.png`;
export const OG_IMAGE_PATH = "/images/og-cover.jpg";
export const OG_IMAGE = `${SITE_URL}${OG_IMAGE_PATH}`;
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

export const ROBOTS_INDEX =
  "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

export const HOME_TITLE = "Unblocked Games at School – Free Browser Games | math_games";
export const HOME_DESCRIPTION =
  "Play 1,500+ free unblocked games at school — action, puzzles, driving and classics like Slope and BitLife. No downloads, no sign-in, Chromebook-ready.";
export const HOME_KEYWORDS =
  "unblocked games, unblocked games at school, unblocked games 66, free browser games, school games, chromebook games, play games at school, unblocked games for school";

export const HEAD_START = "<!-- seo:head:start -->";
export const HEAD_END = "<!-- seo:head:end -->";
export const PRERENDER_START = "<!-- seo:prerender:start -->";
export const PRERENDER_END = "<!-- seo:prerender:end -->";
export const GAME_META_START = "<!-- seo:game-meta:start -->";
export const GAME_META_END = "<!-- seo:game-meta:end -->";

const HTML_ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  times: "×",
  divide: "÷",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  rsquo: "’",
  lsquo: "‘",
  ldquo: "“",
  rdquo: "”",
  copy: "©",
  reg: "®",
  trade: "™",
  deg: "°",
  middot: "·",
  bull: "•",
  apos: "'",
};

/** Turns catalog text (which can carry entities and markdown) into plain text. */
export function cleanText(value) {
  return String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&(#x?[0-9a-f]+|[a-z][a-z0-9]*);/gi, (match, code) => {
      const key = String(code).toLowerCase();
      if (Object.prototype.hasOwnProperty.call(HTML_ENTITIES, key)) return HTML_ENTITIES[key];
      const numeric = key.startsWith("#x")
        ? parseInt(key.slice(2), 16)
        : key.startsWith("#")
          ? parseInt(key.slice(1), 10)
          : NaN;
      if (!Number.isFinite(numeric) || numeric < 1 || numeric > 0x10ffff) return match;
      try {
        return String.fromCodePoint(numeric);
      } catch {
        return match;
      }
    })
    .replace(/\*\*|__|`/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Escapes text for an HTML text node or a quoted attribute. */
export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Escapes text for XML text nodes (sitemap). */
export function escapeXml(value) {
  return escapeHtml(value);
}

/** Shortens text on a word boundary so meta descriptions stay complete words. */
export function trimText(value, max = 158) {
  const text = cleanText(value);
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const boundary = cut.lastIndexOf(" ");
  const body = (boundary > max * 0.6 ? cut.slice(0, boundary) : cut).replace(/[.,;:\s]+$/, "");
  return `${body}…`;
}

/** The URL the game's own landing page is served from. */
export function gamePath(id) {
  return `/game/${encodeURIComponent(String(id))}`;
}

/** Absolute, canonical URL for a game landing page. */
export function gameUrl(id) {
  return `${SITE_URL}${gamePath(id)}`;
}

/** Long, unique meta description for a game page. */
export function gameDescription(game, max = 158) {
  const name = cleanText(game?.name);
  const description = cleanText(game?.description);
  return trimText(`Play ${name} unblocked in your browser. ${description}`, max);
}

/** Game page title: the game name first, the target phrase second. */
export function gameTitle(game) {
  const name = cleanText(game?.name);
  return `${name} – Play Unblocked Online | ${SITE_NAME}`;
}

/** A page count such as "1,500+" from the number of indexable games. */
export function gameCountLabel(total) {
  if (!Number.isFinite(total) || total <= 0) return "1,500+";
  return `${(Math.floor(total / 100) * 100).toLocaleString("en-US")}+`;
}

/** Entries that get a landing page and a sitemap entry. */
export function indexableGames(catalog) {
  if (!Array.isArray(catalog)) return [];
  return catalog.filter((game) => {
    if (!game || typeof game.id !== "string" || !game.id) return false;
    if (game.disabled) return false;
    if (typeof game.url !== "string" || !game.url) return false;
    const tags = Array.isArray(game.tags) ? game.tags : [];
    // The network's own chat, video and AI tools are not games.
    if (tags.includes("Tools")) return false;
    return true;
  });
}

/** Picks the games the site links to from its crawlable "popular" block. */
export function pickPopular(games, ids = [], limit = 24) {
  const byId = new Map((games || []).map((game) => [game.id, game]));
  const picks = [];
  const seen = new Set();
  for (const id of ids) {
    const game = byId.get(id);
    if (!game || seen.has(game.id)) continue;
    seen.add(game.id);
    picks.push(game);
    if (picks.length >= limit) return picks;
  }
  for (const game of games || []) {
    if (picks.length >= limit) break;
    if (seen.has(game.id)) continue;
    seen.add(game.id);
    picks.push(game);
  }
  return picks;
}

/** Six same-genre games (falling back to catalog order) for a game page. */
export function selectRelated(games, game, count = 6) {
  const pool = (games || []).filter(
    (entry) => entry && entry.id !== game?.id && !entry.disabled && entry.url,
  );
  const tags = Array.isArray(game?.tags) ? game.tags : [];
  const sameGenre = tags.length
    ? pool.filter((entry) => Array.isArray(entry.tags) && entry.tags.includes(tags[0]))
    : [];
  const picks = [];
  const seen = new Set();
  for (const entry of [...sameGenre, ...pool]) {
    if (picks.length >= count) break;
    if (seen.has(entry.id)) continue;
    seen.add(entry.id);
    picks.push(entry);
  }
  return picks;
}

/** True when a path is a game landing page, and returns its id. */
export function parseGameId(pathname) {
  const match = /^\/game\/([A-Za-z0-9._~-]+)\/?$/.exec(String(pathname || ""));
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
}

function metaTag(attribute, key, content) {
  return `<meta ${attribute}="${key}" content="${escapeHtml(content)}">`;
}

function linkTag(rel, href, extra = "") {
  return `<link rel="${rel}" href="${escapeHtml(href)}"${extra}>`;
}

function jsonLdScript(id, schema) {
  const json = JSON.stringify(schema).replace(/</g, "\\u003c");
  return `<script type="application/ld+json" id="${id}">${json}</script>`;
}

/** Replaces everything between two marker comments, keeping the markers. */
export function replaceMarked(html, startMarker, endMarker, replacement) {
  const start = html.indexOf(startMarker);
  if (start === -1) return null;
  const end = html.indexOf(endMarker, start + startMarker.length);
  if (end === -1) return null;
  return (
    html.slice(0, start + startMarker.length) +
    "\n" +
    replacement +
    "\n" +
    html.slice(end)
  );
}

/** Assembles the full head block for a page. */
function renderHead({
  title,
  description,
  keywords,
  canonical,
  ogType = "website",
  image = OG_IMAGE,
  imageAlt,
  jsonLdId,
  jsonLd,
}) {
  const lines = [
    `<title>${escapeHtml(title)}</title>`,
    metaTag("name", "description", description),
  ];
  if (keywords) lines.push(metaTag("name", "keywords", keywords));
  lines.push(
    metaTag("name", "robots", ROBOTS_INDEX),
    metaTag("name", "googlebot", ROBOTS_INDEX),
    metaTag("name", "bingbot", ROBOTS_INDEX),
    linkTag("canonical", canonical),
    metaTag("property", "og:type", ogType),
    metaTag("property", "og:site_name", SITE_NAME),
    metaTag("property", "og:title", title),
    metaTag("property", "og:description", description),
    metaTag("property", "og:url", canonical),
    metaTag("property", "og:image", image),
    metaTag("property", "og:image:width", String(OG_IMAGE_WIDTH)),
    metaTag("property", "og:image:height", String(OG_IMAGE_HEIGHT)),
    metaTag(
      "property",
      "og:image:alt",
      imageAlt || `${SITE_NAME} — unblocked games at school`,
    ),
    metaTag("property", "og:locale", "en_US"),
    metaTag("name", "twitter:card", "summary_large_image"),
    metaTag("name", "twitter:title", title),
    metaTag("name", "twitter:description", description),
    metaTag("name", "twitter:image", image),
    metaTag(
      "name",
      "twitter:image:alt",
      imageAlt || `${SITE_NAME} — unblocked games at school`,
    ),
  );
  // The site graph never changes between routes; the page graph does. Keeping
  // them in separate scripts lets the client swap one without the other.
  lines.push(jsonLdScript("seo-site-jsonld", renderSiteJsonLd()));
  if (jsonLd) lines.push(jsonLdScript(jsonLdId, jsonLd));
  return lines.join("\n    ");
}

/** Site-level structured data: who publishes the hub and how to search it. */
function siteGraph() {
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: `${SITE_URL}/`,
    name: SITE_NAME,
    alternateName: [SITE_ALTERNATE_NAME, "Unblocked Games at School"],
    description: HOME_DESCRIPTION,
    inLanguage: "en",
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

function organizationNode() {
  return {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_ALTERNATE_NAME,
    alternateName: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: { "@type": "ImageObject", url: SITE_LOGO, width: 512, height: 512 },
  };
}

function listItem(position, game) {
  return {
    "@type": "ListItem",
    position,
    name: cleanText(game.name),
    url: gameUrl(game.id),
  };
}

/** Site-level structured data, present on every page. */
export function renderSiteJsonLd() {
  return { "@context": "https://schema.org", "@graph": [siteGraph(), organizationNode()] };
}

/** Structured data for the catalog home page. */
export function renderHomeJsonLd({ popular = [], faq = [] } = {}) {
  const graph = [
    {
      "@type": "CollectionPage",
      "@id": `${SITE_URL}/#webpage`,
      url: `${SITE_URL}/`,
      name: "Unblocked Games at School",
      description: HOME_DESCRIPTION,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@type": "Thing", name: "Unblocked browser games for school breaks" },
      inLanguage: "en",
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: OG_IMAGE,
        width: OG_IMAGE_WIDTH,
        height: OG_IMAGE_HEIGHT,
      },
    },
  ];
  if (popular.length) {
    graph.push({
      "@type": "ItemList",
      name: "Popular unblocked games",
      numberOfItems: popular.length,
      itemListOrder: "https://schema.org/ItemListOrderDescending",
      itemListElement: popular.map((game, index) => listItem(index + 1, game)),
    });
  }
  if (faq.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: faq.map((entry) => ({
        "@type": "Question",
        name: cleanText(entry.q),
        acceptedAnswer: { "@type": "Answer", text: cleanText(entry.a) },
      })),
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

/** Structured data for one game landing page. */
export function renderGameJsonLd(game) {
  const name = cleanText(game.name);
  const image = `${SITE_URL}/covers/${encodeURIComponent(game.id)}.webp`;
  // The site nodes live in their own script on every page (renderSiteJsonLd),
  // so the @id references below always resolve.
  const graph = [
    {
      "@type": "VideoGame",
      "@id": `${gameUrl(game.id)}#game`,
      name,
      url: gameUrl(game.id),
      description: gameDescription(game, 300),
      image: { "@type": "ImageObject", url: image, width: 512, height: 512 },
      applicationCategory: "GameApplication",
      applicationSubCategory: Array.isArray(game.tags) ? game.tags.slice(0, 3).join(", ") : undefined,
      operatingSystem: "Any modern browser",
      gamePlatform: "Web browser",
      inLanguage: "en",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD", availability: "https://schema.org/InStock" },
      publisher: { "@id": `${SITE_URL}/#organization` },
      isPartOf: { "@id": `${SITE_URL}/#website` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${gameUrl(game.id)}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Unblocked games", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name, item: gameUrl(game.id) },
      ],
    },
  ];
  return { "@context": "https://schema.org", "@graph": graph };
}

function prerenderStyle() {
  return `<style>
      #seo-prerender{position:fixed;inset:0;z-index:998;overflow-y:auto;background:#111112;color:#f4f4f5;font-family:Geist,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;line-height:1.6}
      #seo-prerender .seo-page{max-width:52rem;margin:0 auto;padding:2rem 1.25rem 4rem}
      #seo-prerender h1{font-size:clamp(1.6rem,4vw,2.2rem);line-height:1.15;margin:.35rem 0 1rem;letter-spacing:-.02em}
      #seo-prerender h2{font-size:1.05rem;margin:2rem 0 .55rem}
      #seo-prerender h3{font-size:.95rem;margin:1.2rem 0 .35rem}
      #seo-prerender p,#seo-prerender li{color:#c9c9cf;font-size:.95rem;margin:.5rem 0}
      #seo-prerender a{color:#fbbf24;text-decoration:underline;text-underline-offset:2px}
      #seo-prerender .seo-eyebrow{font-size:.72rem;letter-spacing:.14em;text-transform:uppercase;color:#a1a1aa;margin:0}
      #seo-prerender ul{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:.35rem 1rem;margin:.25rem 0 0}
      #seo-prerender details{border-top:1px solid rgba(255,255,255,.08);padding:.7rem 0}
      #seo-prerender summary{cursor:pointer;color:#f4f4f5;font-weight:600;font-size:.95rem}
      #seo-prerender .seo-play{display:inline-block;margin:.5rem 0;padding:.55rem 1.1rem;border-radius:999px;background:#fff;color:#09090b;font-weight:600;text-decoration:none}
      @media (prefers-reduced-motion:reduce){#seo-prerender *{scroll-behavior:auto}}
    </style>`;
}

function prerenderShell(inner) {
  return `<div id="seo-prerender">
    ${prerenderStyle()}
    <div class="seo-page">${inner}</div>
  </div>`;
}

function gameLinkList(games) {
  return games
    .map(
      (game) =>
        `<li><a href="${escapeHtml(gamePath(game.id))}">${escapeHtml(cleanText(game.name))}</a></li>`,
    )
    .join("\n        ");
}

/** The crawlable version of the home page, served in the initial HTML. */
export function renderHomePrerender({ content, popular = [], total = 0 }) {
  const intro = Array.isArray(content?.intro) ? content.intro : [];
  const categories = Array.isArray(content?.categories) ? content.categories : [];
  const faq = Array.isArray(content?.faq) ? content.faq : [];
  const count = gameCountLabel(total);
  const inner = `        <p class="seo-eyebrow">${escapeHtml(cleanText(content?.eyebrow || "Unblocked games, free in your browser"))}</p>
        <h1>${escapeHtml(cleanText(content?.heading || "Unblocked Games at School"))}</h1>
${intro.map((paragraph) => `        <p>${escapeHtml(cleanText(paragraph).replace(/1,500\+/g, count))}</p>`).join("\n")}
        <nav aria-label="Browse unblocked games by genre">
          <h2>Browse unblocked games by genre</h2>
          <ul>
            <li><a href="/">All ${escapeHtml(count)} games</a></li>
${categories
  .map(
    (category) =>
      `            <li><a href="/?c=${escapeHtml(category.slug)}">${escapeHtml(cleanText(category.label))}</a></li>`,
  )
  .join("\n")}
          </ul>
        </nav>
        <section aria-labelledby="seo-popular-heading">
          <h2 id="seo-popular-heading">Popular unblocked games</h2>
          <ul>
        ${gameLinkList(popular)}
          </ul>
        </section>
        <section aria-labelledby="seo-faq-heading">
          <h2 id="seo-faq-heading">Unblocked games: frequently asked questions</h2>
${faq
  .map(
    (entry) =>
      `          <details><summary>${escapeHtml(cleanText(entry.q))}</summary><p>${escapeHtml(cleanText(entry.a))}</p></details>`,
  )
  .join("\n")}
        </section>`;
  return prerenderShell(inner);
}

/** The crawlable version of a game page, served in the initial HTML. */
export function renderGamePrerender(game, related = []) {
  const name = cleanText(game.name);
  const playUrl = /^https?:\/\//.test(String(game.url)) ? game.url : `${SITE_URL}${game.url}`;
  const tags = (Array.isArray(game.tags) ? game.tags : [])
    .slice(0, 6)
    .map((tag) => escapeHtml(cleanText(tag)))
    .join(" · ");
  const inner = `        <p class="seo-eyebrow">Unblocked game</p>
        <h1>${escapeHtml(name)}</h1>
        <p>${escapeHtml(gameDescription(game, 400))}</p>
        <p><a class="seo-play" href="${escapeHtml(playUrl)}">Play ${escapeHtml(name)}</a></p>
        <p><a href="/">All unblocked games</a> · <a href="/?c=action">Action games</a> · <a href="/?c=puzzle">Puzzle games</a></p>
${tags ? `        <p>Tags: ${tags}</p>` : ""}
        <section aria-labelledby="seo-related-heading">
          <h2 id="seo-related-heading">More unblocked games like ${escapeHtml(name)}</h2>
          <ul>
        ${gameLinkList(related)}
          </ul>
        </section>`;
  return prerenderShell(inner);
}

/** Full head block for the catalog home page. */
export function renderHomeHead({ popular = [], faq = [] } = {}) {
  return renderHead({
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    keywords: HOME_KEYWORDS,
    canonical: `${SITE_URL}/`,
    imageAlt: `${SITE_NAME} — free unblocked games at school`,
    jsonLdId: "seo-page-jsonld",
    jsonLd: renderHomeJsonLd({ popular, faq }),
  });
}

/** Full head block for one game landing page. */
export function renderGameHead(game) {
  const name = cleanText(game.name);
  const tags = (Array.isArray(game.tags) ? game.tags : []).map(cleanText).filter(Boolean);
  return renderHead({
    title: gameTitle(game),
    description: gameDescription(game),
    keywords: [name, `${name} unblocked`, `play ${name} online`, ...tags.slice(0, 5)]
      .join(", ")
      .toLowerCase(),
    canonical: gameUrl(game.id),
    imageAlt: `${name} — play unblocked on ${SITE_NAME}`,
    jsonLdId: "seo-page-jsonld",
    jsonLd: renderGameJsonLd(game),
  });
}

/** Swaps the SEO head block and the crawlable body block in a document. */
export function applySeoDocument(html, { head, prerender }) {
  let output = replaceMarked(html, HEAD_START, HEAD_END, head);
  if (output === null) {
    output = html
      .replace(/<title[^>]*>[\s\S]*?<\/title>/i, "")
      .replace(/<\/head>/i, `${head}\n</head>`);
  }
  const withBody = replaceMarked(output, PRERENDER_START, PRERENDER_END, prerender);
  if (withBody !== null) return withBody;
  return output.replace(/(<div id="root"[^>]*>)/i, `$1\n${prerender}\n`);
}

/** Applies a game's SEO head, structured data and crawlable body to index.html. */
export function renderGameDocument(html, game, related = []) {
  return applySeoDocument(html, {
    head: renderGameHead(game),
    prerender: renderGamePrerender(game, related),
  });
}

/** Applies the catalog SEO to index.html at build time. */
export function renderHomeDocument(html, { content, popular = [], total = 0 }) {
  return applySeoDocument(html, {
    head: renderHomeHead({ popular, faq: content?.faq || [] }),
    prerender: renderHomePrerender({ content, popular, total }),
  });
}

/** Meta tags for a self-hosted game build under /games/*.html. */
export function renderStaticGameMeta(game) {
  const name = cleanText(game.name);
  const description = gameDescription(game);
  // The raw build is the playable shell, not the page that should rank. Its
  // canonical is the game's landing page, so the two URLs never compete.
  const canonical = gameUrl(game.id);
  const title = `${name} – Play Unblocked Online | ${SITE_NAME}`;
  return [
    metaTag("name", "description", description),
    metaTag("name", "robots", ROBOTS_INDEX),
    linkTag("canonical", canonical),
    metaTag("property", "og:type", "website"),
    metaTag("property", "og:site_name", SITE_NAME),
    metaTag("property", "og:title", title),
    metaTag("property", "og:description", description),
    metaTag("property", "og:url", canonical),
    metaTag("property", "og:image", OG_IMAGE),
    metaTag("name", "twitter:card", "summary_large_image"),
    metaTag("name", "twitter:title", title),
    metaTag("name", "twitter:description", description),
    metaTag("name", "twitter:image", OG_IMAGE),
  ].join("\n    ");
}

export { linkTag, metaTag };

/** XML sitemap from prepared entries. */
export function renderSitemap(entries, lastmod) {
  const rows = entries
    .map(
      (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
${lastmod ? `    <lastmod>${escapeXml(lastmod)}</lastmod>\n` : ""}    <changefreq>${entry.changefreq || "weekly"}</changefreq>
    <priority>${entry.priority || "0.6"}</priority>
  </url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rows}
</urlset>
`;
}

/** llms.txt: a short, factual map of the site for AI answer engines. */
export function renderLlmsTxt({ content, popular = [], total = 0 }) {
  const count = gameCountLabel(total);
  const categories = Array.isArray(content?.categories) ? content.categories : [];
  const faq = Array.isArray(content?.faq) ? content.faq : [];
  const lines = [
    `# ${SITE_NAME} — Unblocked Games at School`,
    "",
    `> ${SITE_NAME} is a free browser game hub with ${count} unblocked-style games for school breaks: arcade, puzzle, driving, multiplayer and classroom favourites such as Slope, BitLife and Retro Bowl. Every game opens in the browser with no downloads, no accounts and no installs.`,
    "",
    `Canonical site: ${SITE_URL}/`,
    "",
    "## Main pages",
    "",
    `- [Unblocked games at school](${SITE_URL}/): the full catalog, searchable and filterable by genre.`,
    `- [Sitemap](${SITE_URL}/sitemap.xml): every indexable game page.`,
    `- [Catalog JSON](${SITE_URL}/catalog.json): machine-readable list of every game (id, name, description, tags, url).`,
    "",
    "## Browse by genre",
    "",
    ...categories.map(
      (category) =>
        `- [${cleanText(category.label)}](${SITE_URL}/?c=${encodeURIComponent(category.slug)}): ${cleanText(category.note || "")}`,
    ),
    "",
    "## Popular games",
    "",
    ...popular.slice(0, 24).map(
      (game) =>
        `- [${cleanText(game.name)}](${gameUrl(game.id)}): ${trimText(game.description, 150)}`,
    ),
    "",
    "## Questions people ask",
    "",
    ...faq.map((entry) => `- ${cleanText(entry.q)} ${cleanText(entry.a)}`),
    "",
    "## Notes",
    "",
    "- Game pages are at /game/<game-id> and embed the game in the browser.",
    "- Self-hosted game builds are at /games/<name>.html and /0.5.0/ for PolyTrack.",
    "- The site is free and ad-supported; there is no sign-in and no app install.",
    "- Games from third-party publishers are loaded through this site's own proxy routes.",
    "",
  ];
  return lines.join("\n");
}
