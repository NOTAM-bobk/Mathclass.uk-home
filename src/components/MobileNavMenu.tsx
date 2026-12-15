import * as React from "react";
import { Bug, ExternalLink, Github, Lightbulb, Search, Settings, Share2, X } from "lucide-react";
import { NETWORK_GROUPS, NETWORK_SITES } from "@/lib/networkSites";
import { BUG_REPORT_FORM_URL } from "@/lib/siteMeta";
import { AdFreeButton } from "./AdFreeButton";

const ROW =
  "flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white";

const REPO_URL = "https://github.com/Mathclass-network/math_class-games";

/**
 * Everything the top bar holds on a desktop, inside the phone's hamburger
 * menu: search, the ad-free chip, Settings, Share, GitHub and the site links.
 */
export function MobileNavMenu({
  searchQuery,
  onSearchChange,
  onOpenSettings,
  onShare,
  onClose,
}: {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenSettings: () => void;
  onShare: () => void;
  onClose: () => void;
}) {
  return (
    <div className="flex flex-col gap-2 p-2">
      <div className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-white/[0.03] px-2 py-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
          Ad free
        </span>
        <AdFreeButton />
      </div>

      <div className="relative">
        <label htmlFor="mobile-menu-search" className="sr-only">
          Search games
        </label>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
        />
        <input
          id="mobile-menu-search"
          type="search"
          name="q"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.stopPropagation();
              if (searchQuery) {
                event.preventDefault();
                onSearchChange("");
              } else {
                onClose();
              }
            }
            if (event.key === "Enter") onClose();
          }}
          placeholder="Search games"
          autoComplete="off"
          spellCheck={false}
          style={{ backgroundColor: "rgba(255, 255, 255, 0.03)", border: "1px solid rgba(255,255,255,0.07)" }}
          className="h-9 w-full appearance-none rounded-lg pl-8 pr-8 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-white [&::-webkit-search-cancel-button]:appearance-none"
        />
        {searchQuery ? (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
            className="absolute right-1.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-zinc-100"
          >
            <X aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>
      <p className="-mt-1 px-1 text-[10px] leading-snug text-zinc-500">
        Type, then close this menu to see the games.
      </p>

      <div className="flex flex-col">
        <button type="button" onClick={onOpenSettings} className={ROW}>
          <Settings aria-hidden="true" className="h-4 w-4 shrink-0 text-zinc-400" />
          <span>Settings</span>
        </button>
        <button type="button" onClick={onShare} className={ROW}>
          <Share2 aria-hidden="true" className="h-4 w-4 shrink-0 text-zinc-400" />
          <span>Share this page</span>
        </button>
        <a href={BUG_REPORT_FORM_URL} target="_blank" rel="noreferrer" onClick={onClose} className={ROW}>
          <Bug aria-hidden="true" className="h-4 w-4 shrink-0 text-zinc-400" />
          <span>Report a bug</span>
          <ExternalLink aria-hidden="true" className="ml-auto h-3 w-3 shrink-0 text-zinc-500" />
        </a>
        <a href={BUG_REPORT_FORM_URL} target="_blank" rel="noreferrer" onClick={onClose} className={ROW}>
          <Lightbulb aria-hidden="true" className="h-4 w-4 shrink-0 text-zinc-400" />
          <span>Suggest a game</span>
          <ExternalLink aria-hidden="true" className="ml-auto h-3 w-3 shrink-0 text-zinc-500" />
        </a>
        <a href={REPO_URL} target="_blank" rel="noreferrer" className={ROW}>
          <Github aria-hidden="true" className="h-4 w-4 shrink-0 text-zinc-400" />
          <span>GitHub</span>
          <ExternalLink aria-hidden="true" className="ml-auto h-3 w-3 shrink-0 text-zinc-500" />
        </a>
      </div>

      <div className="border-t border-white/[0.07] pt-1">
        {NETWORK_GROUPS.map((group) => {
          const sites = NETWORK_SITES.filter((site) => site.group === group.id);
          if (sites.length === 0) return null;
          return (
            <div key={group.id} className="pt-2">
              <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
                {group.label}
              </p>
              {sites.map((site) => (
                <a
                  key={site.id}
                  href={site.href}
                  className={`${ROW} text-[11px]`}
                  title={site.blurb}
                >
                  <img
                    src={site.logo}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="h-6 w-6 shrink-0 rounded-md object-cover ring-1 ring-inset ring-white/10"
                  />
                  <span className="min-w-0 truncate">{site.label}</span>
                  <ExternalLink aria-hidden="true" className="ml-auto h-3 w-3 shrink-0 text-zinc-500" />
                </a>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
