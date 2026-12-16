// A small GIF87a/GIF89a decoder for the chat's canvas GIF player.
//
// Some devices stop animated GIFs inside <img> elements. For example, an iPhone
// or iPad with "Auto-Play Animated Images" turned off shows only the first frame
// in every browser, and data saver modes can do the same. The chat draws its
// GIFs on a canvas from these frames instead, so the animation keeps running on
// those devices too.
//
// The decoder only turns the file into indexed frames. The component composites
// the frames and plays them, so memory stays small: one byte per pixel per frame
// instead of four.

export interface GifFrame {
  /** Position of the frame box on the logical screen. */
  left: number;
  top: number;
  width: number;
  height: number;
  /** One palette index per pixel, row by row, already de-interlaced. */
  indices: Uint8Array;
  /** RGB triples for this frame (its local table, or the global one). */
  palette: Uint8Array;
  /** Palette index drawn as transparent, or -1 when the frame is opaque. */
  transparentIndex: number;
  /** 0 or 1: keep, 2: clear the frame box, 3: restore what was there before. */
  disposal: number;
  delayMs: number;
}

export interface DecodedGif {
  width: number;
  height: number;
  frames: GifFrame[];
  /** 0 repeats forever. */
  loopCount: number;
}

const MAX_SCREEN_PIXELS = 4096 * 4096;
const MAX_FRAMES = 2000;
const MAX_IMAGE_BYTES = 16 * 1024 * 1024;

/** True when the bytes start with a GIF87a or GIF89a signature. */
export function isGifHeader(bytes: Uint8Array | ArrayBuffer): boolean {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  return (
    view.length >= 6 &&
    view[0] === 0x47 && // G
    view[1] === 0x49 && // I
    view[2] === 0x46 && // F
    view[3] === 0x38 && // 8
    (view[4] === 0x37 || view[4] === 0x39) && // 7 or 9
    view[5] === 0x61 // a
  );
}

/** Checks only the first six bytes of a blob, so non-GIF photos stay cheap. */
export async function blobLooksLikeGif(blob: Blob): Promise<boolean> {
  try {
    return isGifHeader(await blob.slice(0, 6).arrayBuffer());
  } catch {
    return false;
  }
}

function skipSubBlocks(bytes: Uint8Array, start: number): number {
  let pos = start;
  while (pos < bytes.length) {
    const length = bytes[pos++];
    if (length === 0) return pos;
    pos += length;
    if (pos > bytes.length) return -1;
  }
  return -1;
}

function readSubBlocks(bytes: Uint8Array, start: number): { data: Uint8Array; next: number } | null {
  const chunks: Uint8Array[] = [];
  let total = 0;
  let pos = start;
  while (pos < bytes.length) {
    const length = bytes[pos++];
    if (length === 0) {
      const data = new Uint8Array(total);
      let offset = 0;
      for (const chunk of chunks) {
        data.set(chunk, offset);
        offset += chunk.length;
      }
      return { data, next: pos };
    }
    if (pos + length > bytes.length) return null;
    total += length;
    if (total > MAX_IMAGE_BYTES) return null;
    chunks.push(bytes.subarray(pos, pos + length));
    pos += length;
  }
  return null;
}

/**
 * Decompresses GIF LZW data into palette indices. A truncated or corrupted
 * stream returns what it decoded so far instead of throwing.
 */
export function lzwDecode(data: Uint8Array, minCodeSize: number, pixelCount: number): Uint8Array {
  const out = new Uint8Array(pixelCount);
  if (pixelCount <= 0) return out;

  const minCode = minCodeSize < 2 ? 2 : minCodeSize > 8 ? 8 : minCodeSize;
  const clearCode = 1 << minCode;
  const endCode = clearCode + 1;
  const prefix = new Int16Array(4096);
  const suffix = new Uint8Array(4096);
  const stack = new Uint8Array(4096);

  // Codes below clearCode are single palette entries.
  for (let i = 0; i < clearCode; i++) {
    prefix[i] = -1;
    suffix[i] = i;
  }

  let codeSize = minCode + 1;
  let codeMask = (1 << codeSize) - 1;
  let nextCode = endCode + 1;
  let previous = -1;
  let first = 0;
  let bitBuffer = 0;
  let bitCount = 0;
  let pos = 0;
  let written = 0;

  while (written < pixelCount) {
    while (bitCount < codeSize) {
      if (pos >= data.length) return out;
      bitBuffer |= data[pos++] << bitCount;
      bitCount += 8;
    }
    const code = bitBuffer & codeMask;
    bitBuffer >>>= codeSize;
    bitCount -= codeSize;

    if (code === clearCode) {
      codeSize = minCode + 1;
      codeMask = (1 << codeSize) - 1;
      nextCode = endCode + 1;
      previous = -1;
      continue;
    }
    if (code === endCode) break;

    if (previous === -1) {
      // The first code after a clear is always a literal.
      if (code >= clearCode) break;
      out[written++] = code;
      previous = code;
      first = code;
      continue;
    }

    let current = code;
    let top = 0;
    // A code that is not in the table yet is the "KwKwK" case: the previous
    // string followed by its own first character.
    if (current >= nextCode) {
      if (current > nextCode || nextCode >= 4096) break;
      stack[top++] = first;
      current = previous;
    }
    while (current >= clearCode) {
      const parent = prefix[current];
      if (parent < 0) break;
      stack[top++] = suffix[current];
      if (top >= stack.length) {
        current = -1;
        break;
      }
      current = parent;
    }
    if (current < 0) break;
    first = current;
    stack[top++] = first;
    while (top > 0 && written < pixelCount) out[written++] = stack[--top];

    if (nextCode < 4096) {
      prefix[nextCode] = previous;
      suffix[nextCode] = first;
      nextCode++;
      if (nextCode === 1 << codeSize && codeSize < 12) {
        codeSize++;
        codeMask = (1 << codeSize) - 1;
      }
    }
    previous = code;
  }

  return out;
}

