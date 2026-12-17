import test from "node:test";
import assert from "node:assert/strict";
import {
  GIF_MODERATION_MAX_FRAMES,
  bytesToBase64,
  detectImageKind,
  prepareModerationMedia,
} from "../supabase/functions/polytrack-chat/imageModeration.ts";
import {
  MODERATION_SYSTEM_PROMPT,
  buildModerationRequest,
  moderateMessage,
} from "../supabase/functions/polytrack-chat/moderation.ts";

function encodeLzwLiterals(pixels, minCodeSize) {
  const clearCode = 1 << minCodeSize;
  const endCode = clearCode + 1;
  let codeSize = minCodeSize + 1;
  let nextCode = endCode + 1;
  let bitBuffer = 0;
  let bitCount = 0;
  const out = [];
  const emit = (code) => {
    bitBuffer |= code << bitCount;
    bitCount += codeSize;
    while (bitCount >= 8) {
      out.push(bitBuffer & 255);
      bitBuffer >>>= 8;
      bitCount -= 8;
    }
  };
  emit(clearCode);
  let hasPrevious = false;
  for (const pixel of pixels) {
    emit(pixel);
    if (hasPrevious && nextCode < 4096) {
      nextCode += 1;
      if (nextCode === 1 << codeSize && codeSize < 12) codeSize += 1;
    }
    hasPrevious = true;
  }
  emit(endCode);
  if (bitCount > 0) out.push(bitBuffer & 255);
  return out;
}

// A tiny GIF89a encoder for tests: each frame is one solid palette colour.
// Palette index 0 is red and index 1 is blue.
function makeTestGif(width, height, frameColors) {
  const bytes = [];
  const push = (...values) => bytes.push(...values);
  push(0x47, 0x49, 0x46, 0x38, 0x39, 0x61); // GIF89a
  push(width & 255, width >> 8, height & 255, height >> 8, 0x80, 0, 0);
  push(255, 0, 0, 0, 0, 255);
  for (const color of frameColors) {
    push(0x21, 0xf9, 0x04, 0x00, 0x0a, 0x00, 0x00, 0x00); // GCE
    push(0x2c, 0, 0, 0, 0, width & 255, width >> 8, height & 255, height >> 8, 0);
    push(2);
    const data = encodeLzwLiterals(new Array(width * height).fill(color), 2);
    for (let i = 0; i < data.length; i += 255) {
      const chunk = data.slice(i, i + 255);
      push(chunk.length, ...chunk);
    }
    push(0);
  }
  push(0x3b);
  return new Uint8Array(bytes);
}

function gifImage(gif) {
  return { mimeType: "image/gif", dataBase64: bytesToBase64(gif) };
}

function pngSize(png) {
  return {
    width: (png[16] << 24) | (png[17] << 16) | (png[18] << 8) | png[19],
    height: (png[20] << 24) | (png[21] << 16) | (png[22] << 8) | png[23],
  };
}

async function inflatePng(png) {
  let offset = 8;
  const chunks = [];
  while (offset < png.length) {
    const length = (png[offset] << 24) | (png[offset + 1] << 16) | (png[offset + 2] << 8) | png[offset + 3];
    const type = String.fromCharCode(...png.subarray(offset + 4, offset + 8));
    if (type === "IDAT") chunks.push(png.subarray(offset + 8, offset + 8 + length));
    offset += 12 + length;
  }
  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const joined = new Uint8Array(total);
  let at = 0;
  for (const chunk of chunks) {
    joined.set(chunk, at);
    at += chunk.length;
  }
  const stream = new Blob([joined]).stream().pipeThrough(new DecompressionStream("deflate"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function fromBase64(text) {
  const binary = atob(text);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i);
  return out;
}

function geminiJson(allowed, reason = "") {
  return {
    candidates: [
      {
        finishReason: "STOP",
        content: { parts: [{ text: JSON.stringify({ allowed, reason }) }] },
      },
    ],
  };
}

test("still photos pass through with the real image type", async () => {
  const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);
  const jpegBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2]);
  const preparedPng = await prepareModerationMedia({
    mimeType: "image/png",
    dataBase64: bytesToBase64(pngBytes),
  });
  assert.equal(preparedPng.image.mimeType, "image/png");
  assert.equal(preparedPng.image.dataBase64, bytesToBase64(pngBytes));
  assert.equal(preparedPng.frames, undefined);

  const preparedJpeg = await prepareModerationMedia({
    mimeType: "image/webp",
    dataBase64: bytesToBase64(jpegBytes),
  });
  assert.equal(preparedJpeg.image.mimeType, "image/jpeg");
});

