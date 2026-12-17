import * as React from "react";
import { ExternalLink, Megaphone, X } from "lucide-react";
import { BACKUP_SITE_URL } from "@/lib/siteMeta";

// Announcement strip under the header. It tells visitors where to find the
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
    <div className="shrink-0 px-2 pt-1.5 sm:px-4 sm:pt-2">
      <div
        role="region"
        aria-label="Announcement"
        className="flex items-center gap-2 rounded-xl border border-amber-400/25 bg-amber-400/[0.07] px-3 py-2 text-xs text-amber-50 animate-enter sm:gap-3 sm:px-4"
      >
        <Megaphone aria-hidden="true" className="h-4 w-4 shrink-0 text-amber-300" />
        <p className="min-w-0 flex-1 leading-snug">
          If we get blocked, we will still be here.{" "}
          <a
            href={BACKUP_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-amber-300 underline decoration-amber-300/40 underline-offset-2 transition-colors hover:text-amber-200 hover:decoration-amber-200/70 [overflow-wrap:anywhere]"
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
          className="-mr-1 inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-amber-200/70 transition-colors hover:bg-amber-400/15 hover:text-amber-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200"
        >
          <X aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
