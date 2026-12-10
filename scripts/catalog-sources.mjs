// The one list of game sources the catalog is built from.
//
// Both the site build (export-catalog.mjs) and the health scanner
// (check-games.mjs) read this list, so the two can never drift again: the
// scanner once hardcoded only four of the seven sources and silently skipped
// every imported feed. A new feed joins the catalog by adding its data module
// here and nowhere else.
export const CATALOG_SOURCES = [
  { name: "DEFAULT_GAMES", path: "@/data/defaultGames" },
  { name: "ONLINE_GAMES", path: "@/data/onlineGames" },
  { name: "HFMANOR_GAMES", path: "@/data/hfmanorGames" },
  { name: "CDN_GAMES", path: "@/data/cdnGames" },
  { name: "GAMEFLARE_GAMES", path: "@/data/gameflareGames" },
  { name: "GAMEMONETIZE_GAMES", path: "@/data/gamemonetizeGames" },
  { name: "FREETOGAME_GAMES", path: "@/data/freetogameGames" },
];

/**
 * The esbuild stdin entry that prints every source as one JSON catalog.
 */
export function catalogStdinCode() {
  const imports = CATALOG_SOURCES.map(
    ({ name, path }) => `import { ${name} } from "${path}";`,
  );
  const spread = CATALOG_SOURCES.map(({ name }) => `...${name}`).join(", ");
  return [
    ...imports,
    `const catalog = [${spread}];`,
    "process.stdout.write(JSON.stringify(catalog));",
  ].join("\n");
}
