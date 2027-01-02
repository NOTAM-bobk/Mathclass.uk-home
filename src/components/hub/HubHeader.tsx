import * as React from "react";
import {
  Bug,
  ChevronDown,
  Cloud,
  ExternalLink,
  Globe2,
  Heart,
  History,
  Loader2,
  LogIn,
  LogOut,
  Search,
  Settings,
  Share2,
  Shuffle,
  Sparkles,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

import { DISCORD_URL, OTHER_SITE_LINKS } from "@/lib/siteMeta";

// The top-left box: app logo, search box, quick genre links, a small Settings
// gear and the Sites and account buttons, all in one white card with a green
// button row, like Duck Math's pill box. On the home page it is a 2x2 tile in
// the popular mosaic and the game cards fill the space to its right and below;
// while search results or a category are shown it folds into a compact bar so
// the results stay near the search box. The account box opens the player menu
// (sign in, favorites, recently played, settings). Signing in is optional: a
// signed-in player's progress in the popular games follows them to any device.

const MENU_ROW =
  "flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-bold text-[#173d26] transition-colors hover:bg-[#e8f6e9] hover:text-[#0d2a18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1f6b3a]";
const DANGER_MENU_ROW =
  "flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-bold text-red-700 transition-colors hover:bg-red-50 hover:text-red-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500";

// The Discord mark is a brand icon; lucide-react does not ship brand marks, so
// this small inline SVG keeps the button recognizable with no extra package.
function DiscordIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" focusable="false" className={className}>
      <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z" />
    </svg>
  );
}

export type QuickFilter =
  | "action"
  | "puzzle"
  | "driving"
  | "sports"
  | "multiplayer"
  | "arcade"
  | "strategy";

