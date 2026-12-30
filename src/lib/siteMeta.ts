import { formatLastUpdated } from "./lastUpdated";

// Small, site-editable override for the footer credit lines. It lives in this
// browser: the site is static, so there is no server field to write to.
const SITE_META_KEY = "polytrack_site_meta";

export const DEFAULT_BUILT_BY = "SS";

// The one feedback form for bugs, game requests and feature ideas. Tablets open
// it in a new tab, and so does the chat's GIF bar, so the form stays open
// beside the page it is about.
export const BUG_REPORT_FORM_URL = "https://forms.gle/VwegAyC9aj9rFTkq8";

// Where visitors can find the games if this site gets blocked.
export const BACKUP_SITE_URL = "https://sites.google.com/view/mathclasshw/home";

// Every address this site answers on. Settings uses the list to check which
// mirrors load from the current network, and the Sites button in the corner
// box links to them so a visitor can switch when one address is blocked.
export interface SiteMirror {
  name: string;
  url: string;
  note: string;
  timeoutMs: number;
}

export const SITE_MIRRORS: SiteMirror[] = [
  { name: "mathclass.uk", url: "https://mathclass.uk/", note: "Main site", timeoutMs: 10000 },
  { name: "games.mathclass.uk", url: "https://games.mathclass.uk/", note: "Primary mirror; may not resolve", timeoutMs: 10000 },
  { name: "poly2.benlaunches.icu", url: "https://poly2.benlaunches.icu/", note: "Cloudflare mirror", timeoutMs: 10000 },
  { name: "polytrack.sawyerbobk563.workers.dev", url: "https://polytrack.sawyerbobk563.workers.dev/", note: "Cloudflare mirror", timeoutMs: 10000 },
  { name: "polytrack.sawyerbobk563.deno.net", url: "https://polytrack.sawyerbobk563.deno.net/", note: "May lag behind updates", timeoutMs: 10000 },
  // This one can take a minute to wake up.
  { name: "basket-random-1df0d.containers.snapdeploy.app", url: "https://basket-random-1df0d.containers.snapdeploy.app/", note: "May take a minute to start", timeoutMs: 65000 },
  { name: "vh-prod-math-class-main-6f638f-09230ec8.livemy.site", url: "https://vh-prod-math-class-main-6f638f-09230ec8.livemy.site/", note: "May lag behind updates", timeoutMs: 10000 },
];

// Community Discord invite for the top-left box button. Replace this link when
// the site has its own server invite.
export const DISCORD_URL = "https://discord.gg/mathclass";

// The Sites button lists the mirrors above plus the Google Sites backup page.
export const OTHER_SITE_LINKS: { name: string; url: string; note: string }[] = [
  ...SITE_MIRRORS.map(({ name, url, note }) => ({ name, url, note })),
  { name: "sites.google.com/view/mathclasshw", url: BACKUP_SITE_URL, note: "Google Sites backup" },
];

// The report button in the game launcher opens this form straight away, so a
// broken game can be reported without leaving the game running behind it. The
// two answers it can prefill are the game that was running and the device it
// was running on; the reporter fills in what happened themselves.
export const IN_GAME_REPORT_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSfiD14-WQWZz2MRsMu_Kgp5_YPkInnqneEgWmRsbBVlYE2qzg/viewform";

const IN_GAME_REPORT_GAME_ENTRY = "entry.391356781";
const IN_GAME_REPORT_DEVICE_ENTRY = "entry.1392032592";

// A short "Chrome on Windows" summary of the browser the report came from, so
// the device question is answered without the reporter having to look it up.
export function describeReportDevice(): string {
  if (typeof navigator === "undefined") return "";
  const ua = navigator.userAgent;
  let browser = "Browser";
  if (ua.includes("Edg/")) browser = "Edge";
  else if (ua.includes("OPR/") || ua.includes("Opera")) browser = "Opera";
  else if (ua.includes("Chrome/")) browser = "Chrome";
  else if (ua.includes("Firefox/")) browser = "Firefox";
  else if (ua.includes("Safari/") && !ua.includes("Chrome")) browser = "Safari";

  let os = "Device";
  if (ua.includes("CrOS")) os = "ChromeOS";
  else if (ua.includes("Windows")) os = "Windows";
  else if (ua.includes("Android")) os = "Android";
  else if (ua.includes("iPhone") || ua.includes("iPad") || ua.includes("iPod")) os = "iOS";
  else if (ua.includes("Mac OS")) os = "macOS";
  else if (ua.includes("Linux")) os = "Linux";

  return `${browser} on ${os}`;
}

// Google Forms prefills answers from query parameters, so the launcher links to
// the form with the running game and the current device already filled in.
export function buildInGameReportUrl(gameName?: string): string {
  const params = new URLSearchParams();
  const game = gameName?.trim();
  if (game) params.set(IN_GAME_REPORT_GAME_ENTRY, game);
  const device = describeReportDevice();
  if (device) params.set(IN_GAME_REPORT_DEVICE_ENTRY, device);
  const query = params.toString();
  return query ? `${IN_GAME_REPORT_FORM_URL}?usp=pp_url&${query}` : IN_GAME_REPORT_FORM_URL;
}

export interface SiteMeta {
  // Display text for the footer's "Updated …" line.
  updatedAt: string;
  builtBy: string;
}

export function defaultSiteMeta(): SiteMeta {
  return { updatedAt: formatLastUpdated(), builtBy: DEFAULT_BUILT_BY };
}

export function loadSiteMeta(): SiteMeta {
  const fallback = defaultSiteMeta();
  try {
    const raw = localStorage.getItem(SITE_META_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SiteMeta> | null;
    return {
      updatedAt:
        typeof parsed?.updatedAt === "string" && parsed.updatedAt.trim()
          ? parsed.updatedAt.trim()
          : fallback.updatedAt,
      builtBy:
        typeof parsed?.builtBy === "string" && parsed.builtBy.trim()
          ? parsed.builtBy.trim()
          : fallback.builtBy,
    };
  } catch {
    return fallback;
  }
}

export function saveSiteMeta(meta: SiteMeta) {
  try {
    localStorage.setItem(SITE_META_KEY, JSON.stringify(meta));
  } catch {}
}

export function clearSiteMeta(): SiteMeta {
  try {
    localStorage.removeItem(SITE_META_KEY);
  } catch {}
  return defaultSiteMeta();
}
