import { checkForUpdate, applyUpdate } from "./lib/updateChecker";
import * as React from "react";
import { createPortal, flushSync } from "react-dom";
import { GameCatalog, initialCategory, initialSearchQuery, type CategoryId } from "./components/GameCatalog";
import { SideNav, SideNavDrawer, canHoverPointer, type SideNavSection } from "./components/SideNav";
import { PanicButton } from "./components/PanicButton";
import { LiveMessageBoard } from "./components/LiveMessageBoard";
import { VisitorCounter } from "./components/VisitorCounter";
import { ShareButton, SHARE_EVENT } from "./components/ShareButton";
import { RANDOM_GAME_EVENT } from "./components/RandomGameButton";
import { NotificationsButton } from "./components/NotificationsButton";
import { CommandPalette, type CommandPaletteItem } from "./components/CommandPalette";
import { SiteLock } from "./components/SiteLock";
import { BugReportModal } from "./components/BugReportModal";
import { ReferralNudgeToast } from "./components/ReferralNudgeToast";
import { useTour } from "./lib/useTour";
import {
  Bug,
  Car,
  CheckCircle2,
  ChevronDown,
  Crosshair,
  Download,
  Film,
  Flame,
  Gamepad2,
  Ghost,
  Globe,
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
  Menu,
  MessageCircle,
  Puzzle,
  ScrollText,
  Search,
  Settings,
  Share2,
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
import { canInstall, isInstalled, onInstallAvailabilityChange, promptInstall } from "./lib/pwaInstall";
import { finalizePlaySession, startPlayStatsClock } from "./lib/playStats";
import { loadCatalog } from "./lib/catalog";
import { useDialogFocus } from "./lib/dialogFocus";
import {
  CHAT_COMPOSER_TARGET,
  getOnboardingSteps,
  ONBOARDING_STORAGE_KEY,
} from "./lib/onboardingSteps";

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
// The walkthrough is the only entry consumer of framer-motion, so keep it out
// of the first load; it downloads when a first-time visitor actually sees it.
const TourDialog = React.lazy(() =>
  import("./components/Tour").then((module) => ({ default: module.Tour }))
);

const HAIRLINE = "1px solid rgba(255, 255, 255, 0.07)";

const CHIP_STYLE: React.CSSProperties = {
  borderRadius: 999,
  background: "transparent",
  border: HAIRLINE,
};

const ICON_BUTTON_STYLE: React.CSSProperties = {
  borderRadius: 999,
  background: "transparent",
  border: HAIRLINE,
};

const INSTALL_NOTICE_SEEN_KEY = "polytrack_install_notice_seen";
const SITE_VISITS_KEY = "polytrack_site_visits";
// Partner referral reminders come back every so often instead of once ever:
// a few visits in, then again after the gap has passed.
const REFERRAL_NUDGE_AT_KEY = "polytrack_referral_nudge_at";
const REFERRAL_NUDGE_FIRST_VISIT = 3;
const REFERRAL_NUDGE_EVERY_VISITS = 4;
const REFERRAL_NUDGE_GAP_MS = 2 * 24 * 60 * 60 * 1000;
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
  const [installed, setInstalled] = React.useState(isInstalled);
  const [referralNudgeOpen, setReferralNudgeOpen] = React.useState(false);
  const closeReferralNudge = React.useCallback(() => setReferralNudgeOpen(false), []);
  const visitCountedRef = React.useRef(false);
  const [bugModalOpen, setBugModalOpen] = React.useState(bugReportOpenFromUrl);
  // The page the report is about, captured before /bug takes over the address bar.
  const [bugReportSourcePath, setBugReportSourcePath] = React.useState("/");
  // A game the reporter was playing; the form fills this in for them.
  const [bugReportGame, setBugReportGame] = React.useState("");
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
  const [installNoticeVisible, setInstallNoticeVisible] = React.useState(() => {
    try {
      return localStorage.getItem(INSTALL_NOTICE_SEEN_KEY) !== "true";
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
  const [sideNavExpanded, setSideNavExpanded] = React.useState(() => {
    try {
      const saved = localStorage.getItem("polytrack_side_nav_expanded");
      if (saved !== null) return saved === "true";
    } catch {}
    // A 1280px-wide window has room for the rail's labels, so it starts open
    // there and stays an icon strip on narrower screens.
    return typeof window !== "undefined" && window.matchMedia("(min-width: 1280px)").matches;
  });
  // A window widened past 1280px gets the labels too, unless the visitor has
  // already collapsed the rail themselves (that choice is persisted).
  React.useEffect(() => {
    const wide = window.matchMedia("(min-width: 1280px)");
    const onChange = () => {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem("polytrack_side_nav_expanded");
      } catch {}
      if (saved === null && wide.matches) setSideNavExpanded(true);
    };
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  // Phones show a search button; this panel holds the field until it is opened.
  const [mobileSearchOpen, setMobileSearchOpen] = React.useState(false);
  // The brand chip opens the partner links (movies and a second game hub).
  const [brandMenuOpen, setBrandMenuOpen] = React.useState(false);
  const brandMenuRef = React.useRef<HTMLDivElement>(null);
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

  // First-visit walkthrough; the storage flag keeps it to one showing.
  const onboarding = useTour(ONBOARDING_STORAGE_KEY);
  const {
    open: onboardingOpen,
    setOpen: setOnboardingOpen,
    index: onboardingIndex,
    setIndex: setOnboardingIndex,
  } = onboarding;
  // The side rail is desktop-only, so phones get the same tour without it.
  const isPhoneViewport = React.useMemo(
    () => window.matchMedia("(max-width: 767px)").matches,
    []
  );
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
  const tourSteps = React.useMemo(() => getOnboardingSteps(isPhoneViewport), [isPhoneViewport]);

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

  React.useEffect(() => {
    if (visitCountedRef.current) return;
    visitCountedRef.current = true;

    try {
      const previousVisits = Number.parseInt(localStorage.getItem(SITE_VISITS_KEY) || "0", 10);
      const visits = Number.isFinite(previousVisits) && previousVisits > 0 ? previousVisits + 1 : 1;
      localStorage.setItem(SITE_VISITS_KEY, String(visits));

      // Referrals get a corner reminder on their own rhythm.
      const referralDueEveryFewVisits =
        visits >= REFERRAL_NUDGE_FIRST_VISIT &&
        (visits - REFERRAL_NUDGE_FIRST_VISIT) % REFERRAL_NUDGE_EVERY_VISITS === 0;
      const previousReferralNudge = Number(localStorage.getItem(REFERRAL_NUDGE_AT_KEY) || "0");
      const referralQuietEnough =
        !Number.isFinite(previousReferralNudge) ||
        previousReferralNudge <= 0 ||
        Date.now() - previousReferralNudge > REFERRAL_NUDGE_GAP_MS;

      if (referralDueEveryFewVisits && referralQuietEnough) {
        localStorage.setItem(REFERRAL_NUDGE_AT_KEY, String(Date.now()));
        setReferralNudgeOpen(true);
      }
    } catch {
      // The visit prompt is optional when browser storage is unavailable.
    }
  }, []);

  React.useEffect(() => {
    if (!installNoticeVisible) return;
    try {
      localStorage.setItem(INSTALL_NOTICE_SEEN_KEY, "true");
    } catch {}
    const timer = window.setTimeout(() => setInstallNoticeVisible(false), 5000);
    return () => window.clearTimeout(timer);
  }, [installNoticeVisible]);

  // The browser can hand over its install prompt at any time; the notice and
  // the command palette both follow its availability.
  React.useEffect(
    () =>
      onInstallAvailabilityChange(() => {
        setInstallAvailable(canInstall());
        setInstalled(isInstalled());
      }),
    []
  );

  const handleInstallApp = React.useCallback(async () => {
    const outcome = await promptInstall();
    if (outcome === "accepted") {
      setInstallNoticeVisible(false);
      try {
        localStorage.setItem(INSTALL_NOTICE_SEEN_KEY, "true");
      } catch {}
    }
  }, []);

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

  // On phones the chat lives in its own panel, so switch to it while the tour
  // is on that step and go back to the games panel when the tour closes.
  const handleTourIndexChange = React.useCallback(
    (nextIndex: number) => {
      setOnboardingIndex(nextIndex);
      if (isPhoneViewport) {
        setMobilePanel(tourSteps[nextIndex]?.target === CHAT_COMPOSER_TARGET ? "chat" : "games");
      }
    },
    [isPhoneViewport, setOnboardingIndex, tourSteps]
  );

  const handleTourOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      setOnboardingOpen(nextOpen);
      if (!nextOpen && isPhoneViewport) setMobilePanel("games");
    },
    [isPhoneViewport, setOnboardingOpen]
  );

  // Show the walkthrough once, after the intro reveal and any gate has cleared.
  React.useEffect(() => {
    if (isLocked || settingsOpen || onboarding.seen()) return;
    const timer = window.setTimeout(() => {
      // Expand the side rail so its labels are readable while it is highlighted.
      // Phones have no rail step and touch screens must not be left open, so
      // only a desktop pointer expands it.
      if (!isPhoneViewport && canHoverPointer()) setSideNavExpanded(true);
      onboarding.start();
    }, 1600);
    return () => window.clearTimeout(timer);
  }, [isLocked, settingsOpen, onboarding.seen, onboarding.start, isPhoneViewport]);

  // Remember whether the nav options are open or closed between visits.
  const bugReturnUrlRef = React.useRef("/");
  const settingsReturnUrlRef = React.useRef("/");

  const openBugReport = React.useCallback((gameName?: string) => {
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

  // A message notification opens the conversation, turning the chat panel back
  // on if it had been hidden in Settings.
  const openChatFromNotification = React.useCallback(() => {
    setMobilePanel("chat");
    setChatFocusOpen(true);
    setSideChatEnabled((enabled) => {
      if (enabled) return enabled;
      try {
        localStorage.setItem("polytrack_side_chat_enabled", "true");
      } catch {}
      return true;
    });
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

  // The brand menu closes on a click elsewhere or Escape.
  React.useEffect(() => {
    if (!brandMenuOpen) return;
    const closeOnOutside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (brandMenuRef.current && !brandMenuRef.current.contains(target)) {
        setBrandMenuOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setBrandMenuOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [brandMenuOpen]);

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
          category("verified", "Verified", CheckCircle2),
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
          <div
            className="solid-3d-panel relative grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-1.5 gap-y-1.5 px-2 py-1.5 sm:flex sm:flex-wrap sm:gap-x-3 sm:gap-y-1 sm:px-4 sm:py-2 lg:min-h-[3.5rem]"
            style={{
              background: "#1d1d1d",
              borderRadius: 16,
              border: HAIRLINE,
            }}
          >
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              aria-haspopup="dialog"
              aria-expanded={mobileNavOpen}
              title="Browse games"
              style={CHIP_STYLE}
              className={`order-1 col-start-1 row-start-1 ${hasFinePointer ? "hidden" : "inline-flex"} h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full p-0 text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white active:scale-[0.98]`}
            >
              <Menu aria-hidden="true" className="h-4 w-4" />
            </button>

            {/* The network tag sits at the top left, beside the phone menu button. */}
            <div
              ref={brandMenuRef}
              className="relative order-1 col-start-2 row-start-1 min-w-0 shrink-0 justify-self-start sm:col-auto sm:row-auto"
            >
              <button
                type="button"
                onClick={() => setBrandMenuOpen((open) => !open)}
                aria-label="math_class:network menu"
                aria-haspopup="menu"
                aria-expanded={brandMenuOpen}
                title="Open the math_class:network menu"
                className="group flex cursor-pointer items-center"
              >
                <span
                  style={{
                    borderRadius: 999,
                    background: "rgba(255, 255, 255, 0.06)",
                    boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.04), inset 0 1px 0 0 rgba(255, 255, 255, 0.08)",
                  }}
                  className="flex items-center gap-1 whitespace-nowrap px-2 py-1 font-mono text-[11px] font-semibold tracking-tight text-zinc-100 transition-colors group-hover:text-white sm:px-3 sm:text-xs"
                >
                  math_class<span className="hidden sm:inline">:network</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-3 w-3 shrink-0 text-zinc-400 transition-transform group-hover:text-zinc-200 ${
                      brandMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </span>
              </button>
              {brandMenuOpen && (
                <div
                  role="menu"
                  aria-label="math_class:network"
                  className="absolute left-0 top-[calc(100%+0.5rem)] z-40 w-56 overflow-hidden rounded-xl border border-white/[0.07] bg-[#1d1d1d] p-1 text-left"
                >
                  {[
                    { id: "movies", label: "Unblocked movies", icon: Film, href: "https://watch.benlaunches.icu" },
                    { id: "games", label: "Unblocked games", icon: Gamepad2, href: "https://games.mathclass.uk" },
                    { id: "chat", label: "Chat", icon: MessageCircle, href: "https://chat.mathclass.uk" },
                  ].map(({ id, label, icon: Icon, href }) => (
                    <a
                      key={id}
                      role="menuitem"
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setBrandMenuOpen(false)}
                      className="flex h-8 w-full items-center gap-2 rounded-lg px-2.5 text-xs text-zinc-200 transition-colors hover:bg-white/[0.06] hover:text-white"
                    >
                      <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-zinc-400" />
                      {label}
                    </a>
                  ))}
                  <div role="separator" className="my-1 h-px bg-white/[0.06]" />
                  {[
                    { id: "proxy", label: "Web proxy", icon: Globe },
                  ].map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      role="menuitem"
                      disabled
                      aria-disabled="true"
                      title={`${label} is not built yet`}
                      className="flex h-8 w-full cursor-not-allowed items-center gap-2 rounded-lg px-2.5 text-xs text-zinc-400"
                    >
                      <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-zinc-500" />
                      {label}
                      <span className="ml-auto font-mono text-[10px] text-zinc-500">Soon</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Dead centre from lg up; on phones it takes its own row. */}
            <div
              className={`order-3 col-span-3 row-start-2 w-full min-w-0 sm:col-auto sm:row-auto lg:absolute lg:left-1/2 lg:top-1/2 lg:order-none lg:w-[26rem] lg:max-w-[42vw] lg:-translate-x-1/2 lg:-translate-y-1/2 ${
                mobilePanel === "chat" ? "hidden md:block" : ""
              }`}
            >
              <div ref={searchMenuRef} data-tour-target="search" className="relative w-full">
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
                  className={`${mobileSearchOpen ? "block" : "hidden"} absolute inset-x-0 top-[calc(100%+0.35rem)] z-50 rounded-xl border border-white/[0.09] bg-[#1d1d1d] p-2 shadow-[0_18px_50px_rgba(0,0,0,0.55)] sm:static sm:block sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none`}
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
                      className="h-9 w-full appearance-none pl-8 pr-11 text-xs text-zinc-100 transition-colors placeholder:text-zinc-500 focus:outline-none sm:h-10 sm:pl-9 sm:pr-16 sm:text-sm [&::-webkit-search-cancel-button]:appearance-none"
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
                        className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[11px] leading-none text-zinc-500 sm:block"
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

            <div className="relative z-10 order-2 col-start-3 row-start-1 ml-auto flex shrink-0 items-center gap-1 justify-self-end sm:col-auto sm:row-auto sm:gap-2">
              <NotificationsButton
                onOpenChangelog={() => setChangelogOpen(true)}
                onOpenChat={openChatFromNotification}
              />
              <ShareButton />
              <button
                type="button"
                data-tour-target="settings"
                onClick={() => openSettings()}
                title="Settings & Site Lock"
                aria-label="Settings"
                aria-haspopup="dialog"
                aria-expanded={settingsOpen}
                style={ICON_BUTTON_STYLE}
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full p-0 text-zinc-300 transition-colors hover:bg-white/[0.12] hover:text-white active:scale-[0.98] sm:h-9 sm:w-9"
              >
                <Settings aria-hidden="true" className="h-4 w-4" />
              </button>
              <PanicButton />
            </div>
          </div>
        </header>

        {installNoticeVisible && !installed && (
          <div className="fixed right-3 top-3 z-50 flex max-w-[min(24rem,calc(100vw-1.5rem))] items-start gap-3 rounded-2xl border border-white/10 bg-zinc-900/95 p-3.5 pr-2.5 text-zinc-100 shadow-[0_16px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl animate-enter" role="status">
            <div className="min-w-0 flex-1">
              <p className="text-xs leading-relaxed">Install math_games to use it like an app: its own window, home-screen icon and faster launches.</p>
              {installAvailable && (
                <button
                  type="button"
                  onClick={() => void handleInstallApp()}
                  className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-zinc-950 transition-colors hover:bg-zinc-200 active:scale-[0.98]"
                >
                  <Download aria-hidden="true" className="h-3 w-3" />
                  Install app
                </button>
              )}
            </div>
            <button type="button" aria-label="Close install notice" onClick={() => {
              setInstallNoticeVisible(false);
              try {
                localStorage.setItem(INSTALL_NOTICE_SEEN_KEY, "true");
              } catch {}
            }} className="shrink-0 rounded-full p-1 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white">
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        )}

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
                    <h1 className="sr-only">Unblocked games at school — free browser games on math_games</h1>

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
                onReportBug={openBugReport}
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

      <BugReportModal
        isOpen={bugModalOpen}
        sourcePath={bugReportSourcePath}
        initialGame={bugReportGame}
        onClose={closeBugReport}
      />

      <ReferralNudgeToast
        isOpen={referralNudgeOpen}
        onClose={closeReferralNudge}
      />

      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        commands={commandPaletteCommands}
        shortcutLabel={typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K"}
      />

      {onboardingOpen && (
        <React.Suspense fallback={null}>
          <TourDialog
            steps={tourSteps}
            open={onboardingOpen}
            onOpenChange={handleTourOpenChange}
            index={onboardingIndex}
            onIndexChange={handleTourIndexChange}
            onFinish={onboarding.markSeen}
            onSkip={onboarding.markSeen}
            showProgress
            dark
          />
        </React.Suspense>
      )}
    </div>
  );
}
