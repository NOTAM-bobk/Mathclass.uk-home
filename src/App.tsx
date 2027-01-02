import { checkForUpdate, applyUpdate } from "./lib/updateChecker";
import * as React from "react";
import { GameCatalog, initialCategory, initialSearchQuery, type CategoryId } from "./components/GameCatalog";
import { HubHeader, type QuickFilter } from "./components/hub/HubHeader";
import { ShareButton, SHARE_EVENT } from "./components/ShareButton";
import { RANDOM_GAME_EVENT } from "./components/RandomGameButton";
import { CommandPalette, type CommandPaletteItem } from "./components/CommandPalette";
import { SiteLock } from "./components/SiteLock";
import { BugReportModal } from "./components/BugReportModal";
import { AccountModal } from "./components/AccountModal";
import { SocialAdBar } from "./components/SocialAdBar";
import { BackupBanner } from "./components/BackupBanner";
import {
  Bug,
  Car,
  Crosshair,
  Download,
  Flame,
  Gamepad2,
  Ghost,
  Heart,
  History,
  Home,
  Hourglass,
  Infinity as InfinityIcon,
  Link2,
  Map as MapIcon,
  Moon,
  Puzzle,
  Rocket,
  ScrollText,
  Search,
  Settings,
  Shuffle,
  Star,
  Swords,
  Trophy,
  Users,
  Wrench,
  X,
  Zap,
  Footprints,
  Boxes,
} from "lucide-react";
import { applyTabCloak, loadTabCloakSettings, saveTabCloakSettings, type TabCloakSettings } from "./lib/tabCloak";
import { BUG_REPORT_FORM_URL } from "./lib/siteMeta";
import { canInstall, onInstallAvailabilityChange, promptInstall } from "./lib/pwaInstall";
import { finalizePlaySession, startPlayStatsClock } from "./lib/playStats";
import { loadCatalog } from "./lib/catalog";
import {
  deleteAccount,
  loadAccount,
  signOutAccount,
  subscribeAccount,
  touchAccount,
  type AccountSession,
} from "./lib/account";

// The settings and change log dialogs are large and most visits never
// open them, so each one is a separate chunk loaded on first use.
const SettingsModal = React.lazy(() =>
  import("./components/SettingsModal").then((module) => ({ default: module.SettingsModal }))
);
// Warm the settings chunk once the page is idle, so opening settings doesn't wait on a download.
if (typeof window !== "undefined") {
  const warm = () => void import("./components/SettingsModal").catch(() => {});
  const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  if (ric) ric(warm, { timeout: 6000 });
  else window.setTimeout(warm, 4000);
}
const ChangelogModal = React.lazy(() =>
  import("./components/ChangelogModal").then((module) => ({ default: module.ChangelogModal }))
);

// The bug report has its own shareable address, so /bug can be sent to anyone.
const BUG_REPORT_PATH = "/bug";

function bugReportOpenFromUrl() {
  try {
    return (
      /\/bug\/?$/.test(window.location.pathname) ||
      new URLSearchParams(window.location.search).get("bug") === "1"
    );
  } catch {
    return false;
  }
}

const SETTINGS_PATH = "/settings";

function settingsOpenFromUrl() {
  try {
    return /\/settings\/?$/.test(window.location.pathname);
  } catch {
    return false;
  }
}

