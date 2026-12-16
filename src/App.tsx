import { checkForUpdate, applyUpdate } from "./lib/updateChecker";
import * as React from "react";
import { createPortal, flushSync } from "react-dom";
import { GameCatalog, initialCategory, initialSearchQuery, type CategoryId } from "./components/GameCatalog";
import { SideNav, SideNavDrawer, canHoverPointer, type SideNavSection } from "./components/SideNav";
import { AdFreeButton } from "./components/AdFreeButton";
import { HeaderNetworkMenu } from "./components/HeaderNetworkMenu";
import { MobileNavMenu } from "./components/MobileNavMenu";
import { LiveMessageBoard } from "./components/LiveMessageBoard";
import { VisitorCounter } from "./components/VisitorCounter";
import { ShareButton, SHARE_EVENT } from "./components/ShareButton";
import { RANDOM_GAME_EVENT } from "./components/RandomGameButton";
import { CommandPalette, type CommandPaletteItem } from "./components/CommandPalette";
import { SiteLock } from "./components/SiteLock";
import { BugReportModal } from "./components/BugReportModal";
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
  Footprints,
  Boxes,
  Map as MapIcon,
  Moon,
  Home,
  Hourglass,
  Infinity as InfinityIcon,
  Link2,
  MessageCircle,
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
} from "lucide-react";
import { applyTabCloak, loadTabCloakSettings, saveTabCloakSettings, type TabCloakSettings } from "./lib/tabCloak";
import { BUG_REPORT_FORM_URL } from "./lib/siteMeta";
import { maybeNotifyNewGames, notifySiteUpdate } from "./lib/gameNotifications";
import { canInstall, onInstallAvailabilityChange, promptInstall } from "./lib/pwaInstall";
import { finalizePlaySession, startPlayStatsClock } from "./lib/playStats";
import { loadCatalog } from "./lib/catalog";
import { useDialogFocus } from "./lib/dialogFocus";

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

const HAIRLINE = "1px solid rgba(255, 255, 255, 0.07)";

