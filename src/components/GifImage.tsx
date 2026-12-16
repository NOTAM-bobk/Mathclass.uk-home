import * as React from "react";
import { blobLooksLikeGif, decodeGif, type DecodedGif, type GifFrame } from "@/lib/gifDecoder";

/**
 * Draws a decoded GIF on a canvas, frame by frame. Canvas animation keeps
 * playing on devices that pause animated images inside <img>, such as an
 * iPhone or iPad with "Auto-Play Animated Images" turned off.
 */
export function GifCanvas({
  gif,
  className = "",
  label,
}: {
  gif: DecodedGif;
  className?: string;
  label?: string;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const { width, height, frames } = gif;
    if (!width || !height || frames.length === 0) return;

    let buffer = new Uint8ClampedArray(width * height * 4);
    const image = context.createImageData(width, height);
    let snapshot: Uint8ClampedArray | null = null;
    let pending: GifFrame | null = null;
    let index = 0;
    let elapsed = 0;
    let last = 0;
    let raf = 0;
    let stopped = false;
    let visible = true;
    let observer: IntersectionObserver | null = null;
    let onVisibility: (() => void) | null = null;

    const clearBox = (frame: GifFrame) => {
      const left = Math.max(0, frame.left);
      const right = Math.min(width, frame.left + frame.width);
      const top = Math.max(0, frame.top);
      const bottom = Math.min(height, frame.top + frame.height);
      for (let y = top; y < bottom; y++) {
        buffer.fill(0, (y * width + left) * 4, (y * width + right) * 4);
      }
    };

    const drawFrame = (frame: GifFrame) => {
      // Dispose of the previous frame before painting this one.
      if (pending) {
        if (pending.disposal === 2) clearBox(pending);
        else if (pending.disposal === 3 && snapshot) {
          buffer = snapshot;
          snapshot = null;
        }
        pending = null;
      }
      if (frame.disposal === 3) snapshot = buffer.slice();

      const { left, top, width: frameWidth, height: frameHeight, indices, palette } = frame;
      const transparent = frame.transparentIndex;
      const paletteBytes = palette.length;
      for (let y = 0; y < frameHeight; y++) {
        const destY = top + y;
        if (destY < 0 || destY >= height) continue;
        let src = y * frameWidth;
        let dst = (destY * width + left) * 4;
        for (let x = 0; x < frameWidth; x++, src++, dst += 4) {
          const destX = left + x;
          if (destX < 0 || destX >= width) continue;
          const color = indices[src];
          if (color === transparent) continue;
          const p = color * 3;
          if (p + 2 >= paletteBytes) continue;
          buffer[dst] = palette[p];
          buffer[dst + 1] = palette[p + 1];
          buffer[dst + 2] = palette[p + 2];
          buffer[dst + 3] = 255;
        }
      }
      image.data.set(buffer);
      context.putImageData(image, 0, 0);
      pending = frame;
    };

    const reset = () => {
      buffer.fill(0);
      snapshot = null;
      pending = null;
      index = 0;
    };
    const stop = () => {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    };
    const tick = (now: number) => {
      raf = 0;
      if (stopped || !visible) return;
      if (!last) last = now;
      elapsed += Math.min(now - last, 250);
      last = now;
      let guard = 0;
      while (elapsed >= frames[index].delayMs && guard < 64) {
        guard++;
        elapsed -= frames[index].delayMs;
        index++;
        if (index >= frames.length) reset();
        drawFrame(frames[index]);
      }
      raf = window.requestAnimationFrame(tick);
    };
    const start = () => {
      if (stopped || raf || !visible || document.hidden) return;
      last = 0;
      raf = window.requestAnimationFrame(tick);
    };

    drawFrame(frames[0]);

    if (frames.length > 1) {
      if (typeof IntersectionObserver !== "undefined") {
        // Off-screen GIFs in a long chat log spend no frame time.
        observer = new IntersectionObserver(
          (entries) => {
            visible = entries[entries.length - 1]?.isIntersecting ?? true;
            if (visible) start();
            else stop();
          },
          { rootMargin: "80px" }
        );
        observer.observe(canvas);
      }
      onVisibility = () => {
        if (document.hidden) stop();
        else start();
      };
      document.addEventListener("visibilitychange", onVisibility);
      if (!observer) start();
    }

    return () => {
      stopped = true;
      stop();
      observer?.disconnect();
      if (onVisibility) document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [gif]);

  return (
    <canvas
      ref={canvasRef}
      width={gif.width}
      height={gif.height}
      draggable={false}
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={className}
    />
  );
}

interface GifImageProps {
  src: string;
  /** Tried when src fails to load, as the old <img onError> fallback did. */
  fallbackSrc?: string;
  /** When the bytes are already in memory (the composer preview). */
  blob?: Blob | null;
  alt: string;
  className?: string;
  loading?: "lazy" | "eager";
  draggable?: boolean;
}

/**
 * An <img> that upgrades itself to a canvas player when the file is an animated
 * GIF. The plain image shows at once (and stays for photos), so layout and
 * loading behave as before. The GIF bytes are fetched once the image loads, so
 * lazy images are not fetched or decoded until they come on screen.
 */
export function GifImage({
  src,
  fallbackSrc,
  blob,
  alt,
  className = "",
  loading = "eager",
  draggable,
}: GifImageProps) {
  const [currentSrc, setCurrentSrc] = React.useState(src);
  const [loadedUrl, setLoadedUrl] = React.useState("");
  const [gif, setGif] = React.useState<DecodedGif | null>(null);

  React.useEffect(() => {
    setCurrentSrc(src);
    setLoadedUrl("");
    setGif(null);
  }, [src, blob]);

  // The browser already downloaded the file for the <img>; this read is served
  // from the HTTP cache. Only animated GIFs switch to the canvas player.
  React.useEffect(() => {
    if (blob || !loadedUrl) return;
    let cancelled = false;
    void (async () => {
      try {
        const response = await fetch(loadedUrl, { credentials: "omit" });
        if (!response.ok) return;
        const data = await response.blob();
        if (cancelled || !(await blobLooksLikeGif(data))) return;
        const bytes = new Uint8Array(await data.arrayBuffer());
        if (cancelled) return;
        const decoded = decodeGif(bytes);
        if (!cancelled && decoded && decoded.frames.length > 1) setGif(decoded);
      } catch {
        // A blocked fetch leaves the ordinary image in place.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [blob, loadedUrl]);

  // A GIF picked from the picker is already a blob, so it needs no request.
  React.useEffect(() => {
    if (!blob) return;
    let cancelled = false;
    void (async () => {
      try {
        if (!(await blobLooksLikeGif(blob))) return;
        const bytes = new Uint8Array(await blob.arrayBuffer());
        if (cancelled) return;
        const decoded = decodeGif(bytes);
        if (!cancelled && decoded && decoded.frames.length > 1) setGif(decoded);
      } catch {
        // Leave the plain image in place.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [blob]);

  if (gif) {
    return <GifCanvas gif={gif} className={className} label={alt} />;
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading={loading}
      draggable={draggable}
      onLoad={() => setLoadedUrl(currentSrc)}
      onError={() => {
        if (fallbackSrc && currentSrc !== fallbackSrc) {
          setCurrentSrc(fallbackSrc);
          setLoadedUrl("");
        }
      }}
      className={className}
    />
  );
}
