import type { GameItem } from "@/data/gameItem";

// Client-side SEO for a single-page app.
//
// The static head in index.html already carries the catalog's title,
// description, canonical and structured data. When a game opens in the
// launcher the address bar changes to /game/<id>, and the head has to follow
// so the page a visitor shares is the page a crawler indexes. The Cloudflare
// Worker does the same rewrite in the served HTML; this keeps Vercel, Netlify
// and Render (which serve the static index.html) consistent.
//
// The copy, URL and structured data come from seo/render.mjs, the module the
// build and the Worker already use, so the three can not drift apart.

import seoContent from "@/data/seoContent.json";
import {
  HOME_DESCRIPTION,
  HOME_KEYWORDS,
  HOME_TITLE,
  OG_IMAGE,
  ROBOTS_INDEX,
  SITE_NAME,
  SITE_URL,
  cleanText,
  gameDescription as renderGameDescription,
  gamePath as renderGamePath,
  gameSeoDescription as renderGameSeoDescription,
  gameTitle as renderGameTitle,
  gameUrl as renderGameUrl,
  gameGenre as renderGameGenre,
  genreBySlug as findGenre,
  genreDescription as renderGenreDescription,
  genreGames,
  genrePath as renderGenrePath,
  genreTitle as renderGenreTitle,
  genreUrl as renderGenreUrl,
  parseGameId,
  parseGenreSlug,
  pickPopular,
  renderGameJsonLd,
  renderGenreJsonLd,
  renderHomeJsonLd,
} from "../../seo/render.mjs";

export const SEO_SITE_URL = SITE_URL;
export const SEO_SITE_NAME = SITE_NAME;
export const SEO_HOME_TITLE = HOME_TITLE;
export const SEO_HOME_DESCRIPTION = HOME_DESCRIPTION;
export const SEO_HOME_KEYWORDS = HOME_KEYWORDS;
export const SEO_OG_IMAGE = OG_IMAGE;
export const SEO_ROBOTS = ROBOTS_INDEX;

/** The shareable, indexable URL of a game's landing page. */
export const gamePath = renderGamePath;

export const gameUrl = renderGameUrl;

/** The genre hub a game is filed under: the same answer the served page and the
 *  BreadcrumbList schema use, so the page and its structured data agree. */
export const gameGenre = renderGameGenre;

/** Catalog names carry entities such as &times;; screen text needs the character. */
export const plainText = cleanText;

/** The longer guide copy for a popular game, or its catalog description. */
export const gameLongDescription = renderGameSeoDescription;

/** The game id a /game/<id> address points at, if any.
 *
 * The URL pattern lives in the shared renderer, so the Worker and the client
 * always agree on which addresses are game landing pages.
 */
export function gameIdFromPath(pathname?: string): string | null {
  const path =
    pathname ?? (typeof window !== "undefined" ? window.location.pathname : "");
  return parseGameId(path);
}

function ensureMeta(attribute: "name" | "property", key: string): HTMLMetaElement | null {
  if (typeof document === "undefined") return null;
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  return element;
}

function setMeta(attribute: "name" | "property", key: string, content: string) {
  const element = ensureMeta(attribute, key);
  if (element) element.setAttribute("content", content);
}

function setCanonical(href: string) {
  if (typeof document === "undefined") return;
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

function setPageJsonLd(schema: unknown) {
  if (typeof document === "undefined") return;
  const id = "seo-page-jsonld";
  const existing = document.getElementById(id);
  const script =
    existing instanceof HTMLScriptElement ? existing : document.createElement("script");
  script.id = id;
  script.setAttribute("type", "application/ld+json");
  script.setAttribute("data-seo", "page");
  script.textContent = JSON.stringify(schema);
  if (!script.isConnected) document.head.appendChild(script);
}

interface PageSeo {
  title: string;
  description: string;
  canonical: string;
  keywords?: string;
}

function applyPageSeo({ title, description, canonical, keywords }: PageSeo) {
  if (typeof document === "undefined") return;
  document.title = title;
  setMeta("name", "description", description);
  if (keywords) setMeta("name", "keywords", keywords);
  setMeta("name", "robots", SEO_ROBOTS);
  setMeta("name", "googlebot", SEO_ROBOTS);
  setMeta("name", "bingbot", SEO_ROBOTS);
  setCanonical(canonical);
  setMeta("property", "og:type", "website");
  setMeta("property", "og:site_name", SEO_SITE_NAME);
  setMeta("property", "og:title", title);
  setMeta("property", "og:description", description);
  setMeta("property", "og:url", canonical);
  setMeta("property", "og:image", SEO_OG_IMAGE);
  setMeta("name", "twitter:card", "summary_large_image");
  setMeta("name", "twitter:title", title);
  setMeta("name", "twitter:description", description);
  setMeta("name", "twitter:image", SEO_OG_IMAGE);
}

/** Restores the catalog's own title, canonical, social tags and schema. */
export function applyHomeSeo(games?: GameItem[]) {
  applyPageSeo({
    title: SEO_HOME_TITLE,
    description: SEO_HOME_DESCRIPTION,
    canonical: `${SEO_SITE_URL}/`,
    keywords: SEO_HOME_KEYWORDS,
  });
  // Only replace the page graph once the catalog is loaded: the static head
  // already carries the same graph, including its ItemList.
  if (games && games.length > 0) {
    setPageJsonLd(
      renderHomeJsonLd({
        popular: pickPopular(
          games.filter((game) => !game.disabled),
          seoContent.popularIds,
        ),
        faq: seoContent.faq,
      }),
    );
  }
}

/** The genre a /genre/<slug> address points at, if it is a real one. */
export function genreSlugFromPath(pathname?: string): string | null {
  const path =
    pathname ?? (typeof window !== "undefined" ? window.location.pathname : "");
  return parseGenreSlug(path);
}

export const genrePath = renderGenrePath;

/** Restores a genre hub's title, canonical, social tags and schema. */
export function applyGenreSeo(slug: string, games?: GameItem[]) {
  const genre = findGenre(slug);
  if (!genre) return;
  applyPageSeo({
    title: renderGenreTitle(genre),
    description: renderGenreDescription(genre),
    canonical: renderGenreUrl(genre.slug),
    keywords: [
      `${genre.label} games`,
      `fun ${genre.label.toLowerCase()} games`,
      `${genre.label.toLowerCase()} puzzle games`,
      "fun math puzzle games",
      "brain games",
    ].join(", "),
  });
  setPageJsonLd(renderGenreJsonLd(genre, genreGames(games || [], genre.slug)));
}

/** Applies a game's title, canonical URL and structured data to the document. */
export function applyGameSeo(game: GameItem) {
  applyPageSeo({
    title: renderGameTitle(game),
    description: renderGameDescription(game),
    canonical: gameUrl(game.id),
    keywords: [
      plainText(game.name),
      `play ${plainText(game.name)} online`,
      `fun ${plainText(game.name)} puzzle game`,
      ...(game.tags || []),
    ]
      .slice(0, 6)
      .join(", ")
      .toLowerCase(),
  });
  setPageJsonLd(renderGameJsonLd(game));
}
