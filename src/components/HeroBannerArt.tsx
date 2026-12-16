import * as React from "react";

// The animated art that fills the hero banner. The backdrop is CSS geometry
// (orbits, motes, glow) and the framed picture is one inline SVG game scene.
// Both keep moving with transform and opacity only, so the banner costs almost
// nothing to animate, and every loop stops for reduced-motion visitors.

function accentChannels(accent: string) {
  const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(accent.trim());
  if (!match) return "124, 92, 255";
  return `${parseInt(match[1], 16)}, ${parseInt(match[2], 16)}, ${parseInt(match[3], 16)}`;
}

function accentRgba(accent: string, alpha: number) {
  return `rgba(${accentChannels(accent)}, ${alpha})`;
}

function accentStyle(accent: string): React.CSSProperties {
  return {
    "--hb-accent": accent,
    "--hb-accent-rgb": accentChannels(accent),
  } as React.CSSProperties;
}

const MOTES = [
  { left: "7%", bottom: "9%", size: 3, duration: "10s", delay: "-3s" },
  { left: "15%", bottom: "22%", size: 2, duration: "12s", delay: "-8s" },
  { left: "24%", bottom: "6%", size: 2, duration: "9s", delay: "-1s" },
  { left: "33%", bottom: "28%", size: 3, duration: "13s", delay: "-6s" },
  { left: "42%", bottom: "12%", size: 2, duration: "11s", delay: "-9s" },
  { left: "51%", bottom: "20%", size: 4, duration: "14s", delay: "-4s" },
  { left: "58%", bottom: "8%", size: 2, duration: "10s", delay: "-7s" },
  { left: "65%", bottom: "30%", size: 3, duration: "12s", delay: "-2s" },
  { left: "73%", bottom: "14%", size: 2, duration: "9s", delay: "-5s" },
  { left: "81%", bottom: "24%", size: 3, duration: "13s", delay: "-10s" },
  { left: "88%", bottom: "9%", size: 2, duration: "11s", delay: "-6s" },
  { left: "94%", bottom: "26%", size: 3, duration: "10s", delay: "-1s" },
];

const STARS = [
  { x: 18, y: 20, tone: "#ffffff", delay: "0s" },
  { x: 40, y: 46, tone: "gold", delay: "-1.2s" },
  { x: 62, y: 14, tone: "#ffffff", delay: "-2.1s" },
  { x: 86, y: 34, tone: "#ffffff", delay: "-0.6s" },
  { x: 110, y: 58, tone: "gold", delay: "-2.7s" },
  { x: 132, y: 22, tone: "#ffffff", delay: "-1.7s" },
  { x: 160, y: 42, tone: "#ffffff", delay: "-0.3s" },
  { x: 188, y: 16, tone: "gold", delay: "-2.4s" },
  { x: 208, y: 62, tone: "#ffffff", delay: "-1.1s" },
  { x: 230, y: 28, tone: "#ffffff", delay: "-1.9s" },
  { x: 284, y: 18, tone: "#ffffff", delay: "-0.9s" },
  { x: 304, y: 74, tone: "gold", delay: "-2.2s" },
];

const CITY_BUILDINGS = [
  { x: 0, w: 24, top: 104, shade: 0 },
  { x: 28, w: 16, top: 118, shade: 1 },
  { x: 48, w: 26, top: 92, shade: 0 },
  { x: 78, w: 16, top: 112, shade: 2 },
  { x: 98, w: 28, top: 84, shade: 0 },
  { x: 130, w: 18, top: 108, shade: 1 },
  { x: 152, w: 26, top: 98, shade: 0 },
  { x: 182, w: 16, top: 120, shade: 2 },
  { x: 202, w: 26, top: 90, shade: 0 },
  { x: 232, w: 18, top: 106, shade: 1 },
  { x: 254, w: 26, top: 100, shade: 0 },
  { x: 284, w: 16, top: 114, shade: 2 },
  { x: 304, w: 16, top: 96, shade: 0 },
] as const;

const CITY_SHADES = ["#1a1042", "#211650", "#261b5d"] as const;