/** Puts an interlaced frame back into normal top-to-bottom row order. */
function deinterlace(source: Uint8Array, width: number, height: number): Uint8Array {
  const out = new Uint8Array(width * height);
  const starts = [0, 4, 2, 1];
  const steps = [8, 8, 4, 2];
  let sourceRow = 0;
  for (let pass = 0; pass < 4; pass++) {
    for (let y = starts[pass]; y < height; y += steps[pass]) {
      if (sourceRow >= height) break;
      out.set(source.subarray(sourceRow * width, (sourceRow + 1) * width), y * width);
      sourceRow++;
    }
  }
  return out;
}

/** Decodes a GIF file into its frames, or returns null when it is not a GIF. */
export function decodeGif(input: Uint8Array | ArrayBuffer): DecodedGif | null {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  if (!isGifHeader(bytes) || bytes.length < 13) return null;

  const width = bytes[6] | (bytes[7] << 8);
  const height = bytes[8] | (bytes[9] << 8);
  if (!width || !height || width * height > MAX_SCREEN_PIXELS) return null;

  const packed = bytes[10];
  let pos = 13;
  let globalPalette: Uint8Array | null = null;
  if (packed & 0x80) {
    const colorCount = 1 << ((packed & 0x07) + 1);
    const byteCount = colorCount * 3;
    if (pos + byteCount > bytes.length) return null;
    globalPalette = bytes.slice(pos, pos + byteCount);
    pos += byteCount;
  }

  const frames: GifFrame[] = [];
  let loopCount = 0;
  let control: { disposal: number; delay: number; transparent: number } | null = null;

  while (pos < bytes.length) {
    const block = bytes[pos++];
    if (block === 0x3b) break;

    if (block === 0x21) {
      if (pos >= bytes.length) break;
      const label = bytes[pos++];
      if (label === 0xf9) {
        // Graphic Control Extension: disposal, delay and transparency for the
        // image block that follows.
        if (pos >= bytes.length) break;
        const blockSize = bytes[pos++];
        if (blockSize >= 4 && pos + blockSize <= bytes.length) {
          const flags = bytes[pos];
          const delay = bytes[pos + 1] | (bytes[pos + 2] << 8);
          control = {
            disposal: (flags >> 2) & 0x07,
            delay,
            transparent: flags & 0x01 ? bytes[pos + 3] : -1,
          };
        }
        pos += blockSize;
        if (pos < bytes.length && bytes[pos] === 0) pos++;
        else {
          const next = skipSubBlocks(bytes, pos);
          if (next < 0) break;
          pos = next;
        }
      } else if (label === 0xff) {
        // Application Extension: NETSCAPE2.0 carries the loop count.
        if (pos >= bytes.length) break;
        const blockSize = bytes[pos++];
        if (pos + blockSize > bytes.length) break;
        let name = "";
        for (let i = 0; i < Math.min(blockSize, 11); i++) name += String.fromCharCode(bytes[pos + i]);
        pos += blockSize;
        const sub = readSubBlocks(bytes, pos);
        if (!sub) break;
        if (
          (name.startsWith("NETSCAPE") || name.startsWith("ANIMEXTS")) &&
          sub.data.length >= 3 &&
          sub.data[0] === 1
        ) {
          loopCount = sub.data[1] | (sub.data[2] << 8);
        }
        pos = sub.next;
      } else {
        const next = skipSubBlocks(bytes, pos);
        if (next < 0) break;
        pos = next;
      }
      continue;
    }

    if (block === 0x2c) {
      if (pos + 9 > bytes.length) break;
      const left = bytes[pos] | (bytes[pos + 1] << 8);
      const top = bytes[pos + 2] | (bytes[pos + 3] << 8);
      const frameWidth = bytes[pos + 4] | (bytes[pos + 5] << 8);
      const frameHeight = bytes[pos + 6] | (bytes[pos + 7] << 8);
      const imagePacked = bytes[pos + 8];
      pos += 9;

      let palette = globalPalette;
      if (imagePacked & 0x80) {
        const colorCount = 1 << ((imagePacked & 0x07) + 1);
        const byteCount = colorCount * 3;
        if (pos + byteCount > bytes.length) break;
        palette = bytes.slice(pos, pos + byteCount);
        pos += byteCount;
      }
      if (pos >= bytes.length) break;
      const minCodeSize = bytes[pos++];
      const sub = readSubBlocks(bytes, pos);
      if (!sub) break;
      pos = sub.next;

      const current = control;
      control = null;
      if (!palette || frameWidth <= 0 || frameHeight <= 0) continue;
      if (frameWidth * frameHeight > MAX_SCREEN_PIXELS) continue;

      const raw = lzwDecode(sub.data, minCodeSize, frameWidth * frameHeight);
      const indices = imagePacked & 0x40 ? deinterlace(raw, frameWidth, frameHeight) : raw;
      const delay = current?.delay ?? 0;
      frames.push({
        left,
        top,
        width: frameWidth,
        height: frameHeight,
        indices,
        palette,
        transparentIndex: current?.transparent ?? -1,
        disposal: current?.disposal ?? 0,
        // Browsers show a delay of 0 or 1 centiseconds for 10 centiseconds.
        delayMs: delay <= 1 ? 100 : delay * 10,
      });
      if (frames.length >= MAX_FRAMES) break;
      continue;
    }

    // An unknown block byte means the rest of the file cannot be trusted.
    break;
  }

  if (frames.length === 0) return null;
  return { width, height, frames, loopCount };
}
