// The math class network's other sites. The header shows three menus (Sites,
// Web proxy & VM, AI) and the phone menu lists the same groups, so both read
// this one list.
import { CHAT_UI_ENABLED } from "./chatFeature";

export type NetworkMenuItem = { label: string; href: string; note?: string };

// The three menus in the top nav. Every site belongs to exactly one of them.
export type NetworkGroupId = "sites" | "proxy" | "ai";

export type NetworkGroup = {
  id: NetworkGroupId;
  label: string;
  /** The same name for a phone, where the header has little room. */
  shortLabel: string;
  /** One line that says what the menu holds. */
  blurb: string;
  /** Entries the menu names, but that have no address yet. */
  upcoming?: { label: string; note: string }[];
};

export const NETWORK_GROUPS: NetworkGroup[] = [
  {
    id: "sites",
    label: "Sites",
    shortLabel: "Sites",
    blurb: "Games and movies on hosts a school filter lets through.",
    upcoming: [
      { label: "YT unblocked", note: "Coming soon" },
      { label: "Unblocked music", note: "Coming soon" },
      { label: "Unblocked images", note: "Coming soon" },
    ],
  },
  {
    id: "proxy",
    label: "Web proxy & VM",
    shortLabel: "Proxy & VM",
    blurb: "Proxy mirrors for blocked pages, and a VM for classwork.",
    upcoming: [{ label: "VM", note: "Coming soon" }],
  },
  {
    id: "ai",
    label: "AI",
    shortLabel: "AI",
    blurb: "The AI assistant, on a host the filter lets through.",
    upcoming: [
      { label: "AI humanized", note: "Coming soon" },
      { label: "Essay writer AI", note: "Coming soon" },
    ],
  },
];

export type NetworkSite = {
  id: string;
  label: string;
  href: string;
  logo: string;
  /** The top-nav menu this site sits in. */
  group: NetworkGroupId;
  /** One line shown under the label in the catalog tools shelf. */
  blurb: string;
  // Sites with more than one address open a menu; the rest leave straight away.
  menu?: NetworkMenuItem[];
};

const ALL_NETWORK_SITES: NetworkSite[] = [
  {
    id: "games",
    label: "Unblocked games",
    href: "https://games.mathclass.uk",
    logo: "/images/app-icon.svg",
    group: "sites",
    blurb: "The game hub and its two mirrors.",
    menu: [
      { label: "games.mathclass.uk", href: "https://games.mathclass.uk" },
      { label: "poly2.benlaunches.icu", href: "https://poly2.benlaunches.icu" },
      { label: "games.base31.org", href: "https://games.base31.org" },
    ],
  },
  {
    id: "movies",
    label: "Unblocked movies",
    href: "https://watch.benlaunches.icu",
    logo: "/images/network/movies.png",
    group: "sites",
    blurb: "Films and shows that stream in the browser.",
    menu: [
      { label: "watch.benlaunches.icu", href: "https://watch.benlaunches.icu" },
      { label: "videos.mathclass.uk", href: "https://videos.mathclass.uk" },
    ],
  },
  {
    id: "chat",
    label: "Chat",
    href: "https://chat.mathclass.uk",
    logo: "/images/network/chat.svg",
    group: "sites",
    blurb: "The live message board that runs with the hub.",
  },
  {
    id: "proxy",
    label: "Web proxy",
    href: "https://browse.benlaunches.icu",
    logo: "/images/network/proxy.svg",
    group: "proxy",
    blurb: "Open pages a school filter blocks.",
    menu: [
      { label: "browse.benlaunches.icu", href: "https://browse.benlaunches.icu", note: "v1 proxy" },
      { label: "studyorbit.benlaunches.icu", href: "https://studyorbit.benlaunches.icu", note: "v2 proxy" },
      // The v3 proxy serves its own page as an SVG file, which some filters let
      // through as an image.
      { label: "newb.benlaunches.icu", href: "https://newb.benlaunches.icu/app.svg", note: "v3 proxy" },
      { label: "v3.base31.org", href: "https://v3.base31.org/app.svg", note: "v3 proxy" },
      { label: "browse.mathclass.uk", href: "https://browse.mathclass.uk", note: "v1 proxy" },
    ],
  },
  {
    id: "chatgpt",
    label: "ChatGPT",
    href: "https://chatgpt.benlaunches.icu",
    logo: "/images/network/chatgpt.svg",
    group: "ai",
    blurb: "The AI assistant, on a host the filter lets through.",
  },
];

// The chat link is hidden with the chat panel while CHAT_UI_ENABLED is off.
export const NETWORK_SITES: NetworkSite[] = CHAT_UI_ENABLED
  ? ALL_NETWORK_SITES
  : ALL_NETWORK_SITES.filter((site) => site.id !== "chat");