// Six genre shortcuts plus Surprise me. They wrap into two neat rows inside
// the 2x2 box; the full category list sits in the All games filter row.
const QUICK_FILTERS: { id: QuickFilter; label: string }[] = [
  { id: "action", label: "Action" },
  { id: "puzzle", label: "Puzzle" },
  { id: "driving", label: "Driving" },
  { id: "sports", label: "Sports" },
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

// The four footer cells of the big home box, in the green shades Duck Math
// uses for its pill (Settings is the site's yellow accent, Discord keeps its
// brand blue). Icons sit above the label so four buttons fit the square box.
const BAR_BUTTON =
  "hub-bar-btn relative flex h-11 w-full cursor-pointer flex-col items-center justify-center gap-1 border-r-2 border-[#12351f]/15 px-0.5 text-[10px] font-bold leading-none transition-[filter,background-color] last:border-r-0 hover:brightness-105 active:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white sm:h-12 sm:text-[11px]";
const BAR_SITES = "bg-[#3fb683] text-white hover:bg-[#37a676]";
const BAR_DISCORD = "bg-[#5865f2] text-white hover:bg-[#4a57e0]";
const BAR_SETTINGS = "bg-[#ffd43b] text-[#1a1404] hover:bg-[#ffe066]";
const BAR_ACCOUNT = "bg-[#4a9d4f] text-white hover:bg-[#439448]";

// The compact bar buttons shown above search results, categories and lists.
const PILL_BUTTON =
  "hub-bar-btn flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6b3a]";

const PANEL =
  "menu-panel-in absolute z-50 overflow-hidden rounded-2xl border-2 border-[#2f6b3c]/30 bg-white text-[#12351f] shadow-[0_22px_44px_-14px_rgba(9,46,22,0.5)]";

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
  accountName = null,
  onOpenSignIn,
  onSignOut,
  onDeleteAccount,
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
  /** The signed-in player's name, or null for a guest. */
  accountName?: string | null;
  onOpenSignIn?: () => void;
  onSignOut?: () => void;
  onDeleteAccount?: () => Promise<void>;
  compact?: boolean;
}) {
  const [openMenu, setOpenMenu] = React.useState<OpenMenu>(null);
  const [confirmingDelete, setConfirmingDelete] = React.useState(false);
  const [deletingAccount, setDeletingAccount] = React.useState(false);
  const [accountError, setAccountError] = React.useState("");
  const rootRef = React.useRef<HTMLElement>(null);
  const hostname = React.useMemo(currentHostname, []);

  React.useEffect(() => {
    setConfirmingDelete(false);
    setDeletingAccount(false);
    setAccountError("");
  }, [openMenu]);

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

  const handleSignOut = () => {
    setOpenMenu(null);
    onSignOut?.();
  };

  const handleDeleteAccount = async () => {
    if (deletingAccount) return;
    setDeletingAccount(true);
    setAccountError("");
    try {
      await onDeleteAccount?.();
      setOpenMenu(null);
    } catch (caught) {
      setAccountError(
        caught instanceof Error && caught.message
          ? caught.message
          : "Your account could not be deleted. Try again."
      );
    } finally {
      setDeletingAccount(false);
    }
  };

  return (
    <header
      ref={rootRef}
      className={
        compact
          ? "hub-panel relative z-20 flex flex-wrap items-center gap-2 rounded-2xl p-2"
          : "hub-panel relative z-20 flex h-full min-h-0 flex-col justify-between rounded-[22px]"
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
        className={`order-1 flex min-w-0 items-center gap-2 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6b3a] ${
          compact ? "self-center" : "mx-2.5 mt-2.5 self-start"
        }`}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[11px] shadow-[0_2px_0_rgba(18,53,31,0.28)]">
          <img src="/images/app-icon.svg?v=2" alt="" width={36} height={36} className="h-9 w-9 object-cover transition-transform duration-200 hover:-rotate-6 hover:scale-105" />
        </span>
        <span className={compact ? "hidden" : "block min-w-0"}>
          <span className="block truncate text-[15px] font-extrabold leading-tight tracking-tight text-[#12351f] sm:text-base">
            mathclass.uk
          </span>
          <span className="hidden truncate text-[10.5px] font-bold leading-snug text-[#4a7357] sm:block">
            Free unblocked games
          </span>
        </span>
      </a>

      {/* Search box */}
      <div
        className={`relative min-w-0 ${
          compact ? "order-3 w-full sm:order-2 sm:w-auto sm:flex-1" : "order-2 mx-2.5"
        }`}
      >
        <label htmlFor="game-search" className="sr-only">
          Search games
        </label>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#3f7650]"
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
          className="h-10 w-full appearance-none rounded-xl border-2 border-[#2f6b3c]/20 bg-[#eef8ee] pl-9 pr-9 text-sm font-semibold text-[#12351f] placeholder:font-medium placeholder:text-[#6c8f78] transition-[border-color,background-color,box-shadow] hover:border-[#2f6b3c]/35 focus:border-[#2f8b53] focus:bg-white focus:shadow-[0_0_0_4px_rgba(47,139,83,0.18)] focus:outline-none [&::-webkit-search-cancel-button]:appearance-none"
        />
        {searchQuery ? (
          <button
            type="button"
            onClick={() => {
              onSearchChange("");
              document.getElementById("game-search")?.focus();
            }}
            aria-label="Clear search"
            className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#4f735a] transition-colors hover:bg-[#dff2e1] hover:text-[#12351f]"
          >
            <X aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        ) : !compact ? (
          <kbd
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded-md border border-[#2f6b3c]/25 bg-white px-1.5 py-0.5 font-sans text-[10px] font-bold text-[#5a7d66] sm:block"
          >
            /
          </kbd>
        ) : null}
      </div>

      {/* Quick links, only on the big home box. They wrap into two tidy rows
          so every chip stays fully inside the box at every width. */}
      {!compact && (
        <div className="order-3 mx-2.5 flex flex-wrap items-center gap-[3px] pb-1.5 pt-1">
          {QUICK_FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              onClick={() => onQuickFilter?.(filter.id)}
              className="hub-chip inline-flex h-7 shrink-0 cursor-pointer items-center rounded-lg border border-[#2f6b3c]/20 bg-[#f2faf2] px-1 text-[10px] font-bold text-[#1c4a2c] transition-colors hover:border-[#2f6b3c]/45 hover:bg-[#e2f4e4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6b3a]"
            >
              {filter.label}
            </button>
          ))}
          <button
            type="button"
            onClick={onRandom}
            className="hub-chip inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-[#ffd43b] px-1 text-[10px] font-bold text-[#1a1404] transition-colors hover:bg-[#ffe066] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6b3a]"
          >
            <Shuffle aria-hidden="true" className="h-3 w-3" />
            Surprise me
          </button>
        </div>
      )}

      {/* Sites, Settings and account. On the big box these are the green
          footer row; above results they are small pills beside the search. */}
      <div
        className={
          compact
            ? "relative order-2 ml-auto flex shrink-0 items-center gap-1.5 sm:order-3 sm:ml-0"
            : "relative order-4 grid w-full shrink-0 grid-cols-4 overflow-hidden rounded-b-[20px] border-t-2 border-[#2f6b3c]"
        }
      >
        <button
          type="button"
          onClick={() => toggleMenu("sites")}
          aria-haspopup="menu"
          aria-expanded={openMenu === "sites"}
          aria-label="Other sites"
          title="Other sites"
          className={
            compact
              ? `${PILL_BUTTON} w-10 px-0 sm:w-auto sm:px-2.5 ${
                  openMenu === "sites" ? "bg-[#37a676]" : "bg-[#3fb683] hover:bg-[#37a676]"
                } text-white`
              : `${BAR_BUTTON} ${BAR_SITES}`
          }
        >
          <Globe2 aria-hidden="true" className="hub-bar-icon h-4 w-4 shrink-0" />
          <span className={compact ? "hidden sm:inline" : ""}>Sites</span>
        </button>

        <a
          href={DISCORD_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Join our Discord"
          title="Join our Discord"
          className={
            compact
              ? `${PILL_BUTTON} w-10 px-0 sm:w-auto sm:px-2.5 ${BAR_DISCORD}`
              : `${BAR_BUTTON} ${BAR_DISCORD}`
          }
        >
          <DiscordIcon className="hub-bar-icon h-4 w-4 shrink-0" />
          <span className={compact ? "hidden sm:inline" : ""}>Discord</span>
        </a>

        <button
          type="button"
          onClick={() => runMenuAction(onOpenSettings)}
          aria-label="Settings"
          title="Settings"
          className={
            compact
              ? `${PILL_BUTTON} w-10 px-0 ${BAR_SETTINGS}`
              : `${BAR_BUTTON} ${BAR_SETTINGS}`
          }
        >
          <Settings aria-hidden="true" className="hub-bar-icon hub-gear h-4 w-4 shrink-0" strokeWidth={2.4} />
          {!compact && <span>Settings</span>}
        </button>

        <button
          type="button"
          onClick={() => toggleMenu("account")}
          aria-haspopup="menu"
          aria-expanded={openMenu === "account"}
          aria-label={accountName ? `Account menu for ${accountName}` : "Account menu"}
          title={accountName ? `Signed in as ${accountName}` : "Account"}
          className={
            compact
              ? `${PILL_BUTTON} px-2 ${BAR_ACCOUNT}`
              : `${BAR_BUTTON} ${BAR_ACCOUNT}`
          }
        >
          {accountName ? (
            <Cloud aria-hidden="true" className="hub-bar-icon h-4 w-4 shrink-0" strokeWidth={2.4} />
          ) : (
            <UserRound aria-hidden="true" className="hub-bar-icon h-4 w-4 shrink-0" strokeWidth={2.4} />
          )}
          <span className={compact ? "hidden max-w-[6.5rem] truncate sm:inline" : "max-w-full truncate px-1"}>
            {accountName || "Guest"}
          </span>
          {compact && (
            <ChevronDown
              aria-hidden="true"
              className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
                openMenu === "account" ? "rotate-180" : ""
              }`}
            />
          )}
        </button>
      </div>

      {/* Menus hang from the box itself so they never leave the screen. */}
      {openMenu === "sites" && (
        <div
          role="menu"
          aria-label="Other sites"
          className={`${PANEL} left-0 top-[calc(100%+0.5rem)] w-[19rem] max-w-[calc(100vw-2rem)] p-1.5`}
        >
          <p className="m-0 px-2.5 pb-0.5 pt-1 text-xs font-extrabold text-[#12351f]">Other sites</p>
          <p className="m-0 px-2.5 pb-1.5 text-[11px] font-medium leading-snug text-[#4a7357]">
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
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[#e8f6e9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1f6b3a]"
                >
                  <Globe2 aria-hidden="true" className="h-4 w-4 shrink-0 text-[#2f8b53]" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-bold text-[#12351f]">
                      {link.name}
                    </span>
                    <span className="block truncate text-[11px] text-[#5a7d66]">
                      {here ? "You are on this site" : link.note}
                    </span>
                  </span>
                  {here ? (
                    <span className="shrink-0 rounded-full bg-[#1f6b3a]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#1f6b3a]">
                      Here
                    </span>
                  ) : (
                    <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#7a9b86]" />
                  )}
                </a>
              );
            })}
          </div>
        </div>
      )}

      {openMenu === "account" && (
        <div
          role="menu"
          aria-label={accountName ? `Account for ${accountName}` : "Account"}
          className={`${PANEL} right-0 top-[calc(100%+0.5rem)] w-64 max-w-[calc(100vw-2rem)] p-1.5`}
        >
          <div className="mb-1 flex items-center gap-2.5 rounded-xl bg-[#eef8ee] px-2.5 py-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ffd43b] text-[#1a1404]">
              {accountName ? (
                <Cloud aria-hidden="true" className="h-4 w-4" strokeWidth={2.4} />
              ) : (
                <UserRound aria-hidden="true" className="h-4 w-4" strokeWidth={2.4} />
              )}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-extrabold text-[#12351f]">
                {accountName || "Guest player"}
              </span>
              <span className="block text-[11px] font-medium leading-snug text-[#4a7357]">
                {accountName
                  ? "Signed in. Progress saves in supported games."
                  : "Sign in to save progress in supported games."}
              </span>
            </span>
          </div>
          {!accountName && (
            <button
              type="button"
              role="menuitem"
              onClick={() => runMenuAction(() => onOpenSignIn?.())}
              className={`${MENU_ROW} mb-1 bg-[#e8f6e9] hover:bg-[#d9f0dc]`}
            >
              <LogIn aria-hidden="true" className="h-4 w-4 shrink-0 text-[#1f6b3a]" />
              <span className="flex-1">Sign in</span>
              <span className="rounded-full bg-[#ffd43b] px-1.5 py-0.5 text-[10px] font-extrabold text-[#1a1404]">
                Save progress
              </span>
            </button>
          )}
          <button
            type="button"
            role="menuitem"
            onClick={() => runMenuAction(() => onSelectCategory("favorites"))}
            className={MENU_ROW}
          >
            <Heart aria-hidden="true" className="h-4 w-4 shrink-0 text-rose-500" />
            <span>Favorites</span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => runMenuAction(() => onSelectCategory("recent"))}
            className={MENU_ROW}
          >
            <History aria-hidden="true" className="h-4 w-4 shrink-0 text-sky-600" />
            <span>Recently played</span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => runMenuAction(onRandom)}
            className={MENU_ROW}
          >
            <Shuffle aria-hidden="true" className="h-4 w-4 shrink-0 text-[#b8860b]" />
            <span>Surprise me</span>
          </button>
          <div aria-hidden="true" className="my-1.5 h-px bg-[#12351f]/10" />
          <button
            type="button"
            role="menuitem"
            onClick={() => runMenuAction(onOpenSettings)}
            className={MENU_ROW}
          >
            <Settings aria-hidden="true" className="h-4 w-4 shrink-0 text-[#3f6b4d]" />
            <span>Settings</span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => runMenuAction(onOpenChangelog)}
            className={MENU_ROW}
          >
            <Sparkles aria-hidden="true" className="h-4 w-4 shrink-0 text-[#3f6b4d]" />
            <span>What&apos;s new</span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => runMenuAction(onShare)}
            className={MENU_ROW}
          >
            <Share2 aria-hidden="true" className="h-4 w-4 shrink-0 text-[#3f6b4d]" />
            <span>Share this page</span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => runMenuAction(onReportBug)}
            className={MENU_ROW}
          >
            <Bug aria-hidden="true" className="h-4 w-4 shrink-0 text-amber-600" />
            <span>Report a bug</span>
          </button>
          {accountName && (
            <>
              <div aria-hidden="true" className="my-1.5 h-px bg-[#12351f]/10" />
              {confirmingDelete ? (
                <div className="rounded-xl border border-red-200 bg-red-50 px-2.5 py-2 text-[11px] font-medium leading-snug text-red-800">
                  <p className="m-0 font-extrabold">
                    Delete {accountName} and all cloud saves?
                  </p>
                  <p className="m-0 mt-1">This cannot be undone.</p>
                  {accountError && (
                    <p role="alert" className="m-0 mt-1 font-semibold">
                      {accountError}
                    </p>
                  )}
                  <div className="mt-2 flex gap-1.5">
                    <button
                      type="button"
                      disabled={deletingAccount}
                      onClick={() => void handleDeleteAccount()}
                      className="inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-red-600 px-2 text-[11px] font-extrabold text-white transition-colors hover:bg-red-700 disabled:cursor-wait disabled:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
                    >
                      {deletingAccount ? (
                        <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                      )}
                      {deletingAccount ? "Deleting…" : "Delete account"}
                    </button>
                    <button
                      type="button"
                      disabled={deletingAccount}
                      onClick={() => {
                        setConfirmingDelete(false);
                        setAccountError("");
                      }}
                      className="h-8 flex-1 cursor-pointer rounded-lg border border-[#2f6b3c]/20 bg-white px-2 text-[11px] font-bold text-[#12351f] transition-colors hover:bg-[#eef8ee] disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6b3a]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSignOut}
                    className={MENU_ROW}
                  >
                    <LogOut aria-hidden="true" className="h-4 w-4 shrink-0 text-[#3f6b4d]" />
                    <span>Sign out</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAccountError("");
                      setConfirmingDelete(true);
                    }}
                    className={DANGER_MENU_ROW}
                  >
                    <Trash2 aria-hidden="true" className="h-4 w-4 shrink-0 text-red-500" />
                    <span>Delete account</span>
                  </button>
                </>
              )}
            </>
          )}
        </div>
      )}
    </header>
  );
}
