// Prepares chat photos and GIFs for the Gemini moderation check.
//
// Gemini accepts PNG, JPEG and WebP pictures, but not GIF. An animated GIF is
// decoded here, composed frame by frame and sent as up to eight PNG frames
// sampled across the whole animation, so the AI judges the animation and not
// only a broken GIF upload or its first frame.

import { decodeGif, isGifHeader, type DecodedGif } from "./gifDecoder.ts";
import type { ModerationImage } from "./moderation.ts";

export const GIF_MODERATION_MAX_FRAMES = 8;
export const GIF_MODERATION_MAX_EDGE = 480;

export interface GifFrameInfo {
  totalFrames: number;
  sampledFrames: number;
}

export interface PreparedModerationMedia {
  /** A still image, passed through as PNG, JPEG or WebP. */
  image?: ModerationImage;
  /** Sampled frames of an animated GIF, each encoded as a PNG. */
  frames?: ModerationImage[];
  gif?: GifFrameInfo;
}

export function bytesToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

function base64ToBytes(value: string): Uint8Array {
  const clean = String(value || "").replace(/\s+/g, "");
  if (!clean || clean.length % 4 === 1 || !/^[A-Za-z0-9+/]+={0,2}$/.test(clean)) {
    return new Uint8Array(0);
  }
  try {
    const binary = atob(clean);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i);
    return out;
  } catch {
    return new Uint8Array(0);
  }
}

export type ImageKind = "gif" | "png" | "jpeg" | "webp" | null;

/** Detects the real image format from the file bytes, not the claimed type. */
export function detectImageKind(bytes: Uint8Array): ImageKind {
  if (!bytes || bytes.length < 3) return null;
  if (isGifHeader(bytes)) return "gif";
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "png";
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "webp";
  }
  return null;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function uint32(value: number): Uint8Array {
  return new Uint8Array([(value >>> 24) & 255, (value >>> 16) & 255, (value >>> 8) & 255, value & 255]);
}

function concatBytes(chunks: Uint8Array[]): Uint8Array {
  let total = 0;
  for (const chunk of chunks) total += chunk.length;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const typeBytes = new Uint8Array([
    type.charCodeAt(0),
    type.charCodeAt(1),
    type.charCodeAt(2),
    type.charCodeAt(3),
  ]);
  const body = concatBytes([typeBytes, data]);
  return concatBytes([uint32(data.length), body, uint32(crc32(body))]);
}

