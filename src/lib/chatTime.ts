// Chat times are shown in the reader's own time zone.
//
// The hub sends ISO timestamps in UTC. A row read straight from the database can
// arrive as "2026-12-09 01:23:45" with no zone on it, and a browser reads that
// as local time, so a visitor outside UTC saw the wrong clock. The zone is added
// here before anything formats the value.

const BARE_UTC = /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?(\.\d+)?$/;

/** The timestamp as ISO text in UTC, so every later parse reads the same instant. */
export function normalizeChatTime(value: unknown): string {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) return "";
  if (BARE_UTC.test(raw)) return `${raw.replace(" ", "T")}Z`;
  return raw;
}

/** Milliseconds since the epoch, or NaN when the value is not a time. */
export function chatTimeMs(value: unknown): number {
  return Date.parse(normalizeChatTime(value));
}

/** Clock label in the reader's own time zone, e.g. "9:05 AM". */
export function chatTimeLabel(value: unknown): string {
  const ms = chatTimeMs(value);
  if (!Number.isFinite(ms)) return "";
  return new Date(ms).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}