function CityTile({ accent, offset = 0 }: { accent: string; offset?: number }) {
  return (
    <g transform={offset ? `translate(${offset} 0)` : undefined}>
      {CITY_BUILDINGS.map((building, buildingIndex) => {
        const rows = Math.max(1, Math.floor((142 - building.top - 8) / 11));
        const columns =
          building.w >= 22
            ? [building.x + 5, building.x + building.w - 7]
            : [building.x + Math.round((building.w - 2) / 2)];
        return (
          <g key={`${offset}-${building.x}`}>
            <rect
              x={building.x}
              y={building.top}
              width={building.w}
              height={150 - building.top}
              fill={CITY_SHADES[building.shade]}
            />
            {buildingIndex % 4 === 0 && (
              <rect x={building.x + 4} y={building.top - 3} width={3} height={3} fill={CITY_SHADES[building.shade]} />
            )}
            {Array.from({ length: rows }).flatMap((_, row) =>
              columns.map((column, columnIndex) => {
                const lit = (row * 3 + columnIndex + buildingIndex) % 4 !== 0;
                return (
                  <rect
                    key={`${row}-${columnIndex}`}
                    x={column}
                    y={building.top + 8 + row * 11}
                    width={2}
                    height={3}
                    fill={(row + buildingIndex) % 3 === 0 ? "#fcd34d" : accent}
                    opacity={lit ? 0.62 : 0.18}
                    className={(row + columnIndex + buildingIndex) % 5 === 0 ? "hero-scene-window" : undefined}
                    style={{ animationDelay: `${-((row + buildingIndex) % 6)}s` }}
                  />
                );
              })
            )}
          </g>
        );
      })}
    </g>
  );
}

function PixelCoin({
  x,
  y,
  pickup,
  delay,
}: {
  x: number;
  y: number;
  pickup: "one" | "two";
  delay: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="hero-scene-coin-bob" style={{ animationDelay: delay }}>
        <g className={`hero-scene-coin hero-scene-coin--${pickup}`}>
          <circle r="7.5" fill="#fbbf24" opacity="0.16" />
          <rect x="-2" y="-6" width="4" height="12" fill="#f59e0b" />
          <rect x="-4" y="-4" width="8" height="8" fill="#fbbf24" />
          <rect x="-1" y="-3" width="2" height="6" fill="#fef08a" />
          <rect x="-4" y="-4" width="2" height="2" fill="#fde68a" />
        </g>
      </g>
    </g>
  );
}

function PixelCrate({
  x,
  y,
  width,
  height,
  accent,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  accent: string;
}) {
  return (
    <g>
      <rect x={x - 2} y={y - 2} width={width + 4} height={height + 4} fill="rgba(0, 0, 0, 0.28)" />
      <rect x={x} y={y} width={width} height={height} fill="#1d1242" />
      <rect x={x} y={y} width={width} height={2} fill={accent} />
      <rect x={x} y={y + height - 2} width={width} height={2} fill="#120b2d" />
      <rect x={x} y={y} width="2" height={height} fill="#2c1b61" />
      <rect x={x + width - 2} y={y} width="2" height={height} fill="#120b2d" />
      <rect x={x + 4} y={y + 6} width="3" height="3" fill={accentRgba(accent, 0.75)} />
      <rect x={x + width - 7} y={y + height - 8} width="3" height="3" fill={accentRgba(accent, 0.5)} />
    </g>
  );
}

/**
 * The looping pixel-art game scene. `ambient` drops the CRT glass so the
 * same art can sit behind the copy on phones.
 */
