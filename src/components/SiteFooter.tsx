import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Github, Globe, Instagram, type LucideIcon } from "lucide-react";
import { useOnScreen } from "@/lib/useOnScreen";
import { BUG_REPORT_FORM_URL } from "@/lib/siteMeta";

// Mrs Saint Delafield is a fine-tip signature face under the SIL Open Font
// License (fonts/MrsSaintDelafield-OFL.txt). It lives in /fonts so school
// filters cannot block it, and it is fetched only when the footer scrolls into
// view. opentype.js loads in its own chunk at the same time, so neither costs
// anything on first paint.
const SIGNATURE_FONT_URL = "/fonts/MrsSaintDelafield-Regular.ttf";
const SVG_HEIGHT = 100;
const PATH_DELAY_STEP = 0.1;
const OPACITY_DELAY_OFFSET = 0.01;

type SignatureGlyph = {
  advanceWidth?: number;
  getPath: (
    x: number,
    y: number,
    fontSize: number,
  ) => {
    toPathData: (decimalPlaces?: number) => string;
    getBoundingBox?: () => { x1: number; y1: number; x2: number; y2: number };
  };
};

type SignatureFont = {
  unitsPerEm: number;
  charToGlyph: (char: string) => SignatureGlyph;
};

type SignaturePath = {
  d: string;
  /** The character's position in the text, so a space leaves a natural pause. */
  order: number;
};

type SignatureLayout = {
  paths: SignaturePath[];
  viewBox: { x: number; y: number; width: number; height: number };
};

// Share one fetch and parse per font URL across renders and remounts.
const fontPromiseCache = new Map<string, Promise<SignatureFont>>();

function getFontCacheKey(path: string): string {
  try {
    return new URL(path, window.location.origin).href;
  } catch {
    return path;
  }
}

async function loadSignatureFont(fontPath: string): Promise<SignatureFont> {
  const cacheKey = getFontCacheKey(fontPath);
  const cached = fontPromiseCache.get(cacheKey);
  if (cached) return cached;

  const pending = (async () => {
    const response = await fetch(fontPath);
    if (!response.ok) throw new Error(`Signature font failed to load: HTTP ${response.status}`);
    const fontBuffer = await response.arrayBuffer();
    const opentype = await import("opentype.js");
    const parse = opentype.parse ?? opentype.default?.parse;
    if (typeof parse !== "function") throw new Error("Signature parser did not load");
    return parse(fontBuffer) as SignatureFont;
  })();

  fontPromiseCache.set(cacheKey, pending);
  pending.catch(() => fontPromiseCache.delete(cacheKey));
  return pending;
}

// Convert each character into its own SVG path. Splitting by glyph lets every
// letter draw in turn, and advancing by advanceWidth keeps the spacing exact.
async function buildSignaturePaths({
  text,
  fontSize,
  baseline,
  horizontalPadding,
  fontPath,
}: {
  text: string;
  fontSize: number;
  baseline: number;
  horizontalPadding: number;
  fontPath: string;
}): Promise<SignatureLayout> {
  const font = await loadSignatureFont(fontPath);

  let x = horizontalPadding;
  let order = 0;
  const paths: SignaturePath[] = [];
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const char of Array.from(text)) {
    const glyph = font.charToGlyph(char);
    const glyphPath = glyph.getPath(x, baseline, fontSize);
    const d = glyphPath.toPathData(2);
    // Spaces and other blank glyphs advance the pen but add no drawable path.
    if (d.trim()) {
      paths.push({ d, order });
      const bounds = glyphPath.getBoundingBox?.();
      if (bounds) {
        minX = Math.min(minX, bounds.x1);
        minY = Math.min(minY, bounds.y1);
        maxX = Math.max(maxX, bounds.x2);
        maxY = Math.max(maxY, bounds.y2);
      }
    }

    const advanceWidth = glyph.advanceWidth ?? font.unitsPerEm;
    x += advanceWidth * (fontSize / font.unitsPerEm);
    order += 1;
  }

  // Trim the viewBox to the ink so every signature sits centred in its box,
  // whatever the face's own ascender and descender metrics happen to be.
  if (paths.length > 0 && Number.isFinite(minX)) {
    const pad = fontSize * 0.04;
    return {
      paths,
      viewBox: {
        x: minX - pad,
        y: minY - pad,
        width: Math.ceil(maxX - minX + pad * 2),
        height: Math.ceil(maxY - minY + pad * 2),
      },
    };
  }

  return {
    paths,
    viewBox: { x: 0, y: 0, width: Math.ceil(x + horizontalPadding), height: SVG_HEIGHT },
  };
}