test("unsupported or mislabelled files fail closed", async () => {
  assert.equal(
    await prepareModerationMedia({ mimeType: "image/gif", dataBase64: bytesToBase64(new TextEncoder().encode("not a gif")) }),
    null
  );
  assert.equal(
    await prepareModerationMedia({ mimeType: "image/png", dataBase64: bytesToBase64(new TextEncoder().encode("<html>")) }),
    null
  );
  assert.equal(
    await prepareModerationMedia({ mimeType: "image/gif", dataBase64: bytesToBase64(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) }),
    null
  );
  assert.equal(detectImageKind(new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61])), "gif");
});

test("an animated GIF is sent to Gemini as PNG frames with each frame's colour", async () => {
  const gif = makeTestGif(2, 2, [0, 1]);
  const prepared = await prepareModerationMedia(gifImage(gif));
  assert.equal(prepared.image, undefined);
  assert.equal(prepared.frames.length, 2);
  assert.deepEqual(prepared.gif, { totalFrames: 2, sampledFrames: 2 });

  const signature = [137, 80, 78, 71, 13, 10, 26, 10];
  for (const frame of prepared.frames) {
    assert.equal(frame.mimeType, "image/png");
    const png = fromBase64(frame.dataBase64);
    assert.deepEqual([...png.subarray(0, 8)], signature);
    assert.deepEqual(pngSize(png), { width: 2, height: 2 });
  }

  const first = await inflatePng(fromBase64(prepared.frames[0].dataBase64));
  assert.deepEqual([...first.subarray(1, 4)], [255, 0, 0]);
  const second = await inflatePng(fromBase64(prepared.frames[1].dataBase64));
  assert.deepEqual([...second.subarray(1, 4)], [0, 0, 255]);
});

test("a long animated GIF is sampled across the whole animation", async () => {
  const gif = makeTestGif(1, 1, new Array(20).fill(0));
  const prepared = await prepareModerationMedia(gifImage(gif));
  assert.equal(prepared.frames.length, GIF_MODERATION_MAX_FRAMES);
  assert.deepEqual(prepared.gif, { totalFrames: 20, sampledFrames: GIF_MODERATION_MAX_FRAMES });
});

test("the moderation request includes every GIF frame as an inline PNG", () => {
  const frames = [
    { mimeType: "image/png", dataBase64: "AAAA" },
    { mimeType: "image/png", dataBase64: "BBBB" },
  ];
  const request = buildModerationRequest({
    text: "look at this",
    frames,
    gif: { totalFrames: 12, sampledFrames: 2 },
  });
  const parts = request.contents[0].parts;
  assert.equal(parts.length, 3);
  assert.ok(parts[0].text.includes("Animated GIF") || parts[0].text.includes("animated GIF"));
  assert.ok(parts[0].text.includes("12 frames"));
  assert.equal(parts[1].inlineData.mimeType, "image/png");
  assert.equal(parts[1].inlineData.data, "AAAA");
  assert.equal(parts[2].inlineData.data, "BBBB");
});

test("moderateMessage sends GIF frames and blocks a bad GIF verdict", async () => {
  let body;
  const allowed = await moderateMessage({
    apiKey: "test-key",
    text: "funny cat",
    frames: [{ mimeType: "image/png", dataBase64: "AAAA" }],
    gif: { totalFrames: 4, sampledFrames: 1 },
    fetchImpl: async (_url, init) => {
      body = JSON.parse(init.body);
      return new Response(JSON.stringify(geminiJson(true, "harmless cat")), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    },
  });
  assert.deepEqual(allowed, { allowed: true, reason: "harmless cat" });
  assert.equal(body.contents[0].parts.length, 2);
  assert.equal(body.contents[0].parts[1].inlineData.mimeType, "image/png");

  const blocked = await moderateMessage({
    apiKey: "test-key",
    text: "",
    image: { mimeType: "image/jpeg", dataBase64: "AAAA" },
    fetchImpl: async () =>
      new Response(JSON.stringify(geminiJson(false, "nudity in photo")), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
  });
  assert.deepEqual(blocked, { allowed: false, blocked: true, reason: "nudity in photo" });
});

test("the moderation prompt covers photos and GIF frames", () => {
  const prompt = MODERATION_SYSTEM_PROMPT.toLowerCase();
  for (const term of ["image", "gif", "nudity", "frames", "non-graphic", "do not block an image solely"]) {
    assert.ok(prompt.includes(term), `prompt is missing ${term}`);
  }
});
