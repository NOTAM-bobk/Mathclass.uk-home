import * as React from "react";
import { coverMetaLoaded, gameCoverMeta, loadGameCoverMeta } from "@/lib/gameCoverMeta";
import { SITE_VERSION } from "@/lib/changelog";

// The same cover is used by the catalog cards, the recently played row and the
// game of the day banner: the game's own artwork at its largest stored
// resolution, then a generated cover made from the game name, its genre tint
// and its category icon. Every cover is served from ./covers, so a card never
// calls a screenshot service or an external image host at runtime.

export interface CoverGame {
  id: string;
  name: string;
  url: string;
  cover?: boolean;
}

// The hub hosts PolyTrack itself, so its in-game scenery is the cover art.
const LOCAL_GAME_COVERS: Record<string, string> = {
  "polytrack-050": "/0.5.0/images/official_tracks.jpg",
};

/** A generated cover: genre tint, category icon and the game's name. */
function GeneratedCover({
  name,
  accent,
  icon: Icon,
  compact,
}: {
  name: string;
  accent: string;
  icon?: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  compact: boolean;
}) {
  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{
        background: `linear-gradient(160deg, ${accent}2e 0%, #17171a 46%, #0f0f11 100%)`,
      }}
    >
      <span
        aria-hidden="true"
        className="absolute right-[-18%] top-[-28%] rounded-full"
        style={{ width: "76%", aspectRatio: "1", background: `${accent}24` }}
      />
      <span
        aria-hidden="true"
        className="absolute bottom-[-40%] left-[-10%] rounded-full"
        style={{ width: "64%", aspectRatio: "1", background: `${accent}14` }}
      />
      <div
        className={
          compact
            ? "relative flex h-full w-full items-center justify-center"
            : "relative flex h-full w-full flex-col justify-between p-3"
        }
      >
        {Icon &&
          (compact ? (
            <Icon className="h-4 w-4" style={{ color: accent }} />
          ) : (
            <span
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-black/25"
            >
              <Icon className="h-4 w-4" style={{ color: accent }} />
            </span>
          ))}
        {!compact && (
          <span className="line-clamp-2 text-[14px] font-semibold leading-tight text-white">
            {name}
          </span>
        )}
      </div>
    </div>
  );
}

export function GameCoverArt({
  game,
  accent,
  icon,
  compact = false,
  eager = false,
  sizes = compact ? "96px" : "(min-width: 1280px) 22rem, (min-width: 768px) 33vw, 45vw",
}: {
  game: CoverGame;
  accent: string;
  icon?: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  compact?: boolean;
  eager?: boolean;
  sizes?: string;
}) {
  // The state is keyed by the source it belongs to, so changing games starts
  // from a clean slate without an effect that could clobber a cache-fast image.
  const [loadedSource, setLoadedSource] = React.useState("");
  const [failedCover, setFailedCover] = React.useState("");
  const imageRef = React.useRef<HTMLImageElement | null>(null);
  // The cover manifest is fetched after the first paint. Until it arrives the
  // card uses /covers/<id>.webp directly, so all the fetch adds is the srcset
  // variants.
  const [meta, setMeta] = React.useState(() => gameCoverMeta(game.id));
  const [metaReady, setMetaReady] = React.useState(coverMetaLoaded);
  React.useEffect(() => {
    if (coverMetaLoaded()) {
      setMeta(gameCoverMeta(game.id));
      setMetaReady(true);
      return;
    }
    let active = true;
    loadGameCoverMeta().then((map) => {
      if (!active) return;
      setMeta(map[game.id] ?? null);
      setMetaReady(true);
    });
    return () => {
      active = false;
    };
  }, [game.id]);
  // A local cover loads straight away. Other covers wait for the size list so
  // the card asks for the right file once, instead of loading the big cover
  // and then swapping to a smaller one when the list arrives.
  const localCover = LOCAL_GAME_COVERS[game.id] || "";
  const coverUrl =
    localCover ||
    (metaReady
      ? meta?.src || (game.cover ? `/covers/${game.id}.webp?v=${SITE_VERSION}` : "")
      : "");
  const srcSet = meta?.srcset || undefined;
  const showCover = !!coverUrl && failedCover !== coverUrl;
  const activeSource = showCover ? coverUrl : "";
  const loaded = !!activeSource && loadedSource === activeSource;

  // A cover can arrive before React's load handler is attached (memory cache,
  // bfcache, a restored tab), so the element itself is checked a couple of
  // times instead of being polled forever: the live home page has hundreds of
  // lazy covers and none of them should keep a timer alive all visit.
  React.useEffect(() => {
    if (!activeSource || loaded) return;
    let cancelled = false;
    const check = () => {
      if (cancelled) return;
      const image = imageRef.current;
      if (image && image.complete && image.naturalWidth > 0) setLoadedSource(activeSource);
    };
    const timers = [150, 900].map((delay) => window.setTimeout(check, delay));
    return () => {
      cancelled = true;
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [activeSource, loaded]);

  const registerImage = React.useCallback(
    (image: HTMLImageElement | null) => {
      imageRef.current = image;
      // Already decoded from cache when this card mounted.
      if (image && image.complete && image.naturalWidth > 0) setLoadedSource(activeSource);
    },
    [activeSource]
  );

  const imageClass =
    "absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-200 ease-out";

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-[#141416]">
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(120% 120% at 20% 0%, ${accent}40 0%, rgba(18, 18, 22, 0.98) 62%, #0c0c0f 100%)`,
        }}
      />
      {showCover ? (
        <img
          ref={registerImage}
          src={coverUrl}
          srcSet={srcSet}
          sizes={srcSet ? sizes : undefined}
          alt=""
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={eager ? "high" : "low"}
          onLoad={() => setLoadedSource(activeSource)}
          onError={() => setFailedCover(coverUrl)}
          className={`${imageClass} ${loaded ? "opacity-100" : "opacity-0"}`}
        />
      ) : metaReady || !game.cover ? (
        <GeneratedCover name={game.name} accent={accent} icon={icon} compact={compact} />
      ) : null}
    </div>
  );
}