// Motion variants: paths animate from zero length (hidden) to fully drawn.
const PATH_VARIANTS = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: { pathLength: 1, opacity: 1 },
};

function getPathTransition(order: number, duration: number, delay: number) {
  const pathDelay = delay + order * PATH_DELAY_STEP;

  return {
    pathLength: {
      delay: pathDelay,
      duration,
      ease: "easeInOut" as const,
    },
    opacity: {
      // Make a path visible just before its stroke starts to draw.
      delay: pathDelay + OPACITY_DELAY_OFFSET,
      duration: 0.01,
    },
  };
}

function renderMotionPaths({
  paths,
  stroke,
  strokeWidth,
  strokeLinecap,
  strokeLinejoin,
  duration,
  delay,
}: {
  paths: SignaturePath[];
  stroke: string;
  strokeWidth: number;
  strokeLinecap: "round" | "butt";
  strokeLinejoin: "round";
  duration: number;
  delay: number;
}) {
  return paths.map(({ d, order }) => (
    <motion.path
      key={order}
      d={d}
      stroke={stroke}
      strokeWidth={strokeWidth}
      fill="none"
      variants={PATH_VARIANTS}
      transition={getPathTransition(order, duration, delay)}
      vectorEffect="non-scaling-stroke"
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
    />
  ));
}

interface SignatureProps {
  text?: string;
  color?: string;
  fontSize?: number;
  duration?: number;
  delay?: number;
  className?: string;
  /** Draw when the signature enters the viewport instead of on mount. */
  inView?: boolean;
  once?: boolean;
}

/**
 * Handwritten signature, adapted from Spell UI's Signature component.
 * https://spell.sh/docs/signature (MIT License)
 */
export function Signature({
  text = "Signature",
  color = "#000",
  fontSize = 22,
  duration = 1.1,
  delay = 0.1,
  className = "",
  inView = true,
  once = true,
}: SignatureProps) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(hostRef);
  const reducedMotion = useReducedMotion();
  const [layout, setLayout] = React.useState<SignatureLayout | null>(null);
  const [failed, setFailed] = React.useState(false);

  const horizontalPadding = fontSize * 0.1;
  const topMargin = Math.max(5, (SVG_HEIGHT - fontSize) / 2);
  const baseline = Math.min(SVG_HEIGHT - 5, topMargin + fontSize);
  // useId can contain characters that are awkward inside an SVG url(#id).
  const maskId = `signature-reveal-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  React.useEffect(() => {
    if (!onScreen || layout) return;
    let isCancelled = false;

    void buildSignaturePaths({
      text,
      fontSize,
      baseline,
      horizontalPadding,
      fontPath: SIGNATURE_FONT_URL,
    })
      .then((nextLayout) => {
        if (isCancelled) return;
        setLayout(nextLayout);
        setFailed(false);
      })
      .catch(() => {
        // Show the name as styled text only if the font cannot load at all.
        if (!isCancelled) setFailed(true);
      });

    return () => {
      isCancelled = true;
    };
  }, [onScreen, layout, text, fontSize, baseline, horizontalPadding]);

  const animationProps = reducedMotion
    ? { initial: "visible" as const }
    : inView
      ? { initial: "hidden" as const, whileInView: "visible" as const, viewport: { once } }
      : { initial: "hidden" as const, animate: "visible" as const };

  return (
    <div ref={hostRef} className={`flex items-center justify-center ${className}`}>
      {layout ? (
        <motion.svg
          key={layout.paths.length}
          role="img"
          aria-label={`Handwritten signature of ${text}`}
          width={layout.viewBox.width}
          height={layout.viewBox.height}
          viewBox={`${layout.viewBox.x} ${layout.viewBox.y} ${layout.viewBox.width} ${layout.viewBox.height}`}
          preserveAspectRatio="xMidYMid meet"
          fill="none"
          overflow="visible"
          className="h-full w-full overflow-visible"
          {...animationProps}
        >
          <defs>
            {/* The white stroke forms a mask that reveals the coloured fill as it draws. */}
            <mask id={maskId} maskUnits="userSpaceOnUse">
              {renderMotionPaths({
                paths: layout.paths,
                stroke: "white",
                strokeWidth: fontSize * 0.22,
                strokeLinecap: "round",
                strokeLinejoin: "round",
                duration,
                delay,
              })}
            </mask>
          </defs>

          {renderMotionPaths({
            paths: layout.paths,
            stroke: color,
            strokeWidth: 2,
            strokeLinecap: "butt",
            strokeLinejoin: "round",
            duration,
            delay,
          })}

          <g mask={`url(#${maskId})`}>
            {layout.paths.map(({ d, order }) => (
              <path key={order} d={d} fill={color} />
            ))}
          </g>
        </motion.svg>
      ) : failed ? (
        <span className="bg-gradient-to-r from-zinc-100 via-amber-100 to-amber-300 bg-clip-text text-[30px] font-semibold leading-none tracking-tight text-transparent sm:text-[36px]">
          {text}
        </span>
      ) : (
        // Keep the space empty while the font loads so plain text never flashes
        // before the signature starts drawing.
        <span className="sr-only">{text}</span>
      )}
    </div>
  );
}