async function zlibCompress(bytes: Uint8Array): Promise<Uint8Array> {
  const input = new Blob([bytes]);
  const stream = input.stream().pipeThrough(new CompressionStream("deflate"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** Encodes a packed 8-bit RGB buffer as a PNG picture. */
export async function encodeRgbPng(
  width: number,
  height: number,
  rgb: Uint8Array
): Promise<Uint8Array> {
  const stride = width * 3;
  const raw = new Uint8Array((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0;
    raw.set(rgb.subarray(y * stride, (y + 1) * stride), rowStart + 1);
  }
  const ihdr = concatBytes([uint32(width), uint32(height), new Uint8Array([8, 2, 0, 0, 0])]);
  const idat = await zlibCompress(raw);
  return concatBytes([
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", idat),
    pngChunk("IEND", new Uint8Array(0)),
  ]);
}

function sampleFrameIndices(total: number, max: number): number[] {
  if (total <= max) return Array.from({ length: total }, (_, index) => index);
  const picked = new Set<number>();
  for (let i = 0; i < max; i += 1) {
    picked.add(Math.round((i * (total - 1)) / (max - 1)));
  }
  return [...picked].sort((a, b) => a - b);
}

function downscaleRgb(
  rgb: Uint8Array,
  width: number,
  height: number,
  maxEdge: number
): { width: number; height: number; rgb: Uint8Array } {
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  const outWidth = Math.max(1, Math.round(width * scale));
  const outHeight = Math.max(1, Math.round(height * scale));
  if (outWidth === width && outHeight === height) return { width, height, rgb };
  const out = new Uint8Array(outWidth * outHeight * 3);
  for (let y = 0; y < outHeight; y += 1) {
    const srcY = Math.min(height - 1, Math.floor(((y + 0.5) * height) / outHeight));
    for (let x = 0; x < outWidth; x += 1) {
      const srcX = Math.min(width - 1, Math.floor(((x + 0.5) * width) / outWidth));
      const src = (srcY * width + srcX) * 3;
      const dst = (y * outWidth + x) * 3;
      out[dst] = rgb[src];
      out[dst + 1] = rgb[src + 1];
      out[dst + 2] = rgb[src + 2];
    }
  }
  return { width: outWidth, height: outHeight, rgb: out };
}

/** Turns a decoded GIF into a few PNG frames that Gemini can look at. */
export async function gifFramesToModerationImages(
  gif: DecodedGif,
  maxFrames = GIF_MODERATION_MAX_FRAMES,
  maxEdge = GIF_MODERATION_MAX_EDGE
): Promise<ModerationImage[]> {
  const { width, height, frames } = gif;
  const total = frames.length;
  const wanted = new Set(sampleFrameIndices(total, Math.max(1, maxFrames)));
  const canvas = new Uint8Array(width * height * 3).fill(255);
  const images: ModerationImage[] = [];

  for (let index = 0; index < total; index += 1) {
    const frame = frames[index];
    const before = frame.disposal === 3 ? canvas.slice() : null;

    const palette = frame.palette;
    for (let y = 0; y < frame.height; y += 1) {
      const destY = frame.top + y;
      if (destY < 0 || destY >= height) continue;
      for (let x = 0; x < frame.width; x += 1) {
        const destX = frame.left + x;
        if (destX < 0 || destX >= width) continue;
        const color = frame.indices[y * frame.width + x];
        if (color === frame.transparentIndex) continue;
        const paletteOffset = color * 3;
        if (paletteOffset + 2 >= palette.length) continue;
        const dest = (destY * width + destX) * 3;
        canvas[dest] = palette[paletteOffset];
        canvas[dest + 1] = palette[paletteOffset + 1];
        canvas[dest + 2] = palette[paletteOffset + 2];
      }
    }

    if (wanted.has(index)) {
      const scaled = downscaleRgb(canvas, width, height, maxEdge);
      const png = await encodeRgbPng(scaled.width, scaled.height, scaled.rgb);
      images.push({ mimeType: "image/png", dataBase64: bytesToBase64(png) });
    }

    if (frame.disposal === 2) {
      for (let y = 0; y < frame.height; y += 1) {
        const destY = frame.top + y;
        if (destY < 0 || destY >= height) continue;
        for (let x = 0; x < frame.width; x += 1) {
          const destX = frame.left + x;
          if (destX < 0 || destX >= width) continue;
          const dest = (destY * width + destX) * 3;
          canvas[dest] = 255;
          canvas[dest + 1] = 255;
          canvas[dest + 2] = 255;
        }
      }
    } else if (frame.disposal === 3 && before) {
      canvas.set(before);
    }
  }

  return images;
}

/**
 * Checks the stored photo and returns it as either a still image or GIF frames
 * for Gemini. Returns null when the bytes are not a supported picture or the
 * GIF cannot be decoded, so the caller can fail closed.
 */
export async function prepareModerationMedia(
  image: ModerationImage | null | undefined
): Promise<PreparedModerationMedia | null> {
  if (!image) return null;
  const bytes = base64ToBytes(image.dataBase64);
  const kind = detectImageKind(bytes);
  if (!kind) return null;

  const declared = String(image.mimeType || "").toLowerCase().split(";")[0].trim();
  if (kind !== "gif") {
    // A file that claims to be a GIF but is not one is refused, not guessed at.
    if (declared === "image/gif") return null;
    return {
      image: {
        mimeType: `image/${kind}`,
        dataBase64: bytesToBase64(bytes),
      },
    };
  }

  const decoded = decodeGif(bytes);
  if (!decoded || decoded.frames.length === 0) return null;
  const frames = await gifFramesToModerationImages(decoded);
  if (frames.length === 0) return null;
  return {
    frames,
    gif: { totalFrames: decoded.frames.length, sampledFrames: frames.length },
  };
}
