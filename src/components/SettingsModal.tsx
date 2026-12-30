import { checkForUpdate, applyUpdate, type CheckUpdateResult } from "@/lib/updateChecker";
import * as React from "react";
import { X, ArrowLeft, ChevronRight, Lock, ShieldAlert, Check, Key, ShieldCheck, Eye, EyeOff, Bell, Globe, Download, Trash2, Bug, BarChart3, Timer, MousePointerClick, Gamepad2, Trophy, Search, LayoutGrid, WifiOff, EyeOff as CloakIcon, Siren, Link2, Mail, RotateCcw, Gift, ExternalLink, Keyboard, RefreshCw, CheckCircle2, Share2 } from "lucide-react";
import { loadReferrals, type ReferralLink } from "@/lib/referrals";
import { SITE_VERSION } from "@/lib/changelog";
import { useDialogFocus } from "@/lib/dialogFocus";
import { testFrameLoad } from "@/lib/frameReachability";

import {
  isNotificationsEnabled,
  notificationsSupported,
  notificationPermission,
  requestNotificationPermission,
  setNotificationsEnabled,
  showNewGameNotification,
  startBackgroundNotifications,
  stopBackgroundNotifications,
} from "@/lib/gameNotifications";
import type { TabCloakSettings } from "@/lib/tabCloak";
import { formatLastUpdated, LAST_UPDATED_ISO } from "@/lib/lastUpdated";
import {
  deleteAllGamePacks,
  deleteGamePack,
  downloadGamePack,
  formatPackSize,
  loadDownloadedPacks,
  loadGamePacks,
  onDownloadedPacksChange,
  type GamePack,
  type GamePackProgress,
} from "@/lib/gamePacks";
import {
  formatPlayTime,
  isPlayStatsEnabled,
  loadPlayStats,
  setPlayStatsEnabled,
  subscribePlayStats,
  type PlayStats,
} from "@/lib/playStats";
import { hardResetSite } from "@/lib/hardReset";
import { SITE_MIRRORS } from "@/lib/siteMeta";
import { canInstall, isInstalled, isIos, onInstallAvailabilityChange, promptInstall } from "@/lib/pwaInstall";

const HOVER_QUERY = "(hover: hover) and (pointer: fine)";

function canHoverPointer() {
  if (typeof window === "undefined" || !window.matchMedia) return true;
  return window.matchMedia(HOVER_QUERY).matches;
}

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLockNow: () => void;
  onReportBug: () => void;
  onConfigChange?: (enabled: boolean, password: string) => void;
  tabCloakSettings: TabCloakSettings;
  onTabCloakChange: (settings: TabCloakSettings) => void;
  updateReady?: boolean;
  onUpdateReadyChange?: (ready: boolean) => void;
}

const PANIC_PRESETS = [
  { name: "Wikipedia", url: "https://www.wikipedia.org/" },
  { name: "Google Classroom", url: "https://classroom.google.com/" },
  { name: "Google Docs", url: "https://docs.google.com/" },
  { name: "Canvas", url: "https://canvas.instructure.com/" }
];

type ProxyCheckStatus = "idle" | "checking" | "reachable" | "blocked";

type DesktopTab = "general" | "install" | "shortcuts" | "stats" | "security" | "notifications" | "cloak" | "panic" | "referrals" | "support" | "offline" | "proxies";

const DESKTOP_NAV: { heading: string; items: { id: DesktopTab; label: string; icon: React.ComponentType<{ className?: string }>; keywords: string }[] }[] = [
  { heading: "General", items: [
    { id: "general", label: "General", icon: LayoutGrid, keywords: "general layout startup updates version check for update update now" },
    { id: "install", label: "Install app", icon: Download, keywords: "install app pwa home screen desktop standalone add to home screen" },
    { id: "shortcuts", label: "Keyboard shortcuts", icon: Keyboard, keywords: "keyboard shortcuts hotkeys keys command palette ctrl k meta k search panic escape enter" },
    { id: "notifications", label: "Notifications", icon: Bell, keywords: "notifications new games alerts" },
  ] },
  { heading: "Privacy & safety", items: [
    { id: "security", label: "Site lock", icon: Lock, keywords: "password lock security site" },
    { id: "cloak", label: "Tab cloak", icon: CloakIcon, keywords: "tab cloak title icon disguise" },
    { id: "panic", label: "Panic button", icon: Siren, keywords: "panic key redirect escape" },
  ] },
  { heading: "Games", items: [
    { id: "stats", label: "Your stats", icon: BarChart3, keywords: "play time clicks most played games stats" },
    { id: "offline", label: "Offline games", icon: WifiOff, keywords: "offline download cache packs" },
  ] },
  { heading: "About & links", items: [
    { id: "proxies", label: "Proxies & mirrors", icon: Link2, keywords: "proxies mirrors" },
    { id: "referrals", label: "Referrals", icon: Gift, keywords: "referral referrals reward rewards links partners support exclusive" },
    { id: "support", label: "Support", icon: Mail, keywords: "support contact email help games@mathclass.uk bug report message" },
  ] },
];

// The two-column dialog needs a mouse: a tablet is wide enough for the breakpoint
// but not for a fixed sidebar beside the cards.
const DESKTOP_LAYOUT_QUERY = "(min-width: 768px) and (hover: hover) and (pointer: fine)";

const DESKTOP_LIGHT_CSS = `
@media (min-width: 768px) {
.sm-desk section{border-top:none!important;padding-top:0!important}
}
`;

// Offline packs are paged so the list stays quick to scroll and every game can
// still be reached by continuing to the bottom.
const PACK_PAGE_SIZE = 20;

const KEYBOARD_SHORTCUTS: { label: string; keys: string }[] = [
  { label: "Open the command palette", keys: "⌘ K / Ctrl K" },
  { label: "Jump to the game search", keys: "/" },
  { label: "Close a dialog or the palette", keys: "Esc" },
  { label: "Move through palette results", keys: "↑ / ↓" },
  { label: "Open the highlighted command", keys: "Enter" },
  { label: "Panic — leave the site instantly", keys: "]" },
];

// Light Settings surfaces that match the white and green website look: pale
// green chips and inputs, white cards with a soft green edge, and yellow main
// buttons. Inline style objects are shared by the panes so every section
// stays consistent.
const ICON_TILE: React.CSSProperties = {
  borderRadius: 10,
  background: "#eef8ee",
  boxShadow: "inset 0 0 0 1px rgba(47, 107, 60, 0.16)",
};

const CHIP_STYLE: React.CSSProperties = {
  borderRadius: 10,
  background: "#f2faf2",
  boxShadow: "inset 0 0 0 1px rgba(47, 107, 60, 0.22)",
};

const CARD_STYLE: React.CSSProperties = {
  borderRadius: 16,
  background: "#ffffff",
  boxShadow: "inset 0 0 0 2px rgba(47, 107, 60, 0.14)",
};

const CARD_SOFT_STYLE: React.CSSProperties = {
  borderRadius: 16,
  background: "#f7fcf7",
  boxShadow: "inset 0 0 0 2px rgba(47, 107, 60, 0.1)",
};

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "the set page";
  }
}

