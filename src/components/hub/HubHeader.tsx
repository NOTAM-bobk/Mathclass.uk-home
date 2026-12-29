import * as React from "react";
import {
  Bug,
  ChevronDown,
  ExternalLink,
  Globe2,
  Heart,
  History,
  Search,
  Settings,
  Share2,
  Shuffle,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";

import { OTHER_SITE_LINKS } from "@/lib/siteMeta";

// The top-right corner box: app logo, search box, a Sites button (other site
// addresses) and the account box, all in one rounded frame. On the home page
// it is a tile in the popular mosaic and the game cards fill around it; while
// search results or a category are shown it folds into a compact bar so the
// results stay near the search box. The account box opens a local guest menu
// (favorites, recently played, settings). There is no sign-in.

const MENU_ROW =
  "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.07] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ffd43b]";

export type QuickFilter =
  | "action"
  | "puzzle"
  | "driving"
  | "sports"
  | "multiplayer"
  | "arcade"
  | "strategy";

const QUICK_FILTERS: { id: QuickFilter; label: string }[] = [
  { id: "action", label: "Action" },
  { id: "puzzle", label: "Puzzle" },
  { id: "driving", label: "Driving" },
  { id: "sports", label: "Sports" },
  { id: "multiplayer", label: "2 Player" },
  { id: "arcade", label: "Arcade" },
  { id: "strategy", label: "Strategy" },
];

type OpenMenu = "account" | "sites" | null;

function currentHostname(): string {
  try {
    return window.location.hostname.toLowerCase();
  } catch {
    return "";
  }
}

function isCurrentSite(url: string, hostname: string): boolean {
  if (!hostname) return false;
  try {
    return new URL(url).hostname.toLowerCase() === hostname;
  } catch {
    return false;
  }
}

const ICON_BUTTON =
  "flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border px-2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd43b]";
const BUTTON_OFF = "border-white/[0.08] bg-white/[0.04] hover:border-white/[0.16] hover:bg-white/[0.08]";
const BUTTON_ON = "border-[#ffd43b]/50 bg-[#ffd43b]/10";

const PANEL =
  "menu-panel-in absolute right-0 top-[calc(100%+0.5rem)] z-50 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#151a23] shadow-[0_22px_50px_rgba(0,0,0,0.6)]";

export function HubHeader({
  searchQuery,
  onSearchChange,
  onSelectCategory,
  onGoHome,
  onOpenSettings,
  onOpenChangelog,
  onShare,
  onReportBug,
  onRandom,
  onQuickFilter,
  compact = false,
}: {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSelectCategory: (category: "favorites" | "recent") => void;
  onGoHome: () => void;
  onOpenSettings: () => void;
  onOpenChangelog: () => void;
  onShare: () => void;
  onReportBug: () => void;
  onRandom: () => void;
  onQuickFilter?: (category: QuickFilter) => void;
  compact?: boolean;
}) {
  const [openMenu, setOpenMenu] = React.useState<OpenMenu>(null);
  const rootRef = React.useRef<HTMLElement>(null);
  const hostname = React.useMemo(currentHostname, []);

  React.useEffect(() => {
    if (!openMenu) return;
    const closeOnOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpenMenu(null);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenMenu(null);
    };
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [openMenu]);

  const toggleMenu = (menu: Exclude<OpenMenu, null>) =>
    setOpenMenu((current) => (current === menu ? null : menu));

  const runMenuAction = (action: () => void) => {
    setOpenMenu(null);
    action();
  };

  return (
    <header
      ref={rootRef}
      className={
        compact
          ? "hub-topbox relative z-20 flex flex-wrap items-center gap-2 rounded-2xl border border-white/[0.08] p-2"
          : "hub-topbox relative z-20 grid h-full grid-cols-[minmax(0,1fr)_auto] grid-rows-[auto_auto_auto_1fr] gap-x-3 gap-y-3 rounded-3xl border border-white/[0.08] p-3.5 sm:p-4"
      }
    >
      {/* Logo and site name */}
      <a
        href="/"
        onClick={(event) => {
          event.preventDefault();
          onGoHome();
        }}
        aria-label="Mathclass games home"
        title="Home"
        className="order-1 flex min-w-0 items-center gap-2.5 self-center rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd43b]"
      >
        <span
          className={`flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#10141b] ring-1 ring-white/10 transition-colors ${
            compact ? "h-9 w-9" : "h-10 w-10 sm:h-11 sm:w-11"
          }`}
        >
          <img
            src="/images/hub-icon.svg"
            alt=""
            width={44}
            height={44}
            className={
              compact ? "h-9 w-9 object-cover" : "h-10 w-10 object-cover sm:h-11 sm:w-11"
            }
          />
        </span>
        <span className={compact ? "hidden" : "block min-w-0"}>
          <span className="block truncate text-[15px] font-bold leading-tight tracking-tight text-white sm:text-base">
            mathclass.uk
          </span>
          <span className="hidden truncate text-[11px] leading-snug text-zinc-400 sm:block">
            Free unblocked games for the school break
          </span>
        </span>
      </a>

      {/* Search box */}
      <div
        className={`relative min-w-0 ${
          compact
            ? "order-3 w-full sm:order-2 sm:w-auto sm:flex-1"
            : "order-2 col-span-2 row-start-2 w-full"
        }`}
      >
        <label htmlFor="game-search" className="sr-only">
          Search games
        </label>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
        />
        <input
          id="game-search"
          type="search"
          name="q"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              if (searchQuery) {
                event.preventDefault();
                event.stopPropagation();
                onSearchChange("");
              } else {
                event.currentTarget.blur();
              }
            }
          }}
          placeholder="Search games"
          autoComplete="off"
          spellCheck={false}
          className={`w-full appearance-none rounded-xl border border-white/[0.07] bg-black/25 pl-9 pr-9 text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors hover:border-white/[0.14] focus:border-[#ffd43b]/60 focus:outline-none [&::-webkit-search-cancel-button]:appearance-none ${
            compact ? "h-10" : "h-11"
          }`}
        />
        {searchQuery ? (
          <button
            type="button"
            onClick={() => {
              onSearchChange("");
              document.getElementById("game-search")?.focus();
            }}
            aria-label="Clear search"
            className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white"
          >
            <X aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        ) : !compact ? (
          <kbd
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded-md border border-white/[0.1] bg-white/[0.04] px-1.5 py-0.5 font-sans text-[10px] font-semibold text-zinc-500 sm:block"
          >
            /
          </kbd>
        ) : null}
      </div>

      {/* Sites button and account box */}
      <div
        className={`relative flex shrink-0 items-center gap-1.5 ${
          compact ? "order-2 ml-auto sm:order-3 sm:ml-0" : "order-3 col-start-2 row-start-1 self-start"
        }`}
      >
        <div className="relative">
          <button
            type="button"
            onClick={() => toggleMenu("sites")}
            aria-haspopup="menu"
            aria-expanded={openMenu === "sites"}
            aria-label="Other sites"
            title="Other sites"
            className={`${ICON_BUTTON} ${openMenu === "sites" ? BUTTON_ON : BUTTON_OFF}`}
          >
            <Globe2 aria-hidden="true" className="h-4 w-4 shrink-0 text-sky-300" />
            <span className="hidden text-xs font-semibold text-zinc-100 sm:inline">Sites</span>
          </button>
          {openMenu === "sites" && (
            <div
              role="menu"
              aria-label="Other sites"
              className={`${PANEL} w-[19rem] max-w-[calc(100vw-1.5rem)] p-1.5`}
            >
              <p className="m-0 px-2.5 pb-0.5 pt-1 text-xs font-semibold text-white">Other sites</p>
              <p className="m-0 px-2.5 pb-1.5 text-[11px] leading-snug text-zinc-400">
                Same games, other addresses. Pick one that is not blocked.
              </p>
              <div className="max-h-72 overflow-y-auto">
                {OTHER_SITE_LINKS.map((link) => {
                  const here = isCurrentSite(link.url, hostname);
                  return (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      role="menuitem"
                      onClick={() => setOpenMenu(null)}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-white/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ffd43b]"
                    >
                      <Globe2 aria-hidden="true" className="h-4 w-4 shrink-0 text-zinc-400" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold text-zinc-100">
                          {link.name}
                        </span>
                        <span className="block truncate text-[11px] text-zinc-500">
                          {here ? "You are on this site" : link.note}
                        </span>
                      </span>
                      {here ? (
                        <span className="shrink-0 rounded-full bg-[#ffd43b]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#ffd43b]">
                          Here
                        </span>
                      ) : (
                        <ExternalLink
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0 text-zinc-500"
                        />
                      )}
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => toggleMenu("account")}
            aria-haspopup="menu"
            aria-expanded={openMenu === "account"}
            aria-label="Account menu"
            title="Account"
            className={`${ICON_BUTTON} pr-2 ${openMenu === "account" ? BUTTON_ON : BUTTON_OFF}`}
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#ffd43b] text-[#1a1404]">
              <UserRound aria-hidden="true" className="h-4 w-4" strokeWidth={2.4} />
            </span>
            <span className={`text-left leading-tight ${compact ? "hidden" : "hidden sm:block"}`}>
              <span className="block text-[9px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Account
              </span>
              <span className="block text-xs font-semibold text-zinc-100">Guest</span>
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`h-3.5 w-3.5 text-zinc-400 transition-transform duration-150 ${
                openMenu === "account" ? "rotate-180" : ""
              }`}
            />
          </button>

          {openMenu === "account" && (
            <div
              role="menu"
              aria-label="Account"
              className={`${PANEL} w-64 max-w-[calc(100vw-1.5rem)] p-1.5`}
            >
              <div className="mb-1 flex items-center gap-2.5 rounded-xl bg-white/[0.035] px-2.5 py-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ffd43b] text-[#1a1404]">
                  <UserRound aria-hidden="true" className="h-4.5 w-4.5" strokeWidth={2.4} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-white">Guest player</span>
                  <span className="block text-[11px] leading-snug text-zinc-400">
                    No sign-in needed. Favorites stay in this browser.
                  </span>
                </span>
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => runMenuAction(() => onSelectCategory("favorites"))}
                className={MENU_ROW}
              >
                <Heart aria-hidden="true" className="h-4 w-4 shrink-0 text-rose-300" />
                <span>Favorites</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runMenuAction(() => onSelectCategory("recent"))}
                className={MENU_ROW}
              >
                <History aria-hidden="true" className="h-4 w-4 shrink-0 text-sky-300" />
                <span>Recently played</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runMenuAction(onRandom)}
                className={MENU_ROW}
              >
                <Shuffle aria-hidden="true" className="h-4 w-4 shrink-0 text-[#ffd43b]" />
                <span>Surprise me</span>
              </button>
              <div aria-hidden="true" className="my-1.5 h-px bg-white/[0.07]" />
              <button
                type="button"
                role="menuitem"
                onClick={() => runMenuAction(onOpenSettings)}
                className={MENU_ROW}
              >
                <Settings aria-hidden="true" className="h-4 w-4 shrink-0 text-zinc-400" />
                <span>Settings</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runMenuAction(onOpenChangelog)}
                className={MENU_ROW}
              >
                <Sparkles aria-hidden="true" className="h-4 w-4 shrink-0 text-zinc-400" />
                <span>What&apos;s new</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runMenuAction(onShare)}
                className={MENU_ROW}
              >
                <Share2 aria-hidden="true" className="h-4 w-4 shrink-0 text-zinc-400" />
                <span>Share this page</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runMenuAction(onReportBug)}
                className={MENU_ROW}
              >
                <Bug aria-hidden="true" className="h-4 w-4 shrink-0 text-amber-300" />
                <span>Report a bug</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Quick links and a short note, only on the big home tile */}
      {!compact && (
        <>
          <div className="order-4 col-span-2 row-start-3 flex flex-wrap items-center gap-1.5 self-start">
            {QUICK_FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                onClick={() => onQuickFilter?.(filter.id)}
                className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 text-[11px] font-semibold text-zinc-300 transition-colors hover:border-[#ffd43b]/40 hover:bg-white/[0.08] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd43b]"
              >
                {filter.label}
              </button>
            ))}
            <button
              type="button"
              onClick={onRandom}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[#ffd43b] px-2.5 text-[11px] font-semibold text-[#1a1404] transition-colors hover:bg-[#ffe066] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd43b]"
            >
              <Shuffle aria-hidden="true" className="h-3 w-3" />
              Surprise me
            </button>
          </div>
          <p className="order-5 col-span-2 row-start-4 m-0 self-end text-[11px] leading-snug text-zinc-500">
            700+ free browser games · No sign-in · Favorites stay on this device
          </p>
        </>
      )}
    </header>
  );
}
