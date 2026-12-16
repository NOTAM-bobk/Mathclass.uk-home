import test from "node:test";
import assert from "node:assert/strict";
import { blobLooksLikeGif, decodeGif, isGifHeader, lzwDecode } from "./gifDecoder";

const hex = (value: string) => Uint8Array.from(Buffer.from(value, "hex"));

// A hand-built GIF89a: 2x2 screen, 4-colour global palette, NETSCAPE loop 0.
// Frame 1 is a full 2x2 frame with transparent index 3, disposal 2 and a 5cs
// delay. Frame 2 is a 1x1 frame at (1,1) with its own 2-colour palette,
// disposal 1 and a 0 delay.
const TWO_FRAMES = hex(
  "47494638396102000200810000000000ff000000ff000000ff" +
    "21ff0b4e45545343415045322e300301000000" +
    "21f9040905000300" +
    "2c000000000200020000020344160500" +
    "21f9040400000000" +
    "2c010001000100010080ffff0000ffff02024c0100" +
    "3b"
);

// A 1x4 GIF whose single frame is interlaced. The rows are stored in the order
// 1, 2, 3, 0 and must land on screen rows 1, 3, 2, 0.
const INTERLACED = hex(
  "47494638396101000400810000000000ff000000ff000000ff" +
    "21f904000a000000" +
    "2c00000000010004004002038c060500" +
    "3b"
);

test("decodeGif reads frames, palettes, transparency, delays and looping", () => {
  const gif = decodeGif(TWO_FRAMES);
  assert.ok(gif);
  assert.equal(gif.width, 2);
  assert.equal(gif.height, 2);
  assert.equal(gif.loopCount, 0);
  assert.equal(gif.frames.length, 2);

  const [first, second] = gif.frames;
  assert.deepEqual([...first.indices], [0, 1, 3, 1]);
  assert.equal(first.transparentIndex, 3);
  assert.equal(first.disposal, 2);
  assert.equal(first.delayMs, 50);
  assert.equal(first.palette.length, 12);
  assert.deepEqual([...first.palette.slice(3, 6)], [255, 0, 0]);

  assert.deepEqual([second.left, second.top, second.width, second.height], [1, 1, 1, 1]);
  assert.deepEqual([...second.indices], [1]);
  assert.equal(second.palette.length, 6);
  assert.deepEqual([...second.palette], [255, 255, 0, 0, 255, 255]);
  assert.equal(second.transparentIndex, -1);
  assert.equal(second.disposal, 1);
  // A delay of 0 is shown for 100ms, like a browser does.
  assert.equal(second.delayMs, 100);
});

test("decodeGif puts interlaced rows back in order", () => {
  const gif = decodeGif(INTERLACED);
  assert.ok(gif);
  assert.equal(gif.frames.length, 1);
  assert.deepEqual([...gif.frames[0].indices], [1, 3, 2, 0]);
  assert.equal(gif.frames[0].delayMs, 100);
});

test("lzwDecode expands the KwKwK case and honours a mid-stream clear code", () => {
  // Codes (min code size 2): clear, 1, 6 (not in the table yet: "1" + "1"),
  // end. "8c0b" is those four 3-bit codes packed LSB-first. The first code
  // prints "1", and the KwKwK code prints "11", so three ones come out.
  assert.deepEqual([...lzwDecode(hex("8c0b"), 2, 4)], [1, 1, 1, 0]);

  // Codes: clear, 2, clear, 3, end. "1457" is that stream packed LSB-first.
  assert.deepEqual([...lzwDecode(hex("1457"), 2, 4)], [2, 3, 0, 0]);
});

test("GIF detection rejects other images and damaged files", () => {
  assert.equal(isGifHeader(TWO_FRAMES), true);
  assert.equal(isGifHeader(hex("89504e470d0a1a0a")), false); // PNG header
  assert.equal(isGifHeader(new Uint8Array()), false);
  assert.equal(decodeGif(hex("89504e470d0a1a0a")), null);
  assert.equal(decodeGif(TWO_FRAMES.slice(0, 10)), null);
});

test("blobLooksLikeGif sniffs the first bytes without reading the whole blob", async () => {
  assert.equal(await blobLooksLikeGif(new Blob([TWO_FRAMES], { type: "image/gif" })), true);
  assert.equal(await blobLooksLikeGif(new Blob(["not a gif"], { type: "image/jpeg" })), false);
});
