import * as React from "react";
import {
  Bug,
  ChevronDown,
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

// The small top-left box: app icon, a search box and the account box, all in
// one rounded frame. The account box opens a local guest menu (favorites,
// recently played, settings). There is no sign-in.

const MENU_ROW =
  "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.07] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ffd43b]";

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
}) {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!menuOpen) return;
    const closeOnOutside = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  const runMenuAction = (action: () => void) => {
    setMenuOpen(false);
    action();
  };

  return (
    <header className="relative z-30 shrink-0 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="hub-topbox flex w-full items-center gap-1.5 rounded-2xl border border-white/[0.08] p-1.5 sm:w-fit sm:gap-2 sm:p-2">
        {/* App icon */}
        <a
          href="/"
          onClick={(event) => {
            event.preventDefault();
            onGoHome();
          }}
          aria-label="Mathclass games home"
          title="Home"
          className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#10141b] ring-1 ring-white/10 transition-colors hover:ring-[#ffd43b]/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd43b]"
        >
          <img
            src="/images/hub-icon.svg"
            alt=""
            width={40}
            height={40}
            className="h-10 w-10 object-cover"
          />
        </a>

        {/* Search box */}
        <div className="relative min-w-0 flex-1 sm:w-48 sm:flex-none md:w-60 lg:w-80">
          <label htmlFor="game-search" className="sr-only">
            Search games
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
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
            className="h-10 w-full appearance-none rounded-xl border border-white/[0.07] bg-black/25 pl-9 pr-8 text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors hover:border-white/[0.14] focus:border-[#ffd43b]/60 focus:outline-none [&::-webkit-search-cancel-button]:appearance-none"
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
          ) : null}
        </div>

        {/* Account box */}
        <div ref={menuRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label="Account menu"
            className={`flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border px-1.5 pr-2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd43b] sm:gap-2 sm:px-2 ${
              menuOpen
                ? "border-[#ffd43b]/50 bg-[#ffd43b]/10"
                : "border-white/[0.08] bg-white/[0.04] hover:border-white/[0.16] hover:bg-white/[0.08]"
            }`}
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#ffd43b] text-[#1a1404]">
              <UserRound aria-hidden="true" className="h-4 w-4" strokeWidth={2.4} />
            </span>
            <span className="hidden text-left leading-tight sm:block">
              <span className="block text-[9px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Account
              </span>
              <span className="block text-xs font-semibold text-zinc-100">Guest</span>
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`h-3.5 w-3.5 text-zinc-400 transition-transform duration-150 ${
                menuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {menuOpen && (
            <div
              role="menu"
              aria-label="Account"
              className="menu-panel-in absolute right-0 top-[calc(100%+0.5rem)] z-50 w-64 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#151a23] p-1.5 shadow-[0_22px_50px_rgba(0,0,0,0.6)]"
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
    </header>
  );
}
