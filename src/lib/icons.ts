// The app's icons: the insides of a 24×24 SVG stroked at 1.75 (see
// Icon.astro). Lucy views can't take markup from context, so machines
// repeat the ones they need inline.
export const icons = {
  search: `<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>`,
  plus: `<path d="M12 5v14M5 12h14"/>`,
  shelves: `<path d="M4 20h16M4 12h16"/><path d="M7 12V5M10.5 12V4M14 12V6M17 12V5M7 20v-5M11 20v-5M15.5 20l-1.5-5"/>`,
  catalog: `<rect x="4" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2"/>`,
  device: `<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M10 17.5h4"/>`,
  wifi: `<path d="M4 10a12 12 0 0 1 16 0M7 13.5a7.5 7.5 0 0 1 10 0M10 17a3 3 0 0 1 4 0"/>`,
  settings: `<path d="M4 7h8M18 7h2M4 17h2M12 17h8"/><circle cx="15" cy="7" r="2.5"/><circle cx="9" cy="17" r="2.5"/>`,
  sun: `<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>`,
  moon: `<path d="M19.5 14.5A7.5 7.5 0 1 1 9.5 4.5a6 6 0 0 0 10 10z"/>`,
  check: `<path d="m5 12.5 4.5 4.5L19 7.5"/>`,
  chevron: `<path d="m6 9 6 6 6-6"/>`,
  next: `<path d="m9 6 6 6-6 6"/>`,
  prev: `<path d="m15 6-6 6 6 6"/>`,
  send: `<path d="M21 3 10 14"/><path d="m21 3-7 18-4-7-7-4z"/>`,
  download: `<path d="M12 4v11"/><path d="m7 11 5 5 5-5"/><path d="M5 20h14"/>`,
  upload: `<path d="M12 20V9"/><path d="m7 13 5-5 5 5"/><path d="M5 4h14"/>`,
  trash: `<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 12.5h9l1-12.5"/>`,
  close: `<path d="M6 6l12 12M18 6 6 18"/>`,
  link: `<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>`,
  refresh: `<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.5 4.5L20 16"/><path d="M20 20v-4h-4"/>`,
  book: `<path d="M5 4.5h10a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10"/>`,
  text: `<path d="M5 6h14M5 10h14M5 14h14M5 18h9"/>`,
  table: `<path d="M4 6h16M4 12h16M4 18h16"/>`,
  alert: `<path d="M12 4 3 19h18z"/><path d="M12 10v4M12 16.8v.2"/>`,
  server: `<rect x="4" y="4" width="16" height="7" rx="1.5"/><rect x="4" y="13" width="16" height="7" rx="1.5"/><path d="M8 7.5h.01M8 16.5h.01"/>`,
  logout: `<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M10 16l-4-4 4-4M6 12h10"/>`,
} as const;

export type IconName = keyof typeof icons;