export function App() {
  const [settingsOpen, setSettingsOpen] = React.useState(settingsOpenFromUrl);
  // The optional player account. The menu and cloud saves follow this state.
  const [account, setAccount] = React.useState<AccountSession | null>(() => loadAccount());
  const [accountModalOpen, setAccountModalOpen] = React.useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = React.useState(false);
  const [installAvailable, setInstallAvailable] = React.useState(canInstall);
  const [bugModalOpen, setBugModalOpen] = React.useState(bugReportOpenFromUrl);
  // The page the report is about, captured before /bug takes over the address bar.
  const [bugReportSourcePath, setBugReportSourcePath] = React.useState("/");
  // A game the reporter was playing; the form fills this in for them.
  const [bugReportGame, setBugReportGame] = React.useState("");
  // The same form takes a bug report or a game idea.
  const [bugReportMode, setBugReportMode] = React.useState<"bug" | "suggestion">("bug");
  const [changelogOpen, setChangelogOpen] = React.useState(false);
  // A new worker taking over means this tab is still running the previous
  // bundle; offer the reload instead of letting it sit on old features.
  const [updateReady, setUpdateReady] = React.useState(false);
  const [isUnlocked, setIsUnlocked] = React.useState(false);
  // Search and the active filter live here so the top-left box can drive the
  // catalog without passing refs around.
  const [searchQuery, setSearchQuery] = React.useState(initialSearchQuery);
  const [selectedCategory, setSelectedCategory] = React.useState<CategoryId>(initialCategory);

  // "/" jumps to the search box from anywhere on the page.
  const focusSearch = React.useCallback(() => {
    const input = document.getElementById("game-search") as HTMLInputElement | null;
    input?.focus();
    input?.select();
  }, []);

  React.useEffect(() => {
    document.getElementById("boot-loader")?.remove();
  }, []);

  React.useEffect(() => subscribeAccount(() => setAccount(loadAccount())), []);
  // Keep a signed-in account active while the site is visited: one small
  // request a day at most, skipped right after sign-in.
  React.useEffect(() => {
    if (!account) return;
    void touchAccount();
  }, [account]);
  const openSignIn = React.useCallback(() => setAccountModalOpen(true), []);
  const closeAccountModal = React.useCallback(() => setAccountModalOpen(false), []);
  const handleSignOut = React.useCallback(() => {
    void signOutAccount();
  }, []);
  const handleDeleteAccount = React.useCallback(() => deleteAccount(), []);

  // A tablet is wider than a phone and its bug reports go to the form.
  const isTabletViewport = React.useMemo(
    () => window.matchMedia("(min-width: 768px) and (max-width: 1279px)").matches,
    []
  );

  React.useEffect(() => {
    let isMounted = true;

    // A check reads /version.json and asks the service worker to update, so it
    // is not free: boot, a half-hour beat, and focus only when the last look is
    // old enough. Returning to a tab should not pay for another full check.
    const RECHECK_GAP_MS = 300_000;
    let lastCheckAt = 0;

    const runCheck = async (force = false) => {
      const now = Date.now();
      if (!force && now - lastCheckAt < RECHECK_GAP_MS) return;
      lastCheckAt = now;
      try {
        const res = await checkForUpdate();
        if (isMounted && res.hasUpdate) {
          setUpdateReady(true);
          // Reach the OS too, even when this tab is the one on screen. The
          // notification code loads only when an update is actually found.
          void import("./lib/gameNotifications")
            .then(({ notifySiteUpdate }) => notifySiteUpdate(res.latestVersion, res.latestBuildIso))
            .catch(() => {});
        }
      } catch {}
    };

    // Check once the first paint and the catalog are out of the way: an idle
    // callback keeps the update request off the critical path.
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const cic = (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
    const initTimer = ric
      ? ric(() => void runCheck(true), { timeout: 8000 })
      : window.setTimeout(() => void runCheck(true), 8000);
    // Check only when the tab becomes visible or regains focus: no background
    // polling, so a hidden tab never pays for an update request.
    const handleVisibility = () => {
      if (document.visibilityState === "visible") void runCheck();
    };
    document.addEventListener("visibilitychange", handleVisibility);

    const handleFocus = () => {
      void runCheck();
    };
    window.addEventListener("focus", handleFocus);

    let handleControllerChange: (() => void) | undefined;
    // Losing a controller and gaining a new one is the first install taking
    // over, not an update. Only a swap is worth the banner.
    const hadController =
      typeof navigator !== "undefined" &&
      "serviceWorker" in navigator &&
      !!navigator.serviceWorker.controller;
    if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
      handleControllerChange = () => {
        if (isMounted && hadController) setUpdateReady(true);
      };
      navigator.serviceWorker.addEventListener("controllerchange", handleControllerChange);
    }

    return () => {
      isMounted = false;
      if (ric && cic) cic(initTimer);
      else window.clearTimeout(initTimer);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("focus", handleFocus);
      if (handleControllerChange && typeof navigator !== "undefined" && "serviceWorker" in navigator) {
        navigator.serviceWorker.removeEventListener("controllerchange", handleControllerChange);
      }
    };
  }, []);

  // The browser can hand over its install prompt at any time; the command
  // palette follows its availability.
  React.useEffect(
    () => onInstallAvailabilityChange(() => setInstallAvailable(canInstall())),
    []
  );

  const handleInstallApp = React.useCallback(() => promptInstall(), []);

  // Visitors who allowed notifications hear about games that were actually added.
  // Only those visitors download the notification code.
  React.useEffect(() => {
    let alertsOn = false;
    try {
      alertsOn = localStorage.getItem("polytrack_notifications") === "on";
    } catch {}
    if (!alertsOn) return;
    loadCatalog()
      .then((games) =>
        import("./lib/gameNotifications").then(({ maybeNotifyNewGames }) => maybeNotifyNewGames(games))
      )
      .catch(() => {});
  }, []);

  // The stats clock counts every second the hub or a game is open.
  React.useEffect(() => {
    const stopClock = startPlayStatsClock();
    // An in-page game keeps the hub visible while it runs, so only finish the
    // session once the launcher is gone and the hub is actually back.
    const hubIsActive = () => document.documentElement.dataset.gameLauncher !== "open";
    finalizePlaySession();
    const handleVisibility = () => {
      if (document.visibilityState === "visible" && hubIsActive()) finalizePlaySession();
    };
    const handlePageShow = () => {
      if (hubIsActive()) finalizePlaySession();
    };
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("pageshow", handlePageShow);
    return () => {
      stopClock();
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, []);

  const [tabCloakSettings, setTabCloakSettings] = React.useState<TabCloakSettings>(loadTabCloakSettings);

  React.useEffect(() => {
    applyTabCloak(tabCloakSettings);
  }, [tabCloakSettings]);

  const handleTabCloakChange = (settings: TabCloakSettings) => {
    saveTabCloakSettings(settings);
    setTabCloakSettings(settings);
  };

  const [siteLockEnabled, setSiteLockEnabled] = React.useState(() => {
    return localStorage.getItem("polytrack_site_lock_enabled") === "true";
  });
  const [siteLockPassword, setSiteLockPassword] = React.useState(() => {
    return localStorage.getItem("polytrack_site_lock_password") || "";
  });

  const handleConfigChange = (enabled: boolean, pwd: string) => {
    setSiteLockEnabled(enabled);
    setSiteLockPassword(pwd);
  };

  const isLocked = siteLockEnabled && siteLockPassword.trim().length > 0 && !isUnlocked;

  const bugReturnUrlRef = React.useRef("/");
  const settingsReturnUrlRef = React.useRef("/");

  const openBugReport = React.useCallback((gameName?: string, mode: "bug" | "suggestion" = "bug") => {
    setBugReportMode(mode);
    // Tablets open the report form in a new tab instead of the in-page dialog,
    // so the report can be filled in next to the page it is about.
    if (isTabletViewport) {
      window.open(BUG_REPORT_FORM_URL, "_blank", "noopener,noreferrer");
      return;
    }
    setBugReportSourcePath(window.location.pathname || "/");
    setBugReportGame(gameName?.trim() || "");
    if (!bugReportOpenFromUrl()) {
      bugReturnUrlRef.current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      try {
        window.history.pushState({ bugReport: true }, "", BUG_REPORT_PATH);
      } catch {}
    }
    setBugModalOpen(true);
  }, [isTabletViewport]);

  const closeBugReport = React.useCallback(() => {
    setBugModalOpen(false);
    setBugReportGame("");
    try {
      if (bugReportOpenFromUrl()) window.history.replaceState(null, "", bugReturnUrlRef.current || "/");
    } catch {}
  }, []);

  // Settings has its own address, so a phone can open it directly or a link can
  // be shared. The path follows the dialog open and closed.
  const openSettings = React.useCallback(() => {
    setSettingsOpen(true);
    try {
      if (!settingsOpenFromUrl()) {
        settingsReturnUrlRef.current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
        window.history.pushState({ settings: true }, "", SETTINGS_PATH);
      }
    } catch {}
  }, []);

  const closeSettings = React.useCallback(() => {
    setSettingsOpen(false);
    try {
      if (settingsOpenFromUrl()) {
        window.history.replaceState(null, "", settingsReturnUrlRef.current || "/");
      }
    } catch {}
  }, []);

  // Back and forward move in and out of the bug report like any other page.
  React.useEffect(() => {
    const syncWithUrl = () => setBugModalOpen(bugReportOpenFromUrl());
    window.addEventListener("popstate", syncWithUrl);
    return () => window.removeEventListener("popstate", syncWithUrl);
  }, []);

  // Back and forward open and close Settings with its address too.
  React.useEffect(() => {
    const syncSettingsWithUrl = () => {
      setSettingsOpen(settingsOpenFromUrl());
    };
    window.addEventListener("popstate", syncSettingsWithUrl);
    return () => window.removeEventListener("popstate", syncSettingsWithUrl);
  }, []);

  // "/" jumps to search from anywhere on the page, the usual shortcut in game libraries.
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      ) {
        return;
      }
      if (document.querySelector('[role="dialog"]')) return;
      event.preventDefault();
      focusSearch();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [focusSearch]);

  // The panic key stays: "]" leaves the site for the address set in Settings.
  React.useEffect(() => {
    const handlePanicKey = (event: KeyboardEvent) => {
      if (event.key !== "]" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      ) {
        return;
      }
      event.preventDefault();
      let destination = "https://www.wikipedia.org/";
      try {
        destination = localStorage.getItem("polytrack_panic_url") || destination;
      } catch {}
      try {
        window.location.replace(destination);
      } catch {
        window.location.assign(destination);
      }
    };
    window.addEventListener("keydown", handlePanicKey);
    return () => window.removeEventListener("keydown", handlePanicKey);
  }, []);

  // ⌘K / Ctrl+K is the command palette everywhere except inside another dialog.
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      if (event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      setCommandPaletteOpen((open) => {
        if (open) return false;
        if (document.querySelector('[role="dialog"]')) return false;
        return true;
      });
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const selectCategory = React.useCallback((category: CategoryId) => {
    setSelectedCategory(category);
  }, []);

  // Favorites and Recently played from the account box always show their full
  // list, so a leftover search never hides the games there.
  const openAccountList = React.useCallback((category: "favorites" | "recent") => {
    setSearchQuery("");
    setSelectedCategory(category);
    document.getElementById("game-catalog-scroll")?.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  // Typing a search starts from all games, so a leftover category never hides
  // the game the visitor is looking for.
  const handleSearchChange = React.useCallback((value: string) => {
    setSearchQuery(value);
    if (value.trim()) setSelectedCategory("all");
  }, []);

  const goHome = React.useCallback(() => {
    setSearchQuery("");
    setSelectedCategory("all");
    document.getElementById("game-catalog-scroll")?.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  // Quick genre buttons in the top-left box switch to that category and start
  // at the top. While results are shown the box folds into a compact bar.
  const headerCompact = searchQuery.trim().length > 0 || selectedCategory !== "all";
  const openHeaderCategory = React.useCallback((category: QuickFilter) => {
    setSearchQuery("");
    setSelectedCategory(category as CategoryId);
    document.getElementById("game-catalog-scroll")?.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const commandPaletteCommands = React.useMemo<CommandPaletteItem[]>(() => {
    const categoryCommand = (
      id: CategoryId,
      label: string,
      icon: CommandPaletteItem["icon"]
    ): CommandPaletteItem => ({
      id: `category-${id}`,
      label,
      group: "Browse games",
      icon,
      run: () => selectCategory(id),
    });

    const commands: CommandPaletteItem[] = [
      {
        id: "search",
        label: "Search games",
        hint: "/",
        group: "Play",
        icon: Search,
        run: focusSearch,
      },
      {
        id: "random",
        label: "Play a random game",
        hint: "Shuffle",
        group: "Play",
        icon: Shuffle,
        run: () => window.dispatchEvent(new CustomEvent(RANDOM_GAME_EVENT)),
      },
      categoryCommand("all", "Home", Home),
      categoryCommand("recent", "Recently played", History),
      categoryCommand("favorites", "Favorites", Heart),
      categoryCommand("trending", "Trending", Flame),
      categoryCommand("fresh", "Released this week", Rocket),
      categoryCommand("action", "Action", Zap),
      categoryCommand("driving", "Driving", Car),
      categoryCommand("sports", "Sports", Trophy),
      categoryCommand("arcade", "Arcade", Gamepad2),
      categoryCommand("platformer", "Platformer", Footprints),
      categoryCommand("adventure", "Adventure", MapIcon),
      categoryCommand("puzzle", "Puzzle", Puzzle),
      categoryCommand("casual", "Casual", InfinityIcon),
      categoryCommand("sandbox", "Sandbox", Boxes),
      categoryCommand("multiplayer", "Multiplayer", Users),
      categoryCommand("shooting", "Shooting", Crosshair),
      categoryCommand("strategy", "Strategy", Swords),
      categoryCommand("idle", "Idle", Hourglass),
      categoryCommand("horror", "Horror", Moon),
      categoryCommand("flash", "Flash", Ghost),
      categoryCommand("tools", "Tools", Wrench),
      {
        id: "editors",
        label: "Editor's picks",
        group: "Browse games",
        icon: Star,
        run: () => selectCategory("editors"),
      },
      {
        id: "settings",
        label: "Open settings",
        group: "Site",
        icon: Settings,
        run: () => openSettings(),
      },
      {
        id: "changelog",
        label: "What's new",
        group: "Site",
        icon: ScrollText,
        run: () => setChangelogOpen(true),
      },
      {
        id: "bug",
        label: "Report a bug",
        group: "Site",
        icon: Bug,
        run: () => openBugReport(),
      },
      {
        id: "copy-link",
        label: "Copy link to this page",
        group: "Site",
        icon: Link2,
        run: () => {
          void navigator.clipboard?.writeText(window.location.href).catch(() => {});
        },
      },
    ];

    if (installAvailable) {
      commands.push({
        id: "install",
        label: "Install math_games as an app",
        group: "Site",
        icon: Download,
        run: () => void handleInstallApp(),
      });
    }

    return commands;
  }, [selectCategory, installAvailable, handleInstallApp, focusSearch, openBugReport, openSettings]);

  return (
    <div className="duck-bg relative h-[100dvh] w-full overflow-hidden font-sans text-[#12351f]">
      {isLocked && <SiteLock onUnlock={() => setIsUnlocked(true)} />}

      <div className="flex h-full min-h-0 w-full flex-col overflow-hidden">
        <a
          href="#main"
          className="sr-only rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-zinc-950 focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50"
        >
          Skip to games
        </a>

        <BackupBanner />

        {updateReady && (
          <div className="fixed left-1/2 top-3 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/10 bg-zinc-900/95 py-1.5 pl-3.5 pr-1.5 text-xs text-zinc-100 shadow-[0_16px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl animate-enter" role="status">
            <span className="whitespace-nowrap">New version is ready</span>
            <button
              type="button"
              onClick={() => {
                applyUpdate().catch(() => window.location.reload());
              }}
              className="rounded-full bg-[#ffd43b]/20 px-3 py-1 font-medium text-[#ffd43b] transition-colors hover:bg-[#ffd43b]/30"
            >
              Update now
            </button>
            <button
              type="button"
              aria-label="Dismiss update notice"
              onClick={() => setUpdateReady(false)}
              className="rounded-full p-1 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Main content: the home grid or one game's page. */}
        <main
          id="main"
          tabIndex={-1}
          className="relative flex min-h-0 flex-1 flex-col px-0 pb-0 pt-0 focus:outline-none sm:px-5 sm:pb-4 sm:pt-3"
        >
          <GameCatalog
            header={
              <HubHeader
                compact={headerCompact}
                searchQuery={searchQuery}
                onSearchChange={handleSearchChange}
                onSelectCategory={openAccountList}
                onGoHome={goHome}
                onOpenSettings={openSettings}
                onOpenChangelog={() => setChangelogOpen(true)}
                onShare={() => window.dispatchEvent(new Event(SHARE_EVENT))}
                onReportBug={() => openBugReport()}
                onRandom={() => window.dispatchEvent(new CustomEvent(RANDOM_GAME_EVENT))}
                onQuickFilter={openHeaderCategory}
                accountName={account?.username ?? null}
                onOpenSignIn={openSignIn}
                onSignOut={handleSignOut}
                onDeleteAccount={handleDeleteAccount}
              />
            }
            onReportBug={openBugReport}
            bugReportOpen={bugModalOpen}
            account={account}
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onSelectCategory={selectCategory}
          />
        </main>
      </div>

      {settingsOpen && (
        <React.Suspense fallback={null}>
          <SettingsModal
            isOpen={settingsOpen}
            onClose={closeSettings}
            onLockNow={() => setIsUnlocked(false)}
            onReportBug={() => {
              closeSettings();
              openBugReport();
            }}
            onConfigChange={handleConfigChange}
            tabCloakSettings={tabCloakSettings}
            onTabCloakChange={handleTabCloakChange}
          />
        </React.Suspense>
      )}

      {changelogOpen && (
        <React.Suspense fallback={null}>
          <ChangelogModal isOpen={changelogOpen} onClose={() => setChangelogOpen(false)} />
        </React.Suspense>
      )}

      <SocialAdBar />

      <BugReportModal
        isOpen={bugModalOpen}
        sourcePath={bugReportSourcePath}
        initialGame={bugReportGame}
        mode={bugReportMode}
        onClose={closeBugReport}
      />

      <AccountModal isOpen={accountModalOpen} onClose={closeAccountModal} />

      <ShareButton showButton={false} />

      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        commands={commandPaletteCommands}
        shortcutLabel={typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K"}
      />
    </div>
  );
}
