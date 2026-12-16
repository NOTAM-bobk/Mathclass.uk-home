declare module "opentype.js" {
  export interface GlyphPath {
    toPathData(decimalPlaces?: number): string;
    getBoundingBox(): { x1: number; y1: number; x2: number; y2: number };
  }

  export interface Glyph {
    index: number;
    advanceWidth?: number;
    getPath(x: number, y: number, fontSize: number): GlyphPath;
  }

  export interface Font {
    unitsPerEm: number;
    charToGlyph(char: string): Glyph;
  }

  export function parse(buffer: ArrayBuffer, options?: unknown): Font;

  const opentype: {
    parse: typeof parse;
  };

  export default opentype;
}
