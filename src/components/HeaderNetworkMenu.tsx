import * as React from "react";
import { ExternalLink, Github, Hourglass, Settings, Share2, Bug, Lightbulb } from "lucide-react";
import { NETWORK_GROUPS, NETWORK_SITES, type NetworkSite } from "@/lib/networkSites";
import { BUG_REPORT_FORM_URL } from "@/lib/siteMeta";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuPopup,
  NavigationMenuPositioner,
  NavigationMenuTrigger,
} from "./ui/navigation-menu";

function MenuAction({
  icon,
  label,
  note,
  onClick,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  note: string;
  onClick?: () => void;
  href?: string;
}) {
  const className =
    "flex w-full cursor-pointer items-start gap-2.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-white/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white";
  const body = (
    <>
      <span className="mt-0.5 shrink-0 text-zinc-400">{icon}</span>
      <span className="min-w-0">
        <span className="block text-xs font-medium text-zinc-100">{label}</span>
        <span className="mt-0.5 block text-[11px] leading-snug text-zinc-500">{note}</span>
      </span>
    </>
  );
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        onClick={onClick}
        className={className}
      >
        {body}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={className}>
      {body}
    </button>
  );
}

/** One site inside a group panel: its name, its one line and its addresses. */
function SiteBlock({ site }: { site: NetworkSite }) {
  // A site with one address shows that address; mirrors keep their names.
  const links = site.menu ?? [
    { label: site.href.replace(/^https?:\/\//, "").replace(/\/$/, ""), href: site.href },
  ];

  return (
    <div className="px-2 py-2 [&+&]:border-t [&+&]:border-white/[0.06]">
      <div className="min-w-0 pb-1.5">
        <span className="block text-xs font-semibold text-zinc-100">{site.label}</span>
        <span className="mt-0.5 block text-[11px] leading-snug text-zinc-500">{site.blurb}</span>
      </div>
      <ul className="grid gap-0.5">
        {links.map((link) => (
          <li key={link.href}>
            <NavigationMenuLink
              href={link.href}
              target="_blank"
              rel="noreferrer"
              closeOnClick
              className="flex-row items-center gap-2 py-2 text-xs text-zinc-200"
            >
              <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
              <span className="min-w-0 flex-1 truncate">{link.label}</span>
              {link.note ? (
                <span className="shrink-0 rounded-full bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                  {link.note}
                </span>
              ) : null}
            </NavigationMenuLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

// The top nav keeps two site menus: Sites (the network's games, movies, chat
// and web proxies) and AI. The Settings gear sits at the right edge, attached
// to AI, and it holds Settings, Share, the feedback form links and GitHub.
export function HeaderNetworkMenu({
  onOpenSettings,
  onShare,
}: {
  onOpenSettings: () => void;
  onShare: () => void;
}) {
  const [openValue, setOpenValue] = React.useState<string | null>(null);

  const runAndClose = (action: () => void) => {
    setOpenValue(null);
    action();
  };

  return (
    <NavigationMenu
      aria-label="math_class sites"
      value={openValue}
      onValueChange={setOpenValue}
    >
      <NavigationMenuList>
        {NETWORK_GROUPS.map((group) => {
          const sites = NETWORK_SITES.filter((site) => site.group === group.id);
          return (
            <NavigationMenuItem key={group.id} value={group.id}>
              {/* A 36px tap target on a phone: the header's own buttons are 32. */}
              <NavigationMenuTrigger
                aria-label={group.label}
                title={group.label}
                className="nav-key-3d h-9 px-2.5 sm:px-2.5"
              >
                <span className="whitespace-nowrap">
                  <span className="sm:hidden">{group.shortLabel}</span>
                  <span className="hidden sm:inline">{group.label}</span>
                </span>
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                <div className="max-h-[min(70vh,calc(100dvh-7rem))] w-[21rem] max-w-[calc(100vw-2.5rem)] overflow-y-auto overscroll-contain">
                  <p className="px-2 pb-1 pt-1.5 text-[11px] leading-snug text-zinc-500">
                    {group.blurb}
                  </p>
                  {sites.map((site) => (
                    <SiteBlock key={site.id} site={site} />
                  ))}
                  {group.upcoming?.map((entry) => (
                    <div
                      key={entry.label}
                      className="flex items-center justify-between gap-2 border-t border-dashed border-white/[0.08] px-2 py-2 text-[11px] text-zinc-500"
                    >
                      <span>{entry.label}</span>
                      <span className="flex shrink-0 items-center gap-1">
                        {entry.note}
                        <Hourglass aria-hidden="true" className="h-3 w-3" />
                      </span>
                    </div>
                  ))}
                </div>
              </NavigationMenuContent>
            </NavigationMenuItem>
          );
        })}

        <NavigationMenuItem value="settings">
          <NavigationMenuTrigger
            aria-label="Settings, share and GitHub"
            title="Settings, share and GitHub"
            className="nav-key-3d h-9 px-2.5"
          >
            <Settings aria-hidden="true" className="h-3.5 w-3.5" />
          </NavigationMenuTrigger>
          <NavigationMenuContent>
            <div className="w-60">
              <MenuAction
                icon={<Settings aria-hidden="true" className="h-3.5 w-3.5" />}
                label="Settings"
                note="Site lock, panic key and more"
                onClick={() => runAndClose(onOpenSettings)}
              />
              <MenuAction
                icon={<Share2 aria-hidden="true" className="h-3.5 w-3.5" />}
                label="Share this page"
                note="Link, QR code or your device"
                onClick={() => runAndClose(onShare)}
              />
              <MenuAction
                icon={<Bug aria-hidden="true" className="h-3.5 w-3.5" />}
                label="Report a bug"
                note="Opens the feedback form in a new tab"
                href={BUG_REPORT_FORM_URL}
                onClick={() => setOpenValue(null)}
              />
              <MenuAction
                icon={<Lightbulb aria-hidden="true" className="h-3.5 w-3.5" />}
                label="Suggest a game"
                note="Share a game idea in the feedback form"
                href={BUG_REPORT_FORM_URL}
                onClick={() => setOpenValue(null)}
              />
              <MenuAction
                icon={<Github aria-hidden="true" className="h-3.5 w-3.5" />}
                label="GitHub"
                note="Open the code repository"
                href="https://github.com/Mathclass-network/math_class-games"
                onClick={() => setOpenValue(null)}
              />
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>

      <NavigationMenuPositioner>
        <NavigationMenuPopup />
      </NavigationMenuPositioner>
    </NavigationMenu>
  );
}
