// Types for seo/render.mjs, which is shared by the build, the Worker and the
// client. Only the pieces the app imports are described here.

export interface SeoGame {
  id: string;
  name: string;
  description?: string;
  tags?: string[];
  url?: string;
  disabled?: boolean;
  [key: string]: unknown;
}

export const SITE_URL: string;
export const SITE_NAME: string;
export const SITE_ALTERNATE_NAME: string;
export const SITE_LOGO: string;
export const OG_IMAGE_PATH: string;
export const OG_IMAGE: string;
export const OG_IMAGE_WIDTH: number;
export const OG_IMAGE_HEIGHT: number;
export const ROBOTS_INDEX: string;
export const HOME_TITLE: string;
export const HOME_DESCRIPTION: string;
export const HOME_KEYWORDS: string;

export function cleanText(value: unknown): string;
export function escapeHtml(value: unknown): string;
export function escapeXml(value: unknown): string;
export function trimText(value: unknown, max?: number): string;
export function gamePath(id: string): string;
export function gameUrl(id: string): string;
export function gameDescription(game: SeoGame, max?: number): string;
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
