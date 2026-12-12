// The colour of a book's cover, for the band at the top of its page, and
// the text colour that reads on it.
import sharp from "sharp";
import type { StorageBackend } from "../storage/types.ts";

export interface CoverColour {
  background: string;
  text: string;
}

// The theme's paper and ink: the text is whichever contrasts more.
const LIGHT = [0xfd, 0xf8, 0xf0];
const DARK = [0x2c, 0x18, 0x10];

const cache = new Map<string, CoverColour | null>();

function luminance([r, g, b]: number[]): number {
  const c = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

function contrast(a: number[], b: number[]): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const hex = (rgb: number[]) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

/** The cover's dominant colour, or null if it has none. */
export async function coverColour(storage: StorageBackend, bookId: number, version: string): Promise<CoverColour | null> {
  const key = `${bookId}:${version}`;
  if (cache.has(key)) return cache.get(key)!;
  let result: CoverColour | null = null;
  try {
    const buf = await storage.getBookCover(bookId);
    if (buf) {
      const { dominant } = await sharp(buf).stats();
      const bg = [dominant.r, dominant.g, dominant.b];
      result = { background: hex(bg), text: hex(contrast(bg, LIGHT) >= contrast(bg, DARK) ? LIGHT : DARK) };
    }
  } catch {
    result = null;
  }
  cache.set(key, result);
  return result;
}

// Covers drawn for books that have none: a colour from the title.
const DRAWN = [
  { background: "#0e7490", text: "#fdf8f0" },
  { background: "#c2410c", text: "#fdf8f0" },
  { background: "#365314", text: "#f5ece0" },
  { background: "#be185d", text: "#fdf8f0" },
  { background: "#1e3a8a", text: "#fbbf24" },
  { background: "#78350f", text: "#fde68a" },
  { background: "#f5ece0", text: "#2c1810" },
  { background: "#0f766e", text: "#fdf8f0" },
];

export function drawnCover(title: string): CoverColour {
  let h = 0;
  for (let i = 0; i < title.length; i++) h = (Math.imul(31, h) + title.charCodeAt(i)) | 0;
  return DRAWN[Math.abs(h) % DRAWN.length];
}