export function HeroScene({
  accent,
  ambient = false,
  className = "",
}: {
  accent: string;
  ambient?: boolean;
  className?: string;
}) {
  const rawId = React.useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const skyId = `hero-sky-${uid}`;
  const groundId = `hero-ground-${uid}`;
  const moonId = `hero-moon-${uid}`;
  const gold = "#fbbf24";

  return (
    <div
      aria-hidden="true"
      style={accentStyle(accent)}
      className={`hero-scene ${ambient ? "hero-scene--ambient" : ""} ${className}`}
    >
      <svg
        viewBox="0 0 320 200"
        preserveAspectRatio="xMidYMid slice"
        shapeRendering="crispEdges"
        className="hero-scene-svg"
        focusable="false"
      >
        <defs>
          <radialGradient id={skyId} cx="78%" cy="18%" r="96%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.62" />
            <stop offset="34%" stopColor="#321b6f" stopOpacity="0.95" />
            <stop offset="68%" stopColor="#1b1147" />
            <stop offset="100%" stopColor="#0f0a28" />
          </radialGradient>
          <linearGradient id={groundId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#241651" />
            <stop offset="100%" stopColor="#0c0822" />
          </linearGradient>
          <radialGradient id={moonId} cx="35%" cy="30%" r="80%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="48%" stopColor="#e9ddff" />
            <stop offset="100%" stopColor={accent} />
          </radialGradient>
        </defs>

        {/* Night sky and the big ringed moon. */}
        <rect width="320" height="200" fill={`url(#${skyId})`} />
        <circle cx="258" cy="54" r="34" fill={accentRgba(accent, 0.16)} />
        <ellipse
          cx="258"
          cy="54"
          rx="43"
          ry="13"
          fill="none"
          stroke={accentRgba(accent, 0.65)}
          strokeWidth="2"
          transform="rotate(-18 258 54)"
        />
        <circle cx="258" cy="54" r="22" fill={`url(#${moonId})`} />
        <circle cx="250" cy="48" r="4" fill={accentRgba(accent, 0.35)} />
        <circle cx="265" cy="60" r="2.5" fill={accentRgba(accent, 0.4)} />
        <circle cx="263" cy="44" r="1.5" fill={accentRgba(accent, 0.3)} />

        {/* Twinkling pixel stars. */}
        {STARS.map((star) => {
          const fill = star.tone === "gold" ? gold : star.tone;
          return (
            <g
              key={`${star.x}-${star.y}`}
              fill={fill}
              opacity="0.8"
              className="hero-scene-star"
              style={{ animationDelay: star.delay }}
            >
              <rect x={star.x - 1} y={star.y - 3} width="2" height="6" />
              <rect x={star.x - 3} y={star.y - 1} width="6" height="2" />
              <rect x={star.x - 1} y={star.y - 1} width="2" height="2" fill="#ffffff" />
            </g>
          );
        })}

        {/* Far city sliding past behind the action. */}
        <g className="hero-scene-city">
          <CityTile accent={accent} />
          <CityTile accent={accent} offset={320} />
        </g>

        {/* Ground plane. */}
        <rect x="0" y="148" width="320" height="52" fill={`url(#${groundId})`} />
        <rect x="0" y="148" width="320" height="3" fill={accent} />
        <rect x="0" y="148" width="320" height="1" fill="#ffffff" opacity="0.45" />
        <rect x="0" y="154" width="320" height="1" fill="#ffffff" opacity="0.06" />
        <g opacity="0.18" fill={accent}>
          <rect x="18" y="164" width="2" height="2" />
          <rect x="86" y="188" width="2" height="2" />
          <rect x="142" y="170" width="2" height="2" />
          <rect x="214" y="190" width="2" height="2" />
          <rect x="286" y="166" width="2" height="2" />
        </g>
        <g className="hero-scene-road">
          <g fill="#ffffff" opacity="0.16">
            <rect x="8" y="178" width="18" height="2" />
            <rect x="46" y="170" width="7" height="2" />
            <rect x="78" y="186" width="12" height="2" />
            <rect x="118" y="174" width="16" height="2" />
            <rect x="160" y="184" width="8" height="2" />
            <rect x="190" y="170" width="18" height="2" />
            <rect x="234" y="188" width="10" height="2" />
            <rect x="262" y="176" width="15" height="2" />
            <rect x="300" y="168" width="7" height="2" />
          </g>
          <g fill="#ffffff" opacity="0.16" transform="translate(320 0)">
            <rect x="8" y="178" width="18" height="2" />
            <rect x="46" y="170" width="7" height="2" />
            <rect x="78" y="186" width="12" height="2" />
            <rect x="118" y="174" width="16" height="2" />
            <rect x="160" y="184" width="8" height="2" />
            <rect x="190" y="170" width="18" height="2" />
            <rect x="234" y="188" width="10" height="2" />
            <rect x="262" y="176" width="15" height="2" />
            <rect x="300" y="168" width="7" height="2" />
          </g>
        </g>

        {/* Crates the runner hops over. */}
        <PixelCrate x={145} y={132} width={16} height={16} accent={accent} />
        <PixelCrate x={221} y={128} width={16} height={20} accent={accent} />

        {/* Two arcs of coins, one over each jump. */}
        <PixelCoin x={137} y={100} pickup="one" delay="0s" />
        <PixelCoin x={153} y={92} pickup="one" delay="-0.5s" />
        <PixelCoin x={169} y={100} pickup="one" delay="-1s" />
        <PixelCoin x={213} y={100} pickup="two" delay="-0.3s" />
        <PixelCoin x={229} y={92} pickup="two" delay="-0.8s" />
        <PixelCoin x={245} y={100} pickup="two" delay="-1.3s" />

        {/* The runner. Outer group holds the ground line, the inner groups run
            across the stage and hop on a matching 5.6 s loop. */}
        <g transform="translate(68 148)">
          <g className="hero-scene-runner-x">
            <rect x="-8" y="0" width="16" height="2" fill="#000000" opacity="0.4" />
            <g className="hero-scene-runner-jump">
              <g className="hero-scene-scarf">
                <rect x="-14" y="-19" width="8" height="2" fill="#fbbf24" />
                <rect x="-12" y="-17" width="6" height="2" fill="#f59e0b" />
              </g>
              <g className="hero-scene-leg-b">
                <rect x="1" y="-8" width="3" height="8" fill="#4338ca" />
                <rect x="1" y="-2" width="5" height="2" fill="#67e8f9" />
              </g>
              <g className="hero-scene-leg-a">
                <rect x="-4" y="-8" width="3" height="8" fill="#4338ca" />
                <rect x="-6" y="-2" width="5" height="2" fill="#67e8f9" />
              </g>
              <rect x="-6" y="-17" width="12" height="9" fill="#ede9fe" />
              <rect x="-6" y="-13" width="12" height="2" fill={accent} />
              <rect x="-6" y="-9" width="12" height="1" fill="#4338ca" />
              <rect x="-7" y="-16" width="2" height="6" fill="#c4b5fd" />
              <g className="hero-scene-arm">
                <rect x="4" y="-16" width="3" height="7" fill="#ddd6fe" />
                <rect x="4" y="-10" width="3" height="2" fill="#fbcfe8" />
              </g>
              <rect x="-7" y="-26" width="2" height="5" fill={accent} />
              <rect x="-6" y="-29" width="12" height="3" fill={accent} />
              <rect x="-6" y="-28" width="12" height="11" fill="#f5f3ff" />
              <rect x="1" y="-24" width="4" height="2" fill="#1e1b4b" />
              <rect x="1" y="-25" width="3" height="1" fill="#a5b4fc" />
              <rect x="-4" y="-22" width="2" height="2" fill="#fda4af" />
              <rect x="4" y="-28" width="2" height="2" fill="#ffffff" opacity="0.8" />
            </g>
          </g>
        </g>
      </svg>

      {!ambient && (
        <>
          <div className="hero-scene-shoot" />
          <div className="hero-scene-sheen" />
          <div className="hero-scene-scanlines" />
          <div className="hero-scene-vignette" />
        </>
      )}
    </div>
  );
}

/** The glowing, moving background that sits behind the hero copy. */
export function HeroBannerBackdrop({ accent }: { accent: string }) {
  return (
    <div
      aria-hidden="true"
      style={accentStyle(accent)}
      className="hero-banner-backdrop pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="hero-banner-glow" />
      <div className="hero-banner-dots" />
      <div className="hero-banner-orbit-wrap">
        <div className="hero-banner-orbit-core" />
        <div className="hero-banner-orbit hero-banner-orbit--outer">
          <span />
        </div>
        <div className="hero-banner-orbit hero-banner-orbit--inner">
          <span />
        </div>
      </div>
      <div className="hero-banner-floor" />
      <div className="hero-banner-scrim" />
      <div className="hero-banner-motes">
        {MOTES.map((mote, index) => (
          <span
            key={index}
            className="hero-banner-mote"
            style={
              {
                left: mote.left,
                bottom: mote.bottom,
                "--mote-size": `${mote.size}px`,
                "--mote-duration": mote.duration,
                "--mote-delay": mote.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