type SocialLink = {
  href: string;
  Icon: LucideIcon;
  label: string;
};

export function NavSns({ links }: { links: SocialLink[] }) {
  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      {links.map(({ href, Icon, label }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${label} (opens in a new tab)`}
          title={label}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.035] text-zinc-400 transition-colors hover:border-white/[0.16] hover:bg-white/[0.08] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:h-9 sm:w-9"
        >
          <Icon aria-hidden="true" size={17} strokeWidth={1.9} />
        </a>
      ))}
    </div>
  );
}

// Verified destinations for Sawyer. Swap these for X and YouTube if those
// profiles are created later.
const socialLinks: SocialLink[] = [
  { href: "https://github.com/NOTAM-bobk", Icon: Github, label: "GitHub" },
  { href: "https://www.instagram.com/sawyer_schulz2/", Icon: Instagram, label: "Instagram" },
  { href: "https://sawyerschulz.base31.org/", Icon: Globe, label: "Portfolio" },
];

const currentYear = new Date().getFullYear();

/**
 * Maker footer shown at the very bottom of the game list. It uses the same
 * rounded panel, hairline border and amber accent as the rest of the catalog.
 */
export function SiteFooter() {
  // Extra bottom room on phones keeps the card above the fixed Games/Chat bar.
  return (
    <footer
      aria-label="Site footer"
      className="pb-[4.25rem] pt-1 sm:pb-[4.5rem] sm:pt-2 md:pb-2 md:pt-2"
    >
      <div className="site-footer-card relative isolate overflow-hidden rounded-2xl border border-white/[0.07] bg-[#1b1b1b] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
        {/* Soft amber light behind the signature; quiet enough to stay in the dark palette. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-28 bg-[radial-gradient(ellipse_at_top,rgba(252,211,77,0.11),transparent_70%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
        />

        {/* Layout lives in tailwind.css so it follows the width of the catalog
            panel, not the viewport: the chat column can make the panel narrow
            even on a wide desktop screen. */}
        <div className="site-footer-grid relative px-4 py-5 sm:px-6 sm:py-6">
          {/* Signature is the centrepiece on every panel width. */}
          <div className="site-footer-signature">
            <Signature
              text="Sawyer Schulz"
              fontSize={72}
              color="#fcd34d"
              duration={1.1}
              delay={0.1}
              inView
              className="h-[88px] w-full max-w-[23.25rem] sm:h-[100px]"
            />
          </div>

          {/* Wide panels: brand and copyright on the left. */}
          <div className="site-footer-brand">
            <img
              src="/images/app-icon.svg"
              alt=""
              aria-hidden="true"
              width={32}
              height={32}
              loading="lazy"
              className="h-8 w-8 shrink-0 rounded-[9px] ring-1 ring-inset ring-white/[0.08]"
            />
            <div className="min-w-0">
              <p className="text-[13px] font-semibold leading-tight text-zinc-200">math_class</p>
              <p className="mt-0.5 text-[11px] leading-tight text-zinc-500">
                © {currentYear} math_class
              </p>
            </div>
          </div>

          {/* Narrow panels: copyright and social links share the bottom row.
              Wide panels: these children join the footer grid directly. */}
          <div className="site-footer-bottom">
            <p className="site-footer-copyright-mobile text-[11px] text-zinc-500">
              © {currentYear} math_class
            </p>
            <div className="site-footer-social">
              <NavSns links={socialLinks} />
            </div>
          </div>
        </div>

        {/* Copyright notice and the DMCA link to the site's form. */}
        <p className="relative border-t border-white/[0.06] px-4 py-3 text-center text-[11px] leading-5 text-zinc-500 sm:px-6">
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
      </div>
    </footer>
  );
}
