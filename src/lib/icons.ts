// The app's icons: the insides of a 24×24 stroked SVG (see Icon.astro).
// Lucy views can't take markup from context, so machines repeat the ones
// they need inline.
export const icons = {
  search: `<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>`,
  plus: `<path d="M12 5v14M5 12h14"/>`,
  settings: `<path d="M4 7h8M18 7h2M4 17h2M12 17h8"/><circle cx="15" cy="7" r="2.5"/><circle cx="9" cy="17" r="2.5"/>`,
  moon: `<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>`,
  sun: `<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>`,
  check: `<path d="m5 12 5 5 9-10"/>`,
  chevron: `<path d="m6 9 6 6 6-6"/>`,
  send: `<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>`,
  download: `<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>`,
  upload: `<path d="M12 20V9M7 13l5-5 5 5M5 4h14"/>`,
  convert: `<path d="M4 9h14l-3-3M20 15H6l3 3"/>`,
  trash: `<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>`,
  close: `<path d="M6 6l12 12M18 6 6 18"/>`,
  link: `<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>`,
  back: `<path d="M19 12H5M11 6l-6 6 6 6"/>`,
  covers: `<rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><rect x="14" y="14" width="6" height="6"/>`,
  table: `<path d="M4 6h16M4 12h16M4 18h16"/>`,
  refresh: `<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>`,
} as const;

export type IconName = keyof typeof icons;
