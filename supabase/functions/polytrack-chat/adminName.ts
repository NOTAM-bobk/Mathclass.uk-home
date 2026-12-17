// The display names "admin" and "The Admin" are reserved. A browser may use
// them only after it sends a message with the /0311/ code, which unlocks the
// name for that browser's chat owner token.

// Look-alike letters from other scripts, plus common stylised Latin letters.
const HOMOGLYPHS: Record<string, string> = {
  а: "a", в: "b", е: "e", к: "k", м: "m", н: "h", о: "o", р: "p", с: "c",
  т: "t", у: "y", х: "x", і: "i", ј: "j", ѕ: "s", ԁ: "d", ӏ: "i", ɡ: "g",
  α: "a", β: "b", γ: "y", ε: "e", η: "n", ι: "i", κ: "k", μ: "m", ν: "v",
  ο: "o", ρ: "p", σ: "o", τ: "t", υ: "u", χ: "x",
  ı: "i", ł: "l", ø: "o", đ: "d", ð: "d",
};

const SYMBOL_LEET: Record<string, string> = {
  "0": "o",
  "1": "i",
  "!": "i",
  "|": "i",
  "3": "e",
  "4": "a",
  "@": "a",
  "5": "s",
  $: "s",
  "7": "t",
  "+": "t",
  "8": "b",
  "9": "g",
  "6": "g",
  "2": "z",
};

/** Folds capitals, accents, symbols, spacing and look-alike letters away. */
export function normalizeNameForAdminCheck(name: string): string {
  const folded = String(name || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\x00-\x7f]/g, (char) => HOMOGLYPHS[char] || "");
  return folded
    .replace(/[013456789@$!|+]/g, (char) => SYMBOL_LEET[char] || char)
    .replace(/[^a-z0-9]/g, "")
    .replace(/rn/g, "m")
    .replace(/cl/g, "d")
    .replace(/l/g, "i");
}

/** True for "admin" and "The Admin" in any disguised form. */
export function isBlockedAdminName(name: string): boolean {
  const key = normalizeNameForAdminCheck(name);
  if (!key) return false;
  return key.startsWith("admin") || key.endsWith("admin") || key.startsWith("theadmin");
}
