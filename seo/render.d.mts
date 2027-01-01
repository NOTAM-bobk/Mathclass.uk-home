// Types for seo/render.mjs, which is shared by the build, the Worker and the
// client. Only the pieces the app imports are described here.

export interface SeoGame {
  id: string;
  name: string;
  description?: string;
  tags?: string[];
  url?: string;
  disabled?: boolean;
  featured?: boolean;
  mobile?: boolean;
  [key: string]: unknown;
}

export interface SeoGenre {
  slug: string;
  label: string;
  note: string;
  description: string;
  tags: string[];
  names: string[];
  play: string;
  intro: string[];
}

export const SITE_URL: string;
export const SITE_NAME: string;
export const SITE_ALTERNATE_NAME: string;
export const SITE_LOGO: string;
export const OG_IMAGE_PATH: string;
export const OG_IMAGE: string;
export const OG_IMAGE_WIDTH: number;
export const OG_IMAGE_HEIGHT: number;
export const TITLE_MAX: number;
export const DESCRIPTION_MAX: number;
export const POPULAR_LIMIT: number;
export const ROBOTS_INDEX: string;
export const HOME_TITLE: string;
export const HOME_DESCRIPTION: string;
export const HOME_KEYWORDS: string;
export const GENRES: SeoGenre[];

export function cleanText(value: unknown): string;
export function escapeHtml(value: unknown): string;
export function escapeXml(value: unknown): string;
export function trimText(value: unknown, max?: number): string;
export function visibleWords(html: unknown): number;
export function gamePath(id: string): string;
export function gameUrl(id: string): string;
export function coverUrl(id: string): string;
export function gameDescription(game: SeoGame, max?: number): string;
export function gameSeoDescription(game: SeoGame): string;
export function gameTitle(game: SeoGame): string;
export function gameCountLabel(total: number): string;
export function indexableGames<Game extends SeoGame>(catalog: Game[]): Game[];
export function pickPopular<Game extends SeoGame>(games: Game[], ids?: string[], limit?: number): Game[];
export function selectRelated<Game extends SeoGame>(games: Game[], game: SeoGame, count?: number): Game[];
export function parseGameId(pathname: string): string | null;
export function renderGameJsonLd(game: SeoGame): Record<string, unknown>;
export function renderSiteJsonLd(): Record<string, unknown>;
export function renderHomeJsonLd(input: { popular?: SeoGame[]; faq?: { q: string; a: string }[] }): Record<string, unknown>;
export function renderStaticGameMeta(game: SeoGame): string;

export function genreBySlug(slug: string): SeoGenre | null;
export function genrePath(slug: string): string;
export function genreUrl(slug: string): string;
export function parseGenreSlug(pathname: string): string | null;
export function matchesGenre(game: SeoGame, slug: string): boolean;
export function gameGenre(game: SeoGame): SeoGenre | null;
export function genreGames<Game extends SeoGame>(games: Game[], slug: string, limit?: number): Game[];
export function genreCount(games: SeoGame[], slug: string): number;
export function genreTitle(genre: string | SeoGenre): string;
export function genreDescription(genre: string | SeoGenre): string;
export function renderGenreJsonLd(genre: string | SeoGenre, games?: SeoGame[]): Record<string, unknown> | null;
export function renderGenreDocument(html: string, genre: string | SeoGenre, games?: SeoGame[]): string | null;

export interface SeoInfoCell {
  text: string;
  href?: string;
  bold?: boolean;
}

export interface SeoInfoSection {
  heading: string;
  paragraphs?: string[];
  list?: string[];
  after?: string[];
  genres?: boolean;
  table?: { head: string[]; rows: Array<Array<string | SeoInfoCell>> };
}

export interface SeoInfoPage {
  slug: string;
  label: string;
  schemaType?: string;
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  lede: string;
  updated: string;
  updatedIso?: string;
  intro: string[];
  sections: SeoInfoSection[];
}

export const INFO_PAGES: SeoInfoPage[];
export function infoPageBySlug(slug: string): SeoInfoPage | null;
export function infoPagePath(slug: string): string;
export function infoPageUrl(slug: string): string;
export function renderInfoPageJsonLd(page: SeoInfoPage): Record<string, unknown>;
export function renderInfoPageHead(page: SeoInfoPage): string;
export function renderInfoPageHtml(page: SeoInfoPage): string;