export function SettingsModal({
  isOpen,
  onClose,
  onLockNow,
  onReportBug,
  onConfigChange,
  tabCloakSettings,
  onTabCloakChange,
  updateReady = false,
  onUpdateReadyChange
}: SettingsModalProps) {
  const [isDesktop, setIsDesktop] = React.useState(
    () => typeof window !== "undefined" && window.matchMedia(DESKTOP_LAYOUT_QUERY).matches
  );
  React.useEffect(() => {
    const mq = window.matchMedia(DESKTOP_LAYOUT_QUERY);
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const [desktopTab, setDesktopTab] = React.useState<DesktopTab>("general");
  // Touch-only devices have no keyboard, so the shortcut reference would list
  // keys the visitor cannot press.
  const [hasKeyboard, setHasKeyboard] = React.useState(canHoverPointer);
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setHasKeyboard(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const [installAvailable, setInstallAvailable] = React.useState(canInstall);
  const [installed, setInstalled] = React.useState(isInstalled);
  const [installing, setInstalling] = React.useState(false);
  const [installMessage, setInstallMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    const sync = () => {
      setInstallAvailable(canInstall());
      setInstalled(isInstalled());
    };
    sync();
    return onInstallAvailabilityChange(sync);
  }, []);

  const handleInstall = async () => {
    setInstalling(true);
    setInstallMessage(null);
    const outcome = await promptInstall();
    setInstalling(false);
    setInstallAvailable(canInstall());
    setInstalled(isInstalled());
    if (outcome === "accepted") {
      setInstallMessage("Installed. math_games will open in its own window from now on.");
    } else if (outcome === "dismissed") {
      setInstallMessage("Install dismissed. You can try again whenever you like.");
    } else {
      setInstallMessage("This browser has not offered its install prompt. Use the browser menu instead.");
    }
  };
  // Phones get a menu of settings sections instead of one long scroll.
  const [mobileSection, setMobileSection] = React.useState<DesktopTab | null>(null);
  const [settingsSearch, setSettingsSearch] = React.useState("");

  // Installed visitors have no use for the install pane, and devices without a
  // keyboard have no use for the shortcut list.
  const navGroups = React.useMemo(
    () =>
      DESKTOP_NAV.map((group) => ({
        ...group,
        items: group.items.filter(
          (item) => (item.id !== "shortcuts" || hasKeyboard) && (item.id !== "install" || !installed)
        ),
      })).filter((group) => group.items.length > 0),
    [hasKeyboard, installed]
  );

  React.useEffect(() => {
    if (desktopTab === "shortcuts" && !hasKeyboard) setDesktopTab("general");
    if (desktopTab === "install" && installed) setDesktopTab("general");
    if (mobileSection === "shortcuts" && !hasKeyboard) setMobileSection(null);
    if (mobileSection === "install" && installed) setMobileSection(null);
  }, [hasKeyboard, installed, desktopTab, mobileSection]);

  const [checkingUpdate, setCheckingUpdate] = React.useState(false);
  const [updateCheckResult, setUpdateCheckResult] = React.useState<CheckUpdateResult | null>(null);
  const [updatingNow, setUpdatingNow] = React.useState(false);

  const hasUpdate = Boolean(updateReady || updateCheckResult?.hasUpdate);

  const handleCheckForUpdates = async () => {
    if (checkingUpdate) return;
    setCheckingUpdate(true);
    try {
      const result = await checkForUpdate();
      setUpdateCheckResult(result);
      if (result.hasUpdate) {
        onUpdateReadyChange?.(true);
      }
    } catch (err) {
      console.warn("Update check failed:", err);
    } finally {
      setCheckingUpdate(false);
    }
  };

  const handleUpdateNow = async () => {
    if (updatingNow) return;
    setUpdatingNow(true);
    try {
      await applyUpdate();
    } catch {
      window.location.reload();
    }
  };

  const activeTab: DesktopTab | null = isDesktop ? desktopTab : mobileSection;
  const paneStyle = (tab: DesktopTab): React.CSSProperties => ({
    display: activeTab === tab ? "contents" : "none",
  });
  const settingsQuery = settingsSearch.trim().toLowerCase();
  const matchesSettings = (item: { label: string; keywords: string }) =>
    !settingsQuery || item.label.toLowerCase().includes(settingsQuery) || item.keywords.includes(settingsQuery);
  const visibleSettingsCount = navGroups.reduce(
    (count, group) => count + group.items.filter(matchesSettings).length,
    0
  );
  React.useEffect(() => {
    if (!isOpen) return;
    setDesktopTab("general");
    setMobileSection(null);
  }, [isOpen]);

  // Referral cards come from referrals.json; load them the first time the dialog
  // opens instead of on every page load.
  const [referrals, setReferrals] = React.useState<ReferralLink[]>([]);
  const [referralsLoaded, setReferralsLoaded] = React.useState(false);
  React.useEffect(() => {
    if (!isOpen || referralsLoaded) return;
    let cancelled = false;
    void loadReferrals().then((links) => {
      if (cancelled) return;
      setReferrals(links);
      setReferralsLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen, referralsLoaded]);

  // Site Lock states
  const [siteLockEnabled, setSiteLockEnabled] = React.useState(() => {
    return localStorage.getItem("polytrack_site_lock_enabled") === "true";
  });
  const [passwordInput, setPasswordInput] = React.useState(() => {
    return localStorage.getItem("polytrack_site_lock_password") || "";
  });
  const [showPassword, setShowPassword] = React.useState(false);
  const [lockSaved, setLockSaved] = React.useState(false);
  const [lockError, setLockError] = React.useState("");

  // Local play statistics; the pane updates live while counting runs.
  const [playStats, setPlayStats] = React.useState<PlayStats>(loadPlayStats);
  const [statsEnabled, setStatsEnabled] = React.useState(isPlayStatsEnabled);

  // Hard reset asks once before wiping everything this browser kept for the site.
  const [resetConfirming, setResetConfirming] = React.useState(false);
  const [resetting, setResetting] = React.useState(false);
  const resetConfirmTimer = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (resetConfirmTimer.current) window.clearTimeout(resetConfirmTimer.current);
    };
  }, []);

  // Proxy reachability, checked only once the mirrors scroll into view
  const [proxyStatus, setProxyStatus] = React.useState<Record<string, ProxyCheckStatus>>({});
  const proxySectionRef = React.useRef<HTMLDivElement>(null);

  // Per-game offline packs: searchable list, one download at a time.
  const [gamePacks, setGamePacks] = React.useState<GamePack[]>([]);
  const [downloadedPacks, setDownloadedPacks] = React.useState(loadDownloadedPacks);
  const [packQuery, setPackQuery] = React.useState("");
  const [packBusyId, setPackBusyId] = React.useState<string | null>(null);
  const [packProgress, setPackProgress] = React.useState<GamePackProgress | null>(null);
  const [packNotice, setPackNotice] = React.useState("");
  const [packError, setPackError] = React.useState("");

  // New game notifications
  const [notificationsOn, setNotificationsOn] = React.useState(isNotificationsEnabled);
  const [notificationNotice, setNotificationNotice] = React.useState("");
  const [notificationError, setNotificationError] = React.useState("");
  const [permission, setPermission] = React.useState(notificationPermission);

  // Panic redirect states
  const [panicUrl, setPanicUrl] = React.useState(() => {
    return localStorage.getItem("polytrack_panic_url") || "https://www.wikipedia.org/";
  });
  const [customPanicInput, setCustomPanicInput] = React.useState(panicUrl);
  const [panicSaved, setPanicSaved] = React.useState(false);
  const [tabCloakEnabled, setTabCloakEnabled] = React.useState(tabCloakSettings.enabled);
  const [tabTitle, setTabTitle] = React.useState(tabCloakSettings.title);
  const [tabIconUrl, setTabIconUrl] = React.useState(tabCloakSettings.iconUrl);
  const [customTabIcon, setCustomTabIcon] = React.useState(tabCloakSettings.customIcon);
  const [tabCloakSaved, setTabCloakSaved] = React.useState(false);
  const [tabCloakError, setTabCloakError] = React.useState("");

  React.useEffect(() => {
    setTabCloakEnabled(tabCloakSettings.enabled);
    setTabTitle(tabCloakSettings.title);
    setTabIconUrl(tabCloakSettings.iconUrl);
    setCustomTabIcon(tabCloakSettings.customIcon);
  }, [tabCloakSettings]);

  const panelRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!isOpen) return;
    setPlayStats(loadPlayStats());
    setStatsEnabled(isPlayStatsEnabled());
    return subscribePlayStats(setPlayStats);
  }, [isOpen]);

  React.useEffect(() => {
    if (!isOpen) return;
    const section = proxySectionRef.current;
    if (!section) return;

    let cancelled = false;
    let started = false;
    const controller = new AbortController();
    setProxyStatus({});

    const runChecks = () => {
      if (started) return;
      started = true;
      setProxyStatus(
        Object.fromEntries(SITE_MIRRORS.map((mirror) => [mirror.url, "checking" as ProxyCheckStatus]))
      );
      for (const mirror of SITE_MIRRORS) {
        void testFrameLoad(mirror.url, mirror.timeoutMs, controller.signal).then((result) => {
          if (cancelled) return;
          setProxyStatus((current) => ({ ...current, [mirror.url]: result }));
        });
      }
    };

    if (typeof IntersectionObserver === "undefined") {
      runChecks();
      return () => {
        cancelled = true;
        controller.abort();
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          runChecks();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(section);

    return () => {
      cancelled = true;
      controller.abort();
      observer.disconnect();
    };
  }, [isOpen]);

  React.useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setDownloadedPacks(loadDownloadedPacks());
    loadGamePacks()
      .then((packs) => {
        if (active) setGamePacks(packs);
      })
      .catch(() => {
        if (active) setPackError("The list of downloadable games could not be loaded.");
      });
    const stop = onDownloadedPacksChange(() => setDownloadedPacks(loadDownloadedPacks()));
    return () => {
      active = false;
      stop();
    };
  }, [isOpen]);

  useDialogFocus({ active: isOpen, onClose, panelRef });

  // Keep the modal mounted briefly after `isOpen` turns false so the close animation can play.
  const [mounted, setMounted] = React.useState(isOpen);
  const [closing, setClosing] = React.useState(false);
  React.useEffect(() => {
    if (isOpen) {
      setMounted(true);
      setClosing(false);
      return;
    }
    if (!mounted) return;
    setClosing(true);
    const timer = window.setTimeout(() => {
      setMounted(false);
      setClosing(false);
    }, 180);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen && !mounted) return null;

  const handleSaveLock = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (siteLockEnabled && !passwordInput.trim()) {
      setLockError("Enter a password before turning on Site Lock.");
      return;
    }
    setLockError("");
    localStorage.setItem("polytrack_site_lock_enabled", siteLockEnabled ? "true" : "false");
    localStorage.setItem("polytrack_site_lock_password", passwordInput.trim());
    if (onConfigChange) {
      onConfigChange(siteLockEnabled, passwordInput.trim());
    }
    setLockSaved(true);
    setTimeout(() => setLockSaved(false), 2200);
  };

  const handleToggleLock = () => {
    const next = !siteLockEnabled;
    setSiteLockEnabled(next);
    localStorage.setItem("polytrack_site_lock_enabled", next ? "true" : "false");
    if (next && !passwordInput.trim()) {
      setLockError("Set a password below to activate Site Lock.");
    } else {
      setLockError("");
    }
    if (onConfigChange) {
      onConfigChange(next, passwordInput.trim());
    }
    setLockSaved(true);
    setTimeout(() => setLockSaved(false), 2200);
  };

  const handleToggleNotifications = async () => {
    if (notificationsOn) {
      setNotificationsEnabled(false);
      setNotificationsOn(false);
      void stopBackgroundNotifications();
      setNotificationError("");
      setNotificationNotice("New game alerts turned off for this browser.");
      return;
    }

    if (!notificationsSupported()) {
      setNotificationError("This browser does not support notifications.");
      return;
    }

    // Called straight from the click so the browser shows its permission prompt.
    const result = await requestNotificationPermission();
    setPermission(notificationPermission());

    if (result === "granted") {
      setNotificationsEnabled(true);
      setNotificationsOn(true);
      // The background check reaches the visitor with the hub closed too.
      void startBackgroundNotifications();
      setNotificationError("");
      const sent = await showNewGameNotification();
      setNotificationNotice(
        sent ? "Enabled — check for your new game alert." : "Enabled. Alerts are on for this browser."
      );
      return;
    }

    setNotificationsOn(false);
    setNotificationNotice("");
    setNotificationError(
      result === "denied"
        ? "Notifications are blocked for this site. Allow them in your browser's site settings, then try again."
        : "The permission prompt was dismissed. Turn this on again to retry."
    );
  };

  const mostPlayed = [...playStats.games]
    .sort((a, b) => b.playMs - a.playMs || b.clicks - a.clicks || b.lastPlayedAt - a.lastPlayedAt)
    .slice(0, 5);
  const maxPlayedWeight = mostPlayed.reduce(
    (max, game) => Math.max(max, game.playMs > 0 ? game.playMs : game.clicks),
    0
  );

  const [sharingStats, setSharingStats] = React.useState(false);
  const [statsShareNote, setStatsShareNote] = React.useState("");

  const handleShareStats = React.useCallback(async () => {
    if (sharingStats) return;
    setSharingStats(true);
    setStatsShareNote("");
    const lines = [
      "My math_games stats",
      `${formatPlayTime(playStats.totalPlayMs)} on site`,
      `${playStats.totalClicks.toLocaleString("en-US")} game clicks`,
      `${playStats.games.length.toLocaleString("en-US")} games played`,
      mostPlayed[0] ? `Top game: ${mostPlayed[0].name}` : "",
    ].filter(Boolean);
    const text = lines.join("\n");
    const url = window.location.origin;
    const copy = async () => {
      const payload = `${text}\n${url}`;
      try {
        await navigator.clipboard.writeText(payload);
        return true;
      } catch {}
      // Older browsers and pages without clipboard permission still get a copy
      // through a hidden textarea, as long as this runs from the click.
      try {
        const area = document.createElement("textarea");
        area.value = payload;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        const copied = document.execCommand("copy");
        document.body.removeChild(area);
        return copied;
      } catch {
        return false;
      }
    };
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: "My math_games stats", text, url });
        setStatsShareNote("Stats shared.");
      } else {
        setStatsShareNote((await copy()) ? "Stats copied to your clipboard." : "Couldn't copy your stats.");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        setStatsShareNote("Share cancelled.");
      } else {
        setStatsShareNote((await copy()) ? "Stats copied to your clipboard." : "Couldn't share your stats.");
      }
    } finally {
      setSharingStats(false);
    }
  }, [mostPlayed, playStats, sharingStats]);

  const downloadedPackIds = React.useMemo(
    () => new Set(downloadedPacks.map((pack) => pack.gameId)),
    [downloadedPacks]
  );
  const matchingGamePacks = React.useMemo(() => {
    const query = packQuery.trim().toLowerCase();
    return query ? gamePacks.filter((pack) => pack.name.toLowerCase().includes(query)) : gamePacks;
  }, [gamePacks, packQuery]);
  const [packVisibleCount, setPackVisibleCount] = React.useState(PACK_PAGE_SIZE);
  React.useEffect(() => {
    setPackVisibleCount(PACK_PAGE_SIZE);
  }, [packQuery, gamePacks]);
  const filteredGamePacks = matchingGamePacks.slice(0, packVisibleCount);
  const showMoreGamePacks = filteredGamePacks.length < matchingGamePacks.length;
  const loadMoreGamePacks = () =>
    setPackVisibleCount((count) => Math.min(matchingGamePacks.length, count + PACK_PAGE_SIZE));
  const handlePackListScroll = (event: React.UIEvent<HTMLDivElement>) => {
    if (!showMoreGamePacks) return;
    const list = event.currentTarget;
    if (list.scrollHeight - list.scrollTop - list.clientHeight > 48) return;
    loadMoreGamePacks();
  };

  const notificationStatusLabel = !notificationsSupported()
    ? "Unsupported"
    : permission === "denied"
      ? "Blocked"
      : notificationsOn
        ? "On"
        : "Off";

  const handleDownloadPack = async (pack: GamePack) => {
    if (packBusyId) return;
    setPackBusyId(pack.gameId);
    setPackError("");
    setPackNotice("");
    setPackProgress({ done: 0, total: pack.files.length, bytes: 0, failed: 0, name: pack.name });
    try {
      const result = await downloadGamePack(pack, setPackProgress);
      setDownloadedPacks(loadDownloadedPacks());
      setPackNotice(
        result.failed > 0
          ? `${pack.name} saved (${formatPackSize(result.bytes)}); ${result.failed} file${result.failed === 1 ? "" : "s"} could not be downloaded.`
          : `${pack.name} is ready offline (${formatPackSize(result.bytes)}).`
      );
    } catch (error) {
      setPackError(error instanceof Error ? error.message : `Could not download ${pack.name}.`);
    } finally {
      setPackBusyId(null);
      setPackProgress(null);
    }
  };

  const handleDeletePack = async (pack: GamePack) => {
    setPackBusyId(pack.gameId);
    setPackError("");
    try {
      await deleteGamePack(pack.gameId);
      setDownloadedPacks(loadDownloadedPacks());
      setPackNotice(`${pack.name} was removed from offline storage.`);
    } catch {
      setPackError(`Could not remove ${pack.name}.`);
    } finally {
      setPackBusyId(null);
    }
  };

  const handleDeleteAllPacks = async () => {
    if (!window.confirm("Remove every downloaded game pack from this browser?")) return;
    setPackBusyId("all");
    setPackError("");
    try {
      await deleteAllGamePacks();
      setDownloadedPacks([]);
      setPackNotice("All downloaded game packs were removed.");
    } catch {
      setPackError("The game packs could not be removed.");
    } finally {
      setPackBusyId(null);
    }
  };

  const handleSaveTabCloak = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanTitle = tabTitle.trim();
    const cleanIconUrl = tabIconUrl.trim();
    if (tabCloakEnabled && !cleanTitle) {
      setTabCloakError("Enter a tab name before enabling custom tab cloaking.");
      return;
    }
    if (tabCloakEnabled && customTabIcon && !cleanIconUrl) {
      setTabCloakError("Enter an icon URL or select Default icon.");
      return;
    }
    if (cleanIconUrl) {
      try {
        const parsed = new URL(cleanIconUrl, window.location.href);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          throw new Error("unsupported protocol");
        }
      } catch {
        setTabCloakError("Enter a valid http or https icon URL.");
        return;
      }
    }
    setTabCloakError("");
    const settings = { enabled: tabCloakEnabled, title: cleanTitle, iconUrl: cleanIconUrl, customIcon: customTabIcon };
    onTabCloakChange(settings);
    setTabCloakSaved(true);
    window.setTimeout(() => setTabCloakSaved(false), 2200);
  };

  const handleSavePanicUrl = (url: string) => {
    let finalUrl = url.trim();
    if (!finalUrl.startsWith("http://") && !finalUrl.startsWith("https://")) {
      finalUrl = "https://" + finalUrl;
    }
    setPanicUrl(finalUrl);
    setCustomPanicInput(finalUrl);
    localStorage.setItem("polytrack_panic_url", finalUrl);
    setPanicSaved(true);
    setTimeout(() => setPanicSaved(false), 2200);
  };

  const handleHardReset = () => {
    if (resetting) return;
    if (!resetConfirming) {
      setResetConfirming(true);
      if (resetConfirmTimer.current) window.clearTimeout(resetConfirmTimer.current);
      resetConfirmTimer.current = window.setTimeout(() => setResetConfirming(false), 6000);
      return;
    }
    if (resetConfirmTimer.current) window.clearTimeout(resetConfirmTimer.current);
    setResetConfirming(false);
    setResetting(true);
    void hardResetSite();
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-start justify-center overflow-y-auto overscroll-contain bg-[#0b2314]/55 p-2 pt-[4.5rem] backdrop-blur-[2px] sm:items-center sm:p-4 ${closing ? "settings-backdrop-exit pointer-events-none" : "settings-backdrop-enter"}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        tabIndex={-1}
        className={`settings-shell ${isDesktop ? "sm-desk relative flex h-[85vh] w-full max-w-5xl flex-row overflow-hidden p-0 text-[#12351f] focus:outline-none" : "relative flex max-h-[calc(100dvh-5.25rem)] w-full max-w-lg flex-col gap-5 overflow-y-auto p-5 pt-6 text-[#12351f] focus:outline-none sm:my-auto sm:max-w-2xl sm:p-6 md:max-h-[88vh]"} ${closing ? "settings-panel-exit" : "settings-panel-enter"}`}
        style={{
          background: "#ffffff",
          borderRadius: 22,
          border: "2px solid #2f6b3c",
          boxShadow: "0 6px 0 0 rgba(20, 74, 38, 0.28), 0 28px 50px -18px rgba(8, 44, 22, 0.62)",
        }}
      >
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-[#2f6b3c]/25 sm:hidden"
        />

        <style>{DESKTOP_LIGHT_CSS}</style>
        {isDesktop && (
          <aside className="flex w-72 shrink-0 flex-col gap-1 overflow-y-auto border-r-2 p-4" style={{ borderColor: "rgba(47, 107, 60, 0.16)", background: "#f3faf3" }} aria-label="Settings sections">
            <label className="mb-4 flex items-center gap-2 rounded-xl border-2 border-[#2f6b3c]/20 bg-[#eef8ee] px-3 py-2 transition-[border-color,background-color,box-shadow] focus-within:border-[#2f8b53] focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(47,139,83,0.16)]">
              <Search aria-hidden="true" className="h-4 w-4 text-[#3f7650]" />
              <input
                value={settingsSearch}
                onChange={(e) => setSettingsSearch(e.target.value)}
                placeholder="Search settings"
                aria-label="Search settings"
                className="w-full bg-transparent text-sm text-[#12351f] placeholder:text-[#6c8f78] focus:outline-none"
                style={{ border: "none", padding: 0, background: "transparent" }}
              />
            </label>
            {navGroups.map((group) => {
              const q = settingsSearch.trim().toLowerCase();
              const items = group.items.filter((item) => !q || item.label.toLowerCase().includes(q) || item.keywords.includes(q));
              if (!items.length) return null;
              return (
                <div key={group.heading} className="mb-4 flex flex-col gap-0.5">
                  <div className="px-3 pb-1.5 text-[11px] font-medium text-[#5a7d66]">{group.heading}</div>
                  {items.map((item) => {
                    const active = desktopTab === item.id;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setDesktopTab(item.id)}
                        aria-current={active ? "page" : undefined}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                          active
                            ? "bg-[#ffd43b] font-bold text-[#1a1404] shadow-[0_2px_0_0_rgba(20,74,38,0.32)] hover:bg-[#ffe066]"
                            : "text-[#3f6b4d] hover:bg-[#e2f4e4] hover:text-[#12351f]"
                        }`}
                      >
                        <Icon className={`h-4 w-4 shrink-0 ${active ? "text-[#1a1404]" : "text-[#4f7b5f]"}`} aria-hidden="true" />
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </aside>
        )}
        <div className={isDesktop ? "relative flex min-w-0 flex-1 flex-col gap-5 overflow-y-auto px-10 py-8" : "contents"}>
        {isDesktop && (
          <>
            <button type="button" onClick={onClose} aria-label="Close settings" className="settings-close absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#4a7357] hover:bg-[#e2f4e4] hover:text-[#12351f]">
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
            <h2 id="settings-title" className="sr-only">
              Settings
            </h2>
          </>
        )}
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2f6b3c]/15 pb-3" style={isDesktop ? { display: "none" } : undefined}>
          {mobileSection ? (
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileSection(null)}
                aria-label="Back to settings sections"
                style={CHIP_STYLE}
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#4a7357] transition-colors hover:bg-[#dff2e1] hover:text-[#12351f]"
              >
                <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              </button>
              <h2 id="settings-title" className="truncate text-base font-medium  text-[#12351f]">
                {navGroups.flatMap((g) => g.items).find((i) => i.id === mobileSection)?.label ?? "Settings"}
              </h2>
            </div>
          ) : (
                          <div className="flex items-center gap-2">
              <h2 id="settings-title" className="text-base font-medium text-[#12351f]">
                Settings
              </h2>
            </div>
          )}
          <button
            type="button"
            onClick={onClose}
            className="settings-close cursor-pointer rounded-lg p-1 text-[#4a7357] hover:bg-[#dff2e1] hover:text-[#12351f]"
            aria-label="Close settings"
          >
            <X aria-hidden="true" className="w-4 h-4" />
          </button>
        </div>

        {/* Phone settings menu: search plus grouped sections. */}
        {!isDesktop && !mobileSection && (
          <nav aria-label="Settings sections" className="flex flex-col gap-3">
            <label className="flex items-center gap-2 rounded-xl border-2 border-[#2f6b3c]/20 bg-[#eef8ee] px-3 py-2 transition-[border-color,background-color,box-shadow] focus-within:border-[#2f8b53] focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(47,139,83,0.16)]">
              <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-[#3f7650]" />
              <input
                value={settingsSearch}
                onChange={(e) => setSettingsSearch(e.target.value)}
                placeholder="Search settings"
                aria-label="Search settings"
                className="w-full bg-transparent text-sm text-[#12351f] placeholder:text-[#6c8f78] focus:outline-none"
                style={{ border: "none", padding: 0, background: "transparent" }}
              />
              {settingsSearch && (
                <button
                  type="button"
                  onClick={() => setSettingsSearch("")}
                  aria-label="Clear settings search"
                  className="shrink-0 rounded-full p-1 text-[#5a7d66] transition-colors hover:bg-[#dff2e1] hover:text-[#12351f]"
                >
                  <X aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              )}
            </label>

            {navGroups.map((group) => {
              const items = group.items.filter(matchesSettings);
              if (!items.length) return null;
              return (
                <section key={group.heading} aria-label={`${group.heading} settings`}>
                  <h3 className="mb-1.5 px-1 text-[11px] font-medium text-[#5a7d66]">
                    {group.heading}
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setMobileSection(item.id);
                            setSettingsSearch("");
                          }}
                          style={{ ...CHIP_STYLE, borderRadius: 12 }}
                          className="flex min-h-14 cursor-pointer items-center gap-2 px-3 py-2.5 text-left text-xs font-medium text-[#1c4a2c] transition-colors hover:bg-[#dff2e1] hover:text-[#12351f]"
                        >
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white shadow-[inset_0_0_0_1px_rgba(47,107,60,0.14)]">
                            <Icon className="h-3.5 w-3.5 text-[#4a7357]" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">{item.label}</span>
                          <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#7a9b86]" />
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })}

            {visibleSettingsCount === 0 && (
              <p className="rounded-xl border border-dashed border-[#2f6b3c]/25 bg-[#f7fcf7] px-3 py-3 text-xs text-[#5a7d66]">
                No settings match “{settingsSearch.trim()}”.
              </p>
            )}
          </nav>
        )}

        <div style={paneStyle("general")}>
        <section className="flex flex-col gap-3 border-t border-[#2f6b3c]/15 pt-3" aria-labelledby="layout-controls-title">
          {/* Check for updates card */}
          <div style={CARD_STYLE} className="flex flex-col gap-2.5 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div style={ICON_TILE} className="mt-0.5 shrink-0 p-1.5 text-[#1f7a44]">
                  <RefreshCw aria-hidden="true" className={`h-4 w-4 ${checkingUpdate ? "animate-spin" : ""}`} />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-[#12351f]">Updates</span>
                    <span style={CHIP_STYLE} className="px-2 py-0.5 font-mono text-[11px] text-[#4a7357]">
                      v{SITE_VERSION}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#4a7357]">
                    See whether a newer build exists.
                  </p>
                </div>
              </div>
            </div>

            {hasUpdate ? (
              <div className="flex items-start gap-2.5 rounded-lg border border-[#2f6b3c]/15 bg-[#f2faf2] p-3 text-xs">
                <Download aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#4a7357]" />
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-[#12351f]">
                    Update available {updateCheckResult?.latestVersion ? `(v${updateCheckResult.latestVersion})` : ""}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#4a7357]">
                    Reloads the page. Saves and progress stay.
                  </div>
                </div>
              </div>
            ) : updateCheckResult ? (
              <div className="flex items-center gap-2 rounded-lg border border-[#2f6b3c]/15 bg-[#f7fcf7] px-3 py-2 text-xs text-[#4a7357]">
                <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0 text-[#1f7a44]" />
                <span>Latest version, v{SITE_VERSION}.</span>
              </div>
            ) : null}

            {updateCheckResult?.error && (
              <p className="text-[11px] text-red-600">{updateCheckResult.error}</p>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={handleCheckForUpdates}
                disabled={checkingUpdate || updatingNow}
                style={CHIP_STYLE}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-[#1c4a2c] transition-colors hover:bg-[#dff2e1] hover:text-[#12351f] disabled:opacity-60"
              >
                <RefreshCw aria-hidden="true" className={`h-3.5 w-3.5 ${checkingUpdate ? "animate-spin text-[#2a5a3a]" : "text-[#4a7357]"}`} />
                <span>{checkingUpdate ? "Checking…" : updateCheckResult ? "Check again" : "Check for updates"}</span>
              </button>

              {hasUpdate && (
                <button
                  type="button"
                  onClick={handleUpdateNow}
                  disabled={updatingNow}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#1f5a33] bg-[#ffd43b] px-3.5 py-2 text-xs font-bold text-[#1a1404] shadow-[0_2px_0_0_rgba(20,74,38,0.35)] transition hover:bg-[#ffe066] active:translate-y-[2px] active:shadow-none disabled:cursor-wait"
                >
                  <Download aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>{updatingNow ? "Updating…" : "Update now"}</span>
                </button>
              )}
            </div>
          </div>

          <div style={CARD_SOFT_STYLE} className="flex flex-col gap-2.5 p-4">
            <div className="flex items-start gap-2">
              <RotateCcw aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#5a7d66]" />
              <div className="min-w-0">
                <div className="text-sm font-medium text-[#1c4a2c]">Hard reset</div>
                <div className="text-xs text-[#5a7d66]">
                  Clears this site’s cache, local storage, cookies and offline copy, then reloads. Saved settings,
                  favourites and progress on this device are erased.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleHardReset}
              disabled={resetting}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 self-start rounded-xl border-2 px-3 py-2 text-xs font-bold transition-colors disabled:cursor-wait ${
                resetConfirming
                  ? "border-red-400 bg-red-50 text-red-700"
                  : "border-red-200 bg-white text-red-600 hover:bg-red-50"
              }`}
            >
              <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
              <span>{resetting ? "Resetting…" : resetConfirming ? "Click again to erase everything" : "Hard reset and reload"}</span>
            </button>
            <p role="status" className="text-[11px] leading-relaxed text-[#5a7d66]">
              {resetConfirming
                ? "This cannot be undone. Click again within a few seconds."
                : "Use this when an update seems stuck on an old version."}
            </p>
          </div>
        </section>
        </div>

        {/* Install as an app: the button uses the browser's own PWA prompt. */}
        <div style={paneStyle("install")}>
        <section aria-labelledby="install-app-title" className="flex flex-col gap-3 border-t border-[#2f6b3c]/15 pt-3">
          <div>
            <h3 id="install-app-title" className="hidden text-base font-medium text-[#12351f] md:block">Install math_games</h3>
            <p className="mt-0.5 text-xs text-[#4a7357]">
              Add it to your device for its own window, a home-screen or desktop icon, and a faster start.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 rounded-xl border border-[#2f6b3c]/15 bg-[#f7fcf7] p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-medium text-[#1c4a2c]">
                  {installed ? "Installed" : installAvailable ? "Ready to install" : "Install from your browser"}
                </div>
                <div className="mt-0.5 text-xs text-[#5a7d66]">
                  {installed
                    ? "math_games is running as an installed app on this device."
                    : installAvailable
                      ? "The browser will ask you to confirm before anything is added."
                      : "This browser is not currently offering an automatic install prompt."
                  }
                </div>
              </div>
              <Download aria-hidden="true" className={`mt-0.5 h-4 w-4 shrink-0 ${installed ? "text-[#1f7a44]" : "text-[#5a7d66]"}`} />
            </div>

            {!installed && (
              <button
                type="button"
                onClick={() => void handleInstall()}
                disabled={installing || !installAvailable}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 px-3 py-2 text-xs font-bold transition disabled:cursor-default ${
                  installAvailable
                    ? "border-[#1f5a33] bg-[#ffd43b] text-[#1a1404] shadow-[0_2px_0_0_rgba(20,74,38,0.35)] hover:bg-[#ffe066] active:translate-y-[2px] active:shadow-none"
                    : "border-[#2f6b3c]/15 bg-[#eef8ee] text-[#5a7d66]"
                }`}
              >
                <Download aria-hidden="true" className="h-3.5 w-3.5" />
                <span>
                  {installing ? "Opening install prompt…" : installAvailable ? "Install app" : "Install prompt unavailable"}
                </span>
              </button>
            )}

            {installed && (
              <p className="text-[11px] leading-relaxed text-[#1f7a44]">
                You are already using the installed app. Nothing else to do.
              </p>
            )}
            {installMessage && (
              <p role="status" className="text-[11px] leading-relaxed text-[#4a7357]">{installMessage}</p>
            )}
          </div>

          <div className="rounded-xl border border-[#2f6b3c]/15 bg-[#f7fcf7] p-4 text-[11px] leading-relaxed text-[#4a7357]">
            <div className="mb-1 text-xs font-medium text-[#2a5a3a]">If no prompt appears</div>
            <ul className="list-disc space-y-1 pl-4">
              {isIos() ? (
                <li>On iPhone or iPad, open the Share menu in Safari and choose “Add to Home Screen”.</li>
              ) : (
                <li>Open your browser menu and choose “Install app” or “Add to Home screen”. Chrome and Edge also show an install icon in the address bar.</li>
              )}
              <li>Installing needs HTTPS and a supported browser; private windows usually cannot install.</li>
            </ul>
          </div>
        </section>
        </div>

        {/* Keyboard shortcuts, including the command palette. */}
        <div style={paneStyle("shortcuts")}>
        <section aria-labelledby="shortcuts-title" className="flex flex-col gap-3 border-t border-[#2f6b3c]/15 pt-3">
          <div>
            <h3 id="shortcuts-title" className="hidden text-base font-medium text-[#12351f] md:block">Keyboard shortcuts</h3>
            <p className="mt-0.5 text-xs text-[#4a7357]">These work anywhere in the hub. The search and panic keys pause while you are typing in a field.</p>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#2f6b3c]/15 bg-[#f7fcf7]">
            {KEYBOARD_SHORTCUTS.map((shortcut, index) => (
              <div
                key={shortcut.label}
                className={`flex items-center justify-between gap-3 px-3 py-2.5 ${index > 0 ? "border-t border-[#2f6b3c]/15" : ""}`}
              >
                <span className="text-xs text-[#2a5a3a]">{shortcut.label}</span>
                <kbd className="shrink-0 rounded-md border border-[#2f6b3c]/25 bg-[#eef8ee] px-2 py-1 font-mono text-[11px] leading-none text-[#1c4a2c]">
                  {shortcut.keys}
                </kbd>
              </div>
            ))}
          </div>

          <p className="text-[11px] leading-relaxed text-[#5a7d66]">
            The command palette searches games and runs hub actions, including random play, settings, the change log and copying
            this page’s link. On macOS, ⌘ K opens it; elsewhere use Ctrl K.
          </p>
        </section>
        </div>

        {/* Local play statistics */}
        <div style={paneStyle("stats")}>
        <section className="flex flex-col gap-3 border-t border-[#2f6b3c]/15 pt-3" aria-labelledby="stats-title">
          <div className="flex items-start gap-2">
            <div
              style={ICON_TILE}
              className="p-1.5 text-[#2a5a3a]"
            >
              <BarChart3 aria-hidden="true" className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-base font-medium text-[#12351f]">
                <span id="stats-title">Your statistics</span>
                <span className="font-mono text-[11px] text-[#5a7d66]">this device</span>
              </div>
              <div className="text-xs text-[#4a7357]">Play time, clicks and your most played games</div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#2f6b3c]/15 bg-[#f7fcf7] p-4">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-[#1c4a2c]">
                Count my stats
                <span className={`font-mono text-[11px] ${statsEnabled ? "text-[#1f7a44]" : "text-[#5a7d66]"}`}>
                  {statsEnabled ? "on" : "paused"}
                </span>
              </div>
              <div className="text-xs text-[#5a7d66]">
                Counts only while this tab is on screen; a background tab adds nothing
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = !statsEnabled;
                setPlayStatsEnabled(next);
                setStatsEnabled(next);
              }}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors duration-150 ease-out ${statsEnabled ? "bg-[#2f8b53]" : "bg-[#c3d8c9]"}`}
              role="switch"
              aria-checked={statsEnabled}
              aria-label="Count statistics"
            >
              <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-150 ease-out ${statsEnabled ? "translate-x-5" : "translate-x-0"}`} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { label: "Time on site", value: formatPlayTime(playStats.totalPlayMs), icon: Timer, tone: "text-[#5a7d66]" },
              { label: "Game clicks", value: playStats.totalClicks.toLocaleString("en-US"), icon: MousePointerClick, tone: "text-[#5a7d66]" },
              { label: "Games played", value: playStats.games.length.toLocaleString("en-US"), icon: Gamepad2, tone: "text-[#5a7d66]" },
              { label: "Sessions", value: playStats.totalSessions.toLocaleString("en-US"), icon: Trophy, tone: "text-[#5a7d66]" },
            ].map((tile) => {
              const Icon = tile.icon;
              return (
                <div key={tile.label} style={CARD_SOFT_STYLE} className="p-2.5">
                  <div className="flex items-center gap-1 text-[11px] font-medium text-[#5a7d66]">
                    <Icon aria-hidden="true" className={`h-3 w-3 ${tile.tone}`} />
                    {tile.label}
                  </div>
                  <div className="mt-1 font-mono text-lg font-medium  text-[#12351f]">
                    {tile.value}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleShareStats()}
              disabled={sharingStats}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#2f6b3c]/15 bg-[#f2faf2] px-3 py-1.5 text-xs font-medium text-[#2a5a3a] transition-colors hover:bg-[#e2f4e4] hover:text-[#12351f] disabled:cursor-wait disabled:opacity-60"
            >
              <Share2 aria-hidden="true" className="h-3.5 w-3.5" />
              <span>{sharingStats ? "Preparing…" : "Share my stats"}</span>
            </button>
            {statsShareNote && (
              <span role="status" aria-live="polite" className="text-[11px] text-[#4a7357]">
                {statsShareNote}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-2 rounded-xl bg-[#f7fcf7] p-3 ring-1 ring-inset ring-[#2f6b3c]/15">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#1c4a2c]">
                <Trophy aria-hidden="true" className="h-3.5 w-3.5 text-[#5a7d66]" />
                Most played
              </div>
              {playStats.lastPlayedAt ? (
                <span className="text-[11px] text-[#5a7d66]">
                  Last played {new Date(playStats.lastPlayedAt).toLocaleDateString()}
                </span>
              ) : null}
            </div>

            {mostPlayed.length > 0 ? (
              <ul className="flex flex-col gap-2">
                {mostPlayed.map((game, index) => {
                  const weight = game.playMs > 0 ? game.playMs : game.clicks;
                  const percent = maxPlayedWeight > 0 ? Math.max(8, Math.round((weight / maxPlayedWeight) * 100)) : 0;
                  return (
                    <li key={game.id} className="min-w-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-xs text-[#1c4a2c]">
                          <span className="mr-1 font-mono text-[11px] text-[#5a7d66]">{index + 1}.</span>
                          {game.name}
                        </span>
                        <span className="shrink-0 text-[11px] text-[#5a7d66]">
                          {game.playMs > 0 ? `${formatPlayTime(game.playMs)} · ` : ""}
                          {game.clicks} click{game.clicks === 1 ? "" : "s"}
                        </span>
                      </div>
                      <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-[#eef8ee]">
                        <div className="h-full rounded-full bg-[#3fb683]" style={{ width: `${percent}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-[11px] text-[#5a7d66]">Play a game and your top games will show up here.</p>
            )}

            <p className="text-[11px] leading-relaxed text-[#5a7d66]">
              Time counts every second while this tab is on screen, and stops when the switch is off.
              Statistics stay on this device.
            </p>
          </div>
        </section>
        </div>

        {/* Mobile-only shortcuts live on the settings menu, not inside a pane. */}
        {!isDesktop && !mobileSection && (
        <section className="flex flex-col gap-2 border-t border-[#2f6b3c]/15 pt-3 sm:hidden" aria-labelledby="classroom-tools-title">
          <h3 id="classroom-tools-title" className="text-base font-medium text-[#12351f]">
            Classroom tools
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onReportBug();
              }}
              style={CHIP_STYLE}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#2a5a3a] transition-colors hover:bg-[#dff2e1] hover:text-[#12351f]"
            >
              <Bug aria-hidden="true" className="h-3.5 w-3.5 text-[#b8860b]" />
              <span>Report Bug</span>
            </button>
            <a
              href="mailto:games@mathclass.uk?subject=math_games%20support"
              style={CHIP_STYLE}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#2a5a3a] transition-colors hover:bg-[#dff2e1] hover:text-[#12351f]"
            >
              <Mail aria-hidden="true" className="h-3.5 w-3.5 text-[#b8860b]" />
              <span>Email support</span>
            </a>
          </div>
        </section>
        )}

        {/* Security: Site Lock */}
        <div style={paneStyle("security")}>
        <section
          aria-labelledby="site-lock-title"
          className="flex flex-col gap-3 border-t border-[#2f6b3c]/15 pt-3"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div
                style={ICON_TILE}
                className="p-1.5 text-[#2a5a3a]"
              >
                <Lock
                  aria-hidden="true"
                  className={`w-4 h-4 ${siteLockEnabled ? "text-[#1f7a44]" : "text-[#4a7357]"}`}
                />
              </div>
              <div>
                <div className="flex items-center gap-2 text-base font-medium text-[#12351f]">
                  <span id="site-lock-title">Site lock (classroom mode)</span>
                  <span className={`font-mono text-[11px] ${siteLockEnabled ? "text-[#1f7a44]" : "text-[#5a7d66]"}`}>
                    {siteLockEnabled ? "on" : "off"}
                  </span>
                </div>
                <div className="text-xs text-[#4a7357]">
                  Require a password on refresh to access the site
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleToggleLock}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors duration-150 ease-out ease-out ${
                siteLockEnabled ? "bg-[#2f8b53]" : "bg-[#c3d8c9]"
              }`}
              role="switch"
              aria-checked={siteLockEnabled}
              aria-label="Site Lock"
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition-transform duration-150 ease-out ease-out ${
                  siteLockEnabled ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <div style={CARD_STYLE} className="flex flex-col gap-3 p-3">
            <form onSubmit={handleSaveLock} className="flex flex-col gap-2">
              <label
                htmlFor="site-lock-password"
                className="text-[11px] font-medium text-[#4a7357]"
              >
                Classroom password
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Key
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5a7d66]"
                  />
                  <input
                    id="site-lock-password"
                    name="classroomPassword"
                    type={showPassword ? "text" : "password"}
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      if (lockError) setLockError("");
                    }}
                    placeholder="Set classroom password…"
                    autoComplete="new-password"
                    spellCheck={false}
                    aria-invalid={lockError ? true : undefined}
                    aria-describedby="site-lock-hint"
                    className="w-full rounded-xl border-2 border-[#2f6b3c]/20 bg-[#eef8ee] py-1.5 pl-9 pr-9 font-mono text-xs font-semibold text-[#12351f] transition-colors placeholder:text-[#6c8f78] focus:border-[#2f8b53] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded p-0.5 text-[#5a7d66] transition-colors hover:text-[#12351f]"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff aria-hidden="true" className="w-3.5 h-3.5" />
                    ) : (
                      <Eye aria-hidden="true" className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 border-[#1f5a33] bg-[#ffd43b] px-3 py-1.5 text-xs font-bold text-[#1a1404] shadow-[0_2px_0_0_rgba(20,74,38,0.35)] transition hover:bg-[#ffe066] active:translate-y-[2px] active:shadow-none"
                  >
                    {lockSaved ? (
                      <Check aria-hidden="true" className="w-3.5 h-3.5 text-[#1f7a44]" />
                    ) : (
                      <ShieldCheck aria-hidden="true" className="w-3.5 h-3.5 text-[#1a1404]" />
                    )}
                    <span>{lockSaved ? "Saved" : "Save Password"}</span>
                  </button>

                  {siteLockEnabled && passwordInput.trim() && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onLockNow();
                      }}
                      style={CHIP_STYLE}
                      className="inline-flex cursor-pointer items-center justify-center gap-1 whitespace-nowrap px-3 py-1.5 text-xs font-medium text-[#4a7357] transition-colors hover:bg-[#dff2e1] hover:text-[#12351f]"
                      title="Lock the site now to test the password screen"
                    >
                      <Lock aria-hidden="true" className="w-3 h-3" />
                      <span>Lock Now</span>
                    </button>
                  )}
                </div>
              </div>

              {lockError && (
                <p role="alert" className="text-xs font-medium text-red-600">
                  {lockError}
                </p>
              )}

              <p id="site-lock-hint" className="text-[11px] leading-normal text-[#5a7d66]">
                When enabled, opening or refreshing the site shows a class password screen first.
              </p>
            </form>
          </div>
        </section>
        </div>

        {/* Notifications: new games */}
        <div style={paneStyle("notifications")}>
        <section className="flex flex-col gap-3 border-t border-[#2f6b3c]/15 pt-3" aria-labelledby="notifications-title">
          <div className="flex items-center gap-2">
            <div
              style={ICON_TILE}
              className="p-1.5 text-[#2a5a3a]"
            >
              <Bell
                aria-hidden="true"
                className={`w-4 h-4 ${notificationsOn ? "text-[#1f7a44]" : "text-[#4a7357]"}`}
              />
            </div>
            <div>
              <div className="flex items-center gap-2 text-base font-medium text-[#12351f]">
                <span id="notifications-title">Notification settings</span>
              </div>
              <div className="text-xs text-[#4a7357]">
                Alerts for new games.
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-lg border border-[#2f6b3c]/15 bg-[#f7fcf7] px-3 py-2 text-xs text-[#4a7357]">
            <ShieldAlert aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5a7d66]" />
            Install the app first. Notifications need it.
          </div>

          {/* Option: New game notifications */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#2f6b3c]/15 bg-[#f7fcf7] p-3">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-[#1c4a2c]">
                <span>New game notifications</span>
                <span
                  className={`font-mono text-[11px] ${
                    notificationsOn
                      ? "text-[#1f7a44]"
                      : permission === "denied"
                        ? "text-red-600"
                        : "text-[#5a7d66]"
                  }`}
                >
                  {notificationStatusLabel}
                </span>
              </div>
              <div className="text-xs text-[#4a7357]">
                Get an alert when a new game drops
              </div>
            </div>

            <button
              type="button"
              onClick={handleToggleNotifications}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors duration-150 ease-out ease-out ${
                notificationsOn ? "bg-[#2f8b53]" : "bg-[#c3d8c9]"
              }`}
              role="switch"
              aria-checked={notificationsOn}
              aria-label="New game notifications"
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition-transform duration-150 ease-out ease-out ${
                  notificationsOn ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {notificationError && (
            <p role="alert" className="text-xs font-medium text-red-600">
              {notificationError}
            </p>
          )}

          {!notificationError && notificationNotice && (
            <p role="status" className="text-xs font-medium text-[#1f7a44]">
              {notificationNotice}
            </p>
          )}

          <p className="text-[11px] leading-normal text-[#5a7d66]">
            {permission === "denied"
              ? "Your browser is blocking notifications for this site. Re-allow them in the site settings next to the address bar."
              : "Alerts are sent once per new version of the site. Install the hub to keep getting them while it is closed; settings stay on this device."}
          </p>
        </section>
        </div>

        {/* Offline: per-game packs */}
        <div style={paneStyle("offline")}>
        <section className="flex flex-col gap-3 border-t border-[#2f6b3c]/15 pt-3" aria-labelledby="offline-title">
          <div className="flex items-start gap-2">
            <div
              style={ICON_TILE}
              className="p-1.5"
            >
              <Download
                aria-hidden="true"
                className={`w-4 h-4 ${downloadedPacks.length ? "text-[#1f7a44]" : "text-[#4a7357]"}`}
              />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-base font-medium text-[#12351f]">
                <span id="offline-title">Offline games</span>
                {downloadedPacks.length > 0 ? (
                  <span className="font-mono text-[11px] text-[#1f7a44]">
                    {downloadedPacks.length} saved
                  </span>
                ) : null}
              </div>
              <div className="text-xs text-[#4a7357]">
                Download only the games you want and play them without a connection
              </div>
            </div>
          </div>

          {typeof caches === "undefined" ? (
            <p role="alert" className="text-xs font-medium text-red-600">
              This browser cannot store offline game packs. Try Chrome, Edge, Firefox or Safari over HTTPS.
            </p>
          ) : (
            <div className="flex flex-col gap-2 rounded-xl bg-[#f7fcf7] p-3 ring-1 ring-inset ring-[#2f6b3c]/15">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-sm font-medium text-[#1c4a2c]">
                    <Gamepad2 aria-hidden="true" className="h-3.5 w-3.5 text-[#5a7d66]" />
                    <span>Per-game offline packs</span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[#5a7d66]">
                    Saved games appear in the catalog&rsquo;s Offline filter when you have no connection.
                  </p>
                </div>
                {downloadedPacks.length > 0 && (
                  <button
                    type="button"
                    onClick={handleDeleteAllPacks}
                    disabled={packBusyId !== null}
                    className="shrink-0 cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-medium text-red-600 transition-colors hover:bg-[#e2f4e4] hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Remove all
                  </button>
                )}
              </div>

              <div className="relative">
                <label htmlFor="offline-pack-search" className="sr-only">
                  Search games you can download
                </label>
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5a7d66]"
                />
                <input
                  id="offline-pack-search"
                  type="search"
                  value={packQuery}
                  onChange={(event) => setPackQuery(event.target.value)}
                  placeholder="Search games to download…"
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full rounded-lg bg-[#eef8ee] py-1.5 pl-8 pr-3 text-xs text-[#12351f] ring-1 ring-inset ring-[#2f6b3c]/20 placeholder:text-[#6c8f78] focus:outline-none"
                />
              </div>

              {packProgress && (
                <div role="status" className="flex flex-col gap-1">
                  <span className="text-[11px] text-[#4a7357]">
                    Saving {packProgress.name}: {packProgress.done}/{packProgress.total} files ·{" "}
                    {formatPackSize(packProgress.bytes)}
                  </span>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#dff2e1]">
                    <div
                      className="h-full rounded-full bg-[#2f8b53] transition-[width] duration-200"
                      style={{
                        width: `${packProgress.total ? Math.round((packProgress.done / packProgress.total) * 100) : 0}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {packError && (
                <p role="alert" className="text-[11px] font-medium text-red-600">
                  {packError}
                </p>
              )}
              {packNotice && (
                <p role="status" className="text-[11px] text-[#1f7a44]">
                  {packNotice}
                </p>
              )}

              <div
                onScroll={handlePackListScroll}
                className="flex max-h-64 flex-col divide-y divide-[#2f6b3c]/10 overflow-y-auto"
              >
                {filteredGamePacks.length === 0 ? (
                  <p className="py-2 text-[11px] text-[#5a7d66]">
                    {gamePacks.length ? "No game matches that search." : "No downloadable games are listed yet."}
                  </p>
                ) : (
                  filteredGamePacks.map((pack) => {
                    const installed = downloadedPackIds.has(pack.gameId);
                    const busy = packBusyId === pack.gameId;
                    return (
                      <div key={pack.gameId} className="flex items-center gap-2 py-1.5">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs text-[#1c4a2c]">{pack.name}</span>
                          <span className="block text-[11px] text-[#5a7d66]">
                            {formatPackSize(pack.bytes)} · {pack.files.length}{" "}
                            {pack.files.length === 1 ? "file" : "files"}
                            {installed ? " · saved" : ""}
                          </span>
                        </span>
                        {installed ? (
                          <button
                            type="button"
                            onClick={() => handleDeletePack(pack)}
                            disabled={busy}
                            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium text-red-600 transition-colors hover:bg-[#e2f4e4] hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 aria-hidden="true" className="h-3 w-3" />
                            <span>{busy ? "Removing…" : "Remove"}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleDownloadPack(pack)}
                            disabled={packBusyId !== null}
                            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-[#4a7357] transition-colors hover:bg-[#e2f4e4] hover:text-[#12351f] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Download aria-hidden="true" className="h-3 w-3" />
                            <span>{busy ? "Saving…" : "Download"}</span>
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
                {showMoreGamePacks && (
                  <button
                    type="button"
                    onClick={loadMoreGamePacks}
                    className="mt-1 shrink-0 cursor-pointer rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-[#2a5a3a] transition-colors hover:bg-[#e2f4e4] hover:text-[#12351f]"
                  >
                    Load more games ({matchingGamePacks.length - filteredGamePacks.length} left)
                  </button>
                )}
              </div>

              <p className="text-[11px] leading-relaxed text-[#5a7d66]">
                {downloadedPacks.length} game{downloadedPacks.length === 1 ? "" : "s"} saved for offline play on
                this device. Removing a pack only deletes its files, not your progress in the game.
              </p>
            </div>
          )}
        </section>
        </div>

        {/* Appearance: browser tab */}
        <div style={paneStyle("cloak")}>
        <section className="flex flex-col gap-3 border-t border-[#2f6b3c]/15 pt-3" aria-labelledby="tab-cloak-title">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 id="tab-cloak-title" className="hidden text-base font-medium text-[#12351f] md:block">
                Custom tab cloaking
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#4a7357]">
                Change the name and icon shown in this browser tab.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-label="Enable custom tab cloaking"
              aria-checked={tabCloakEnabled}
              onClick={() => setTabCloakEnabled((enabled) => !enabled)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${tabCloakEnabled ? "bg-[#2f8b53]" : "bg-[#c3d8c9]"}`}
            >
              <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${tabCloakEnabled ? "translate-x-5" : "translate-x-0"}`} />
            </button>
          </div>

          <form onSubmit={handleSaveTabCloak} className="flex flex-col gap-3 rounded-2xl border-2 border-[#2f6b3c]/15 bg-[#f7fcf7] p-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="tab-cloak-title-input" className="text-[11px] font-medium text-[#4a7357]">
                Tab name
              </label>
              <input
                id="tab-cloak-title-input"
                type="text"
                value={tabTitle}
                onChange={(event) => setTabTitle(event.target.value)}
                placeholder="For example, Google Classroom…"
                maxLength={80}
                autoComplete="off"
                spellCheck={false}
                className="w-full rounded-lg bg-[#eef8ee] px-3 py-2 text-xs text-[#12351f] ring-1 ring-inset ring-[#2f6b3c]/20 placeholder:text-[#6c8f78] focus:outline-none"
              />
            </div>

            <fieldset className="flex flex-col gap-1.5">
              <legend className="text-[11px] font-medium text-[#4a7357]">Tab icon</legend>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  aria-pressed={!customTabIcon}
                  onClick={() => {
                    setCustomTabIcon(false);
                    setTabCloakError("");
                  }}
                  className={`rounded-lg px-3 py-2 text-left text-xs ring-1 ring-inset transition-colors ${!customTabIcon ? "bg-[#ffd43b] font-bold text-[#1a1404] ring-[#1f5a33]" : "bg-[#f2faf2] text-[#4a7357] ring-[#2f6b3c]/15 hover:text-[#12351f]"}`}
                >
                  Default icon
                </button>
                <button
                  type="button"
                  aria-pressed={customTabIcon}
                  onClick={() => setCustomTabIcon(true)}
                  className={`rounded-lg px-3 py-2 text-left text-xs ring-1 ring-inset transition-colors ${customTabIcon ? "bg-[#ffd43b] font-bold text-[#1a1404] ring-[#1f5a33]" : "bg-[#f2faf2] text-[#4a7357] ring-[#2f6b3c]/15 hover:text-[#12351f]"}`}
                >
                  Custom icon URL
                </button>
              </div>
              {customTabIcon && (
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="tab-cloak-icon-url" className="sr-only">Custom tab icon URL</label>
                  <input
                    id="tab-cloak-icon-url"
                    type="url"
                    inputMode="url"
                    value={tabIconUrl}
                    onChange={(event) => setTabIconUrl(event.target.value)}
                    placeholder="https://example.com/favicon.ico…"
                    autoComplete="off"
                    spellCheck={false}
                    className="w-full rounded-lg bg-[#eef8ee] px-3 py-2 font-mono text-xs text-[#12351f] ring-1 ring-inset ring-[#2f6b3c]/20 placeholder:text-[#6c8f78] focus:outline-none"
                  />
                  {!tabIconUrl.trim() && tabCloakEnabled && (
                    <p className="text-[11px] leading-relaxed text-[#8a5a00]">Add an icon URL or select Default icon.</p>
                  )}
                </div>
              )}
            </fieldset>

            {tabCloakError && <p role="alert" className="text-xs font-medium text-red-600">{tabCloakError}</p>}
            <div className="flex items-center justify-between gap-3 border-t border-[#2f6b3c]/15 pt-2">
              <p className="text-[11px] leading-relaxed text-[#5a7d66]">Applies to this browser only.</p>
              <button type="submit" className="shrink-0 rounded-xl border-2 border-[#1f5a33] bg-[#ffd43b] px-3 py-1.5 text-xs font-bold text-[#1a1404] shadow-[0_2px_0_0_rgba(20,74,38,0.35)] transition hover:bg-[#ffe066] active:translate-y-[2px] active:shadow-none">
                {tabCloakSaved ? "Saved" : "Save tab"}
              </button>
            </div>
          </form>
        </section>
        </div>

        {/* Safety: emergency redirect */}
        <div style={paneStyle("panic")}>
        <section
          aria-labelledby="panic-title"
          className="flex flex-col gap-3 border-t border-[#2f6b3c]/15 pt-3"
        >
          <div className="flex items-center gap-2">
            <div
              style={ICON_TILE}
              className="p-1.5 text-[#2a5a3a]"
            >
              <ShieldAlert aria-hidden="true" className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-base font-medium text-[#12351f]">
                <span id="panic-title">Panic redirect</span>
                <kbd className="rounded border border-[#2f6b3c]/25 bg-white px-1.5 py-0.5 font-mono text-[11px] text-[#2a5a3a]">
                  ]
                </kbd>
              </div>
              <div className="truncate text-xs text-[#4a7357]">
                Press <span className="text-[#2a5a3a]">]</span> anywhere to leave this site
              </div>
            </div>
          </div>

          <div style={CARD_STYLE} className="flex flex-col gap-2.5 p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[11px] font-medium text-[#4a7357]">Redirect presets</div>
              <div className="truncate text-[11px] text-[#5a7d66]" title={panicUrl}>
                Panic opens {hostOf(panicUrl)}
              </div>
            </div>

            <div role="group" aria-label="Redirect presets" className="grid grid-cols-2 gap-1.5">
              {PANIC_PRESETS.map((preset) => {
                const selected = panicUrl === preset.url;
                return (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => handleSavePanicUrl(preset.url)}
                    aria-pressed={selected}
                    style={CHIP_STYLE}
                    className={`flex cursor-pointer items-center justify-between px-3 py-1.5 text-xs transition-colors ${
                      selected
                        ? "bg-[#ffd43b] font-bold text-[#1a1404] shadow-[0_2px_0_0_rgba(20,74,38,0.3)]"
                        : "text-[#4a7357] hover:bg-[#e2f4e4] hover:text-[#12351f]"
                    }`}
                  >
                    <span className="truncate">{preset.name}</span>
                    {selected && (
                      <Check aria-hidden="true" className="ml-1 w-3 h-3 shrink-0 text-[#1f7a44]" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2 border-t border-[#2f6b3c]/15 pt-2">
              <label htmlFor="panic-url" className="sr-only">
                Custom redirect URL
              </label>
              <input
                id="panic-url"
                type="url"
                inputMode="url"
                value={customPanicInput}
                onChange={(e) => setCustomPanicInput(e.target.value)}
                placeholder="https://classroom.google.com…"
                autoComplete="off"
                spellCheck={false}
                className="min-w-0 flex-1 rounded-xl border-2 border-[#2f6b3c]/20 bg-[#eef8ee] px-3 py-1.5 font-mono text-xs font-semibold text-[#12351f] transition-colors placeholder:text-[#6c8f78] focus:border-[#2f8b53] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleSavePanicUrl(customPanicInput)}
                className="inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-xl border-2 border-[#1f5a33] bg-[#ffd43b] px-3 py-1.5 text-xs font-bold text-[#1a1404] shadow-[0_2px_0_0_rgba(20,74,38,0.35)] transition hover:bg-[#ffe066] active:translate-y-[2px] active:shadow-none"
              >
                {panicSaved ? "Saved" : "Set Custom URL"}
              </button>
            </div>
          </div>
        </section>
        </div>

        {/* About: proxy links, mirror list and game data credits */}
        <div style={paneStyle("proxies")}>
        <section aria-label="Proxies and game data" className="flex flex-col gap-3 border-t border-[#2f6b3c]/15 pt-3">
          <div style={CARD_STYLE} className="flex flex-col gap-1.5 p-3">
            <div className="flex items-center gap-2 text-sm font-medium text-[#12351f]">
              <Globe aria-hidden="true" className="h-3.5 w-3.5 text-[#5a7d66]" />
              <span>More proxies of this site</span>
            </div>
            <p className="text-[11px] leading-relaxed text-[#4a7357]">
              Mirror and backup locations for this site.
            </p>
            <div ref={proxySectionRef} className="mt-1 flex flex-col gap-2">
              <div className="flex flex-wrap gap-1.5">
                {SITE_MIRRORS.map((mirror) => {
                  const status = proxyStatus[mirror.url] || "idle";
                  const statusLabel =
                    status === "checking"
                      ? "Checking…"
                      : status === "reachable"
                        ? "Reachable"
                        : status === "blocked"
                          ? "Blocked"
                          : "Not checked";
                  return (
                    <a
                      key={mirror.url}
                      href={mirror.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`${mirror.url} — ${statusLabel}`}
                      style={CHIP_STYLE}
                      className="inline-flex cursor-pointer items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-[#2a5a3a] transition-colors hover:bg-[#dff2e1] hover:text-[#12351f]"
                    >
                      <Globe aria-hidden="true" className="h-3 w-3 shrink-0 text-[#5a7d66]" />
                      <span className="truncate">{mirror.name}</span>
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          status === "checking"
                            ? "bg-[#e0a800]"
                            : status === "reachable"
                              ? "bg-[#2f8b53]"
                              : status === "blocked"
                                ? "bg-red-500"
                                : "bg-[#9fb9a7]"
                        }`}
                      />
                      <span className="sr-only">{statusLabel}</span>
                    </a>
                  );
                })}
              </div>

              <p role="status" className="text-[11px] leading-relaxed text-[#5a7d66]">
                {Object.values(proxyStatus).some((status) => status === "checking")
                  ? "Checking which proxies load from this network…"
                  : Object.values(proxyStatus).length > 0
                    ? `${SITE_MIRRORS.filter((mirror) => proxyStatus[mirror.url] === "reachable").length} reachable · ${SITE_MIRRORS.filter((mirror) => proxyStatus[mirror.url] === "blocked").length} blocked`
                    : "Scroll here to check the proxies from this network."}
              </p>
              <p className="text-[11px] leading-relaxed text-[#5a7d66]">
                The check loads each proxy in a hidden frame. “Blocked” means the frame did not load, so a filter can
                also be the cause.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-sm font-medium text-[#12351f]">Game data</div>
              <p className="mt-0.5 text-[11px] leading-relaxed text-[#5a7d66]">
                Some of the free-to-play browser games in the catalog come from the FreeToGame database.
              </p>
            </div>
            <a
              href="https://www.freetogame.com/"
              target="_blank"
              rel="noopener noreferrer"
              style={CHIP_STYLE}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#2a5a3a] transition-colors hover:bg-[#dff2e1] hover:text-[#12351f]"
            >
              <Globe aria-hidden="true" className="h-3.5 w-3.5 text-[#4a7357]" />
              <span>FreeToGame</span>
            </a>
          </div>

          <p className="text-[11px] text-[#5a7d66]" title={`Build ${LAST_UPDATED_ISO}`}>
            Last updated {formatLastUpdated()}
          </p>
                </section>
        </div>

        {/* Support: the address visitors should write to for help. */}
        <div style={paneStyle("support")}>
        <section aria-labelledby="support-title" className="flex flex-col gap-3 border-t border-[#2f6b3c]/15 pt-3">
          <div className="flex items-start gap-2">
            <div
              style={ICON_TILE}
              className="p-1.5 text-[#2a5a3a]"
            >
              <Mail aria-hidden="true" className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 id="support-title" className="text-base font-medium text-[#12351f]">
                Support
              </h3>
              <p className="text-xs leading-relaxed text-[#4a7357]">
                Questions, a broken game or anything else — email us and we will get back to you.
              </p>
            </div>
          </div>

          <div style={CARD_SOFT_STYLE} className="flex flex-col gap-1.5 p-3">
            <span className="text-[11px] font-medium text-[#4a7357]">Email</span>
            <a
              href="mailto:games@mathclass.uk?subject=math_games%20support"
              className="break-all text-sm font-medium text-[#8a5a00] underline decoration-[#b8860b]/50 underline-offset-2 transition-colors hover:text-[#6f4a00]"
            >
              games@mathclass.uk
            </a>
            <p className="text-[11px] leading-relaxed text-[#5a7d66]">
              Include the game or page name and what happened so we can help faster.
            </p>
          </div>

          <a
            href="mailto:games@mathclass.uk?subject=math_games%20support"
            style={CHIP_STYLE}
            className="inline-flex self-start items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#2a5a3a] transition-colors hover:bg-[#dff2e1] hover:text-[#12351f]"
          >
            <Mail aria-hidden="true" className="h-3.5 w-3.5 text-[#5a7d66]" />
            Email support
          </a>
        </section>
        </div>

        {/* Referrals: add or edit links in referrals.json; this pane reads that file. */}
        <div style={paneStyle("referrals")}>
        <section
          aria-labelledby="referrals-title"
          className="flex flex-col gap-3 border-t border-[#2f6b3c]/15 pt-3"
        >
          <div className="flex items-center gap-2 text-base font-medium text-[#12351f]">
            <Gift aria-hidden="true" className="h-4 w-4 text-[#4a7357]" />
            <h3 id="referrals-title">Referrals</h3>
          </div>
          <p className="text-xs leading-relaxed text-[#4a7357]">
            Hand-picked links that can earn you a reward and help keep math_games free.
          </p>

          {!referralsLoaded && (
            <p role="status" className="rounded-xl border border-[#2f6b3c]/15 bg-[#f7fcf7] px-3 py-2 text-[11px] text-[#5a7d66]">
              Loading links…
            </p>
          )}

          {referralsLoaded && referrals.length === 0 && (
            <p className="rounded-xl border border-dashed border-[#2f6b3c]/25 bg-[#f7fcf7] px-3 py-2.5 text-[11px] leading-relaxed text-[#5a7d66]">
              No referral links yet. Add them to referrals.json and they will appear here.
            </p>
          )}

          {referrals.length > 0 && (
            <ul className="flex flex-col gap-2">
              {referrals.map((referral) => (
                <li key={referral.id}>
                  <a
                    href={referral.url}
                    target="_blank"
                    rel="noopener sponsored nofollow"
                    className="group flex items-start justify-between gap-3 rounded-xl border border-[#2f6b3c]/15 bg-[#f7fcf7] p-4 transition-colors hover:border-[#2f6b3c]/45 hover:bg-[#e8f6e9]"
                  >
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-[#12351f]">{referral.title}</span>
                        {referral.badge && (
                          <span className="font-mono text-[11px] text-[#5a7d66]">{referral.badge}</span>
                        )}
                      </span>
                      {referral.description && (
                        <span className="mt-1 block text-xs leading-relaxed text-[#4a7357]">
                          {referral.description}
                        </span>
                      )}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#5a7d66] transition-colors group-hover:text-[#12351f]">
                      {referral.cta || "Open"}
                      <ExternalLink aria-hidden="true" className="h-3 w-3" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}

          <p className="text-[11px] leading-relaxed text-[#5a7d66]">
            Some links are referrals: using them may earn math_games a reward at no extra cost to you.
          </p>
        </section>
        </div>
        </div>
      </div>
    </div>
  );
}
