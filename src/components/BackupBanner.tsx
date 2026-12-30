import * as React from "react";
import { ExternalLink, Megaphone, X } from "lucide-react";
import { BACKUP_SITE_URL } from "@/lib/siteMeta";

// Announcement strip above the home board. It tells visitors where to find the
// games if this site gets blocked. Closing it is remembered in this browser.
const DISMISS_KEY = "polytrack_block_banner_dismissed";

const BACKUP_LINK_LABEL = BACKUP_SITE_URL.replace(/^https?:\/\//, "");

export function BackupBanner() {
  const [dismissed, setDismissed] = React.useState(() => {
    try {
      return localStorage.getItem(DISMISS_KEY) === "true";
    } catch {
      return false;
    }
  });

  if (dismissed) return null;

  const close = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, "true");
    } catch {}
  };

  return (
    <div className="shrink-0 px-2 pb-1 pt-2 sm:px-5 sm:pb-0 sm:pt-3">
      <div
        role="region"
        aria-label="Announcement"
        className="flex items-center gap-2 rounded-2xl border-2 border-[#2f6b3c]/25 bg-white/95 px-3 py-2 text-xs font-semibold text-[#173d26] shadow-[0_4px_0_0_rgba(20,74,38,0.18)] animate-enter sm:gap-3 sm:px-4"
      >
        <Megaphone aria-hidden="true" className="h-4 w-4 shrink-0 text-[#d97706]" />
        <p className="min-w-0 flex-1 leading-snug">
          If we get blocked, we will still be here.{" "}
          <a
            href={BACKUP_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-[#166534] underline decoration-[#166534]/40 underline-offset-2 transition-colors hover:text-[#0f4d27] hover:decoration-[#0f4d27]/70 [overflow-wrap:anywhere]"
          >
            {BACKUP_LINK_LABEL}
            <ExternalLink aria-hidden="true" className="ml-1 inline h-3 w-3 align-[-2px]" />
          </a>
        </p>
        <button
          type="button"
          onClick={close}
          aria-label="Close announcement"
          title="Close"
          className="-mr-1 inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#4f735a] transition-colors hover:bg-[#e8f6e9] hover:text-[#12351f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6b3a]"
        >
          <X aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