const CHIP_STYLE: React.CSSProperties = {
  borderRadius: 999,
  background: "transparent",
  border: HAIRLINE,
};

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
  // Presence moved into the chat panel: it beats only while the live online
  // count is on screen, so visitors who never open chat send no heartbeat.
  const [settingsOpen, setSettingsOpen] = React.useState(settingsOpenFromUrl);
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
  const [sideChatEnabled, setSideChatEnabled] = React.useState(() => localStorage.getItem("polytrack_side_chat_enabled") !== "false");
  // Settings > Show side navigation hides the left rail when turned off.
  const [sideNavHidden, setSideNavHidden] = React.useState(() => {
    try {
      return localStorage.getItem("polytrack_side_nav_hidden") === "true";
    } catch {
      return false;
    }
  });
  // A new worker taking over means this tab is still running the previous
  // bundle; offer the reload instead of letting it sit on old features.
  const [updateReady, setUpdateReady] = React.useState(false);
  const [mobilePanel, setMobilePanel] = React.useState<"games" | "chat">("games");
  const [isUnlocked, setIsUnlocked] = React.useState(false);
  // Search and the active filter live here so the top nav and side nav can
  // drive the catalog without passing refs around.
  const [searchQuery, setSearchQuery] = React.useState(initialSearchQuery);
  const [selectedCategory, setSelectedCategory] = React.useState<CategoryId>(initialCategory);
  // The rail starts closed on every device, which is the roomier look on a
  // school screen. An expand the visitor makes by hand is remembered, and the
  // screen size never opens it on its own.
  const [sideNavExpanded, setSideNavExpanded] = React.useState(() => {
    try {
      return localStorage.getItem("polytrack_side_nav_expanded") === "true";
    } catch {
      return false;
    }
  });
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  // Phones show a search button; this panel holds the field until it is opened.
  const [mobileSearchOpen, setMobileSearchOpen] = React.useState(false);
  // Chat opened from the side navigation takes over the middle of the screen,
  // instead of living in its usual narrow column.
  const [chatFocusOpen, setChatFocusOpen] = React.useState(false);
  const chatDialogRef = React.useRef<HTMLDivElement>(null);
  const searchRef = React.useRef<HTMLInputElement>(null);
  const searchMenuRef = React.useRef<HTMLDivElement>(null);

  // The mobile search button opens the panel; focus lands in the field once it
  // is on screen, so a tap is all it takes to start typing.
  const focusSearch = React.useCallback(() => {
    // Render the panel before focusing: iOS only raises the keyboard when focus
    // happens inside the tap that opened it, not in a later timer.
    flushSync(() => setMobileSearchOpen(true));
    searchRef.current?.focus();
  }, []);

  React.useEffect(() => {
    if (!mobileSearchOpen) return;
    const closeOnOutside = (event: PointerEvent) => {
      if (!searchMenuRef.current?.contains(event.target as Node)) setMobileSearchOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileSearchOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileSearchOpen]);

  useDialogFocus({
    active: chatFocusOpen,
    onClose: () => setChatFocusOpen(false),
    panelRef: chatDialogRef,
  });

  // The left rail is a computer affordance: touch screens (a phone or an iPad,
  // whatever their width) get the drawer from the header instead.
  const [hasFinePointer, setHasFinePointer] = React.useState(canHoverPointer);
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setHasFinePointer(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  // A tablet is wider than a phone but still short of the desktop rail, and
  // its bug reports go to the form.
  const isTabletViewport = React.useMemo(
    () => window.matchMedia("(min-width: 768px) and (max-width: 1279px)").matches,
    []
  );
  React.useEffect(() => {
    document.getElementById("boot-loader")?.remove();
  }, []);

  React.useEffect(() => {
    let isMounted = true;

    // A check reads /version.json and asks the service worker to update, so it
    // is not free: boot, a half-hour beat, and focus only when the last look is
    // old enough. Returning to a tab should not pay for another full check.
    const RECHECK_GAP_MS = 300_000;
    const UPDATE_POLL_MS = 1_800_000;
    let lastCheckAt = 0;

    const runCheck = async (force = false) => {
      const now = Date.now();
      if (!force && now - lastCheckAt < RECHECK_GAP_MS) return;
      lastCheckAt = now;
      try {
        const res = await checkForUpdate();
        if (isMounted && res.hasUpdate) {
          setUpdateReady(true);
          // Reach the OS too, even when this tab is the one on screen.
          void notifySiteUpdate(res.latestVersion, res.latestBuildIso);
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
  React.useEffect(() => {
    loadCatalog()
      .then((games) => maybeNotifyNewGames(games))
      .catch(() => {});
  }, []);

  // Games open in a new tab, so finish timing the last one when the hub is
  // visible again (return, back navigation or a restored page).
  React.useEffect(() => {
    // The stats clock counts every second the hub or a game is open.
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

  // Remember whether the nav options are open or closed between visits.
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

  // The header's panic button is gone, but the panic key stays: "}" leaves the
  // site for the address set in Settings.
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

  const toggleSideNav = React.useCallback(() => {
    setSideNavExpanded((expanded) => {
      const next = !expanded;
      try {
        localStorage.setItem("polytrack_side_nav_expanded", next ? "true" : "false");
      } catch {}
      return next;
    });
  }, []);

  const selectCategory = React.useCallback((category: CategoryId) => {
    setSelectedCategory(category);
    setMobileSearchOpen(false);
    setMobileNavOpen(false);
    setChatFocusOpen(false);
    setMobilePanel("games");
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
      categoryCommand("puzzle", "Puzzle", Puzzle),
      categoryCommand("casual", "Casual", InfinityIcon),
      categoryCommand("multiplayer", "Multiplayer", Users),
      categoryCommand("shooting", "Shooting", Crosshair),
      categoryCommand("strategy", "Strategy", Swords),
      categoryCommand("idle", "Idle", Hourglass),
      categoryCommand("flash", "Flash", Ghost),
      categoryCommand("tools", "Tools", Wrench),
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
  }, [selectCategory, installAvailable, handleInstallApp]);

  // The side navigation mirrors the catalog's filters plus the hub's actions,
  // grouped the same way in both the rail and the phone drawer.
  const sideNavSections: SideNavSection[] = React.useMemo(() => {
    const category = (id: CategoryId, label: string, icon: SideNavSection["items"][number]["icon"]) => ({
      id,
      label,
      icon,
      active: selectedCategory === id,
      onSelect: () => selectCategory(id),
    });

    return [
      {
        items: [
          category("all", "Home", Home),
          category("recent", "Recently played", History),
          category("favorites", "Favorites", Heart),
          category("trending", "Trending", Flame),
          category("fresh", "Released this week", Rocket),
        ],
      },
      {
        items: [
          category("action", "Action", Zap),
          category("driving", "Driving", Car),
          category("sports", "Sports", Trophy),
          category("arcade", "Arcade", Gamepad2),
          category("platformer", "Platformer", Footprints),
          category("adventure", "Adventure", MapIcon),
          category("puzzle", "Puzzle", Puzzle),
          category("casual", "Casual", InfinityIcon),
          category("sandbox", "Sandbox", Boxes),
          category("multiplayer", "Multiplayer", Users),
          category("shooting", "Shooting", Crosshair),
          category("strategy", "Strategy", Swords),
          category("idle", "Idle", Hourglass),
          category("horror", "Horror", Moon),
          category("flash", "Flash", Ghost),
          category("tools", "Tools", Wrench),
        ],
      },
      {
        items: [
          category("editors", "Editor's picks", Star),
        ],
      },
      {
        items: [
          ...(sideChatEnabled
            ? [
                {
                  id: "chat",
                  label: "Community chat",
                  icon: MessageCircle,
                  active: chatFocusOpen,
                  onSelect: () => {
                    setMobileNavOpen(false);
                    setChatFocusOpen(true);
                  },
                },
              ]
            : []),
          {
            id: "report",
            label: "Report a bug",
            icon: Bug,
            onSelect: () => {
              setMobileNavOpen(false);
              openBugReport();
            },
          },
        ],
      },
    ];
  }, [selectedCategory, selectCategory, sideChatEnabled, chatFocusOpen, openBugReport, focusSearch]);

  // Animate the collapse over the links' real width: transitioning a fixed max-width
  // leaves dead time before the links start to shrink, which reads as a snap.
  return (
    <div
      className="relative h-[100dvh] w-full font-sans text-zinc-100 overflow-hidden"
      style={{ background: "#09090b" }}
    >
      {isLocked && <SiteLock onUnlock={() => setIsUnlocked(true)} />}

      <div
        className="flex h-full min-h-0 w-full flex-col overflow-hidden"
        style={{ backgroundColor: "#161616" }}
      >
        <a
          href="#main"
          className="sr-only rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-zinc-950 focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50"
        >
          Skip to games
        </a>

        {/* 3D Top Navigation Bar */}
        <header className="px-2 pt-1.5 sm:px-4 sm:pt-3 shrink-0 z-20">
          <div className="topnav-3d relative flex w-full flex-wrap items-center gap-1.5 px-2 py-1.5 sm:flex-nowrap sm:gap-2.5 sm:px-3 sm:py-2 lg:min-h-[3.5rem]">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              aria-haspopup="dialog"
              aria-expanded={mobileNavOpen}
              title="Browse games"
              style={CHIP_STYLE}
              className="order-1 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full p-0 text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white active:scale-[0.98] sm:hidden"
            >
              {/* Two rules, the lower one shorter: the open-navigation glyph. */}
              <span aria-hidden="true" className="flex w-4 flex-col gap-[4px]">
                <span className="h-[2px] w-4 rounded-full bg-current" />
                <span className="h-[2px] w-2.5 rounded-full bg-current" />
              </span>
            </button>

            {/* A phone shows only the menu button and the site name here. All
                the other controls live inside that menu. */}
            <span className="order-2 min-w-0 truncate pl-1 font-mono text-[13px] font-semibold tracking-tight text-zinc-100 sm:hidden">
              mathclass
            </span>

            {/* The search bar leads the nav, so the field is the first thing on
                the left. Phones keep the search inside the hamburger menu. */}
            <div
              className={`order-2 min-w-0 shrink-0 ${
                mobilePanel === "chat" ? "hidden md:block" : "hidden sm:block"
              }`}
            >
              <div ref={searchMenuRef} className="relative w-9 sm:w-[11rem] xl:w-[16rem]">
                {/* Phones get a search button; the field opens in a dropdown
                    under it so the header keeps one compact row. */}
                <button
                  id="game-search-button"
                  type="button"
                  onClick={() => {
                    if (mobileSearchOpen) {
                      setMobileSearchOpen(false);
                      searchRef.current?.blur();
                    } else {
                      focusSearch();
                    }
                  }}
                  aria-label="Search games"
                  aria-expanded={mobileSearchOpen}
                  aria-controls="game-search-panel"
                  style={{
                    ...CHIP_STYLE,
                    borderRadius: 8,
                    background: "rgba(255, 255, 255, 0.03)",
                  }}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full p-0 text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white active:scale-[0.98] sm:hidden"
                >
                  <Search aria-hidden="true" className="h-4 w-4" />
                </button>

                <div
                  id="game-search-panel"
                  className={`${mobileSearchOpen ? "block" : "hidden"} absolute left-0 top-[calc(100%+0.35rem)] z-50 w-[min(18rem,calc(100vw-2rem))] rounded-xl border border-white/[0.09] bg-[#1d1d1d] p-2 shadow-[0_18px_50px_rgba(0,0,0,0.55)] sm:static sm:block sm:w-full sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none`}
                >
                  <div className="relative w-full">
                    <label htmlFor="game-search" className="sr-only">
                      Search games
                    </label>
                    <Search
                      aria-hidden="true"
                      className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400 sm:left-3 sm:h-4 sm:w-4"
                    />
                    <input
                      id="game-search"
                      ref={searchRef}
                      type="search"
                      name="q"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") {
                          if (searchQuery) {
                            event.preventDefault();
                            event.stopPropagation();
                            setSearchQuery("");
                          } else {
                            setMobileSearchOpen(false);
                          }
                        }
                        if (event.key === "Enter" && mobileSearchOpen) {
                          event.preventDefault();
                          setMobileSearchOpen(false);
                          searchRef.current?.blur();
                        }
                      }}
                      placeholder="Search games"
                      autoComplete="off"
                      spellCheck={false}
                      style={{
                        ...CHIP_STYLE,
                        borderRadius: 8,
                        background: "rgba(255, 255, 255, 0.03)",
                      }}
                      className="h-9 w-full appearance-none pl-8 pr-9 text-xs text-zinc-100 transition-colors placeholder:text-zinc-500 focus:outline-none sm:h-10 sm:pl-9 sm:pr-10 sm:text-sm xl:pr-16 [&::-webkit-search-cancel-button]:appearance-none"
                    />
                    {searchQuery ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery("");
                          searchRef.current?.focus();
                        }}
                        aria-label="Clear search"
                        className="absolute right-1.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-zinc-100 sm:right-2 sm:h-7 sm:w-7"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    ) : (
                      <kbd
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[11px] leading-none text-zinc-500 xl:block"
                      >
                        /
                      </kbd>
                    )}
                  </div>
                  <p className="px-1 pt-1.5 text-[11px] text-zinc-500 sm:hidden">
                    The games below filter as you type.
                  </p>
                </div>
              </div>
            </div>

            {/* Centre: the network menu, with the Settings gear at its right
                edge. A phone shows these links inside the hamburger menu. */}
            <div
              className={`order-4 hidden w-full min-w-0 items-center justify-start sm:order-3 sm:flex sm:w-auto sm:flex-1 sm:justify-center ${
                mobilePanel === "chat" ? "md:flex" : ""
              }`}
            >
              <div className="topnav-tray-3d flex w-full max-w-full items-center overflow-x-auto rounded-xl p-1.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden sm:w-auto">
                <HeaderNetworkMenu
                  onOpenSettings={openSettings}
                  onShare={() => window.dispatchEvent(new Event(SHARE_EVENT))}
                />
              </div>
            </div>

            <div className="relative z-10 order-3 ml-auto hidden shrink-0 items-center gap-1 sm:order-4 sm:flex sm:gap-2">
              <AdFreeButton />
              <ShareButton showButton={false} />
            </div>
          </div>
          {/* Copyright line under the top nav. The DMCA link opens the site's
              Google Form in a new tab. */}
          <p className="mt-1 truncate px-1 text-center text-[10.5px] leading-4 text-zinc-500 sm:mt-1.5 sm:text-[11px]">
            All games licensed and copyrighted.{" "}
            <a
              href={BUG_REPORT_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-zinc-300 underline decoration-white/25 underline-offset-2 transition-colors hover:text-white hover:decoration-white/60"
            >
              DMCA takedown request
            </a>
          </p>
        </header>

        <BackupBanner />

        {updateReady && (
          <div className="fixed left-1/2 top-3 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/10 bg-zinc-900/95 py-1.5 pl-3.5 pr-1.5 text-xs text-zinc-100 shadow-[0_16px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl animate-enter" role="status">
            <span className="whitespace-nowrap">New version is ready</span>
            <button
              type="button"
              onClick={() => {
                applyUpdate().catch(() => window.location.reload());
              }}
              className="rounded-full bg-amber-400/20 px-3 py-1 font-medium text-amber-300 transition-colors hover:bg-amber-400/30"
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

        {/* Main Content Area */}
        <main
          id="main"
          tabIndex={-1}
          className="flex-1 flex flex-col md:flex-row min-h-0 p-2 gap-2 overflow-hidden focus:outline-none sm:p-3 sm:gap-3 md:p-4 md:pb-3"
        >
                    <h1 className="sr-only">Math class courses, lessons and study help for students — learn and practise maths on math_class</h1>

          {hasFinePointer && !sideNavHidden && (
            <SideNav
              sections={sideNavSections}
              expanded={sideNavExpanded}
              onToggleExpanded={toggleSideNav}
            />
          )}

          <section
            id="games-panel"
            aria-label="Games"
            className={`${mobilePanel === "games" ? "flex" : "hidden"} md:flex flex-1 flex-col min-h-0 min-w-0`}
          >
            <div id="games" className="flex-1 flex flex-col min-h-0">
              <GameCatalog
                bugReportOpen={bugModalOpen}
                searchQuery={searchQuery}
                onSearchQueryChange={setSearchQuery}
                selectedCategory={selectedCategory}
                onSelectCategory={selectCategory}
              />
            </div>
          </section>

          {sideChatEnabled && (
            <aside
              id="chat-panel"
              aria-label="Chat and visitor count"
              className={`${mobilePanel === "chat" ? "flex" : "hidden"} md:flex w-full md:w-72 lg:w-[22rem] flex-1 md:flex-none flex-col gap-3 shrink-0 min-h-0 md:h-full md:max-h-full`}
            >
              <div className="flex-1 min-h-0 flex flex-col">
                <LiveMessageBoard />
              </div>
              <div className="shrink-0">
                <VisitorCounter />
              </div>
            </aside>
          )}
        </main>

        <SideNavDrawer
          open={mobileNavOpen}
          sections={sideNavSections}
          onClose={() => setMobileNavOpen(false)}
          top={
            <MobileNavMenu
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onOpenSettings={() => {
                setMobileNavOpen(false);
                openSettings();
              }}
              onShare={() => {
                setMobileNavOpen(false);
                window.dispatchEvent(new Event(SHARE_EVENT));
              }}
              onClose={() => setMobileNavOpen(false)}
            />
          }
        />

        {/* The community chat on its own, centred and much wider than its column. */}
        {chatFocusOpen && sideChatEnabled &&
          createPortal(
            <div className="fixed inset-0 z-[80] flex items-center justify-center p-2 sm:p-6">
              <div
                aria-hidden="true"
                onClick={() => setChatFocusOpen(false)}
                className="absolute inset-0 bg-black/75 backdrop-blur-sm animate-enter"
              />
              <div
                ref={chatDialogRef}
                role="dialog"
                aria-modal="true"
                aria-label="Community chat"
                tabIndex={-1}
                className="relative flex h-[min(46rem,calc(100dvh-1rem))] w-full max-w-5xl flex-col overflow-hidden outline-none animate-enter sm:h-[min(46rem,calc(100dvh-3rem))]"
              >
                <LiveMessageBoard
                  title="Community chat"
                  onClose={() => setChatFocusOpen(false)}
                />
              </div>
            </div>,
            document.body
          )}

        <nav
          aria-label="Mobile navigation"
          className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-center bg-gradient-to-t from-zinc-950/95 via-zinc-950/70 to-transparent px-3 pt-3 pb-[calc(0.4rem+env(safe-area-inset-bottom))] md:hidden"
        >
          <div className="flex w-full max-w-sm items-center gap-1 rounded-2xl border border-white/[0.06] bg-[#171717]/90 p-1 shadow-[0_8px_28px_rgba(0,0,0,0.38)] backdrop-blur-xl">
            <button
              type="button"
              onClick={() => setMobilePanel("games")}
              aria-controls="games-panel"
              aria-pressed={mobilePanel === "games"}
              className={`flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                mobilePanel === "games"
                  ? "bg-white/[0.09] text-zinc-100 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
                  : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100"
              }`}
            >
              <Gamepad2 aria-hidden="true" className="h-4 w-4" />
              <span>Games</span>
            </button>
            {sideChatEnabled && (
              <button
                type="button"
                onClick={() => setMobilePanel("chat")}
                aria-controls="chat-panel"
                aria-pressed={mobilePanel === "chat"}
                className={`flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  mobilePanel === "chat"
                    ? "bg-white/[0.09] text-zinc-100 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
                    : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100"
                }`}
              >
                <MessageCircle aria-hidden="true" className="h-4 w-4" />
                <span>Chat</span>
              </button>
            )}
          </div>
        </nav>
      </div>

      {settingsOpen && (
        <React.Suspense fallback={null}>
      <SettingsModal
        isOpen={settingsOpen}
        updateReady={updateReady}
        onUpdateReadyChange={setUpdateReady}
        onClose={closeSettings}
        onLockNow={() => setIsUnlocked(false)}
        onReportBug={() => {
          closeSettings();
          openBugReport();
        }}
        onConfigChange={handleConfigChange}
        tabCloakSettings={tabCloakSettings}
        onTabCloakChange={handleTabCloakChange}
        sideChatEnabled={sideChatEnabled}
        sideNavHidden={sideNavHidden}
        onSideNavHiddenChange={(hidden) => {
          try {
            localStorage.setItem("polytrack_side_nav_hidden", hidden ? "true" : "false");
          } catch {}
          setSideNavHidden(hidden);
        }}
        onSideChatChange={(enabled) => {
          localStorage.setItem("polytrack_side_chat_enabled", enabled ? "true" : "false");
          setSideChatEnabled(enabled);
          if (!enabled) {
            setMobilePanel("games");
            setChatFocusOpen(false);
          }
        }}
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

      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        commands={commandPaletteCommands}
        shortcutLabel={typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K"}
      />
    </div>
  );
}
