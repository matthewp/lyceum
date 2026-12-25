// Covers drawn for books that have none: a colour from the title, and
// the text colour that reads on it.

export interface CoverColour {
  background: string;
  text: string;
}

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
