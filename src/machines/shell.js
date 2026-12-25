import { dialog, inBrowser, listener } from "./browser.js";

// --- Search ---

/** Ctrl K, Cmd K or / (outside a field), Escape, and clicks on anything
 * marked data-search-open (the sidebar's search, the top bar's button). */
export const searchKeys = listener((send) => {
  const inField = (el) => el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
  const onKey = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "k") {
      e.preventDefault();
      send("searchKey");
    } else if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !inField(e.target)) {
      e.preventDefault();
      send("searchKey");
    } else if (e.key === "Escape") {
      send("escape");
    }
  };
  const onClick = (e) => {
    if (e.target instanceof Element && e.target.closest("[data-search-open]")) send("open");
  };
  document.addEventListener("keydown", onKey);
  document.addEventListener("click", onClick);
  return () => {
    document.removeEventListener("keydown", onKey);
    document.removeEventListener("click", onClick);
  };
});

const searchDialog = dialog("search-dialog");
export const openSearch = searchDialog.open;
export const closeSearch = searchDialog.close;

export function focusSearch() {
  if (!inBrowser()) return;
  const input = document.querySelector(".search__input");
  input?.focus();
  input?.select();
}

// --- Theme ---
// <html data-theme-pref> is what was chosen (light, dark or system) and
// <html data-theme> the theme shown. Document.astro's boot script sets
// both before the first paint and follows the system while it's chosen.

function setTheme(pref) {
  if (!inBrowser()) return;
  const d = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  d.dataset.themePref = pref;
  d.dataset.theme = pref === "system" ? system : pref;
  try { localStorage.setItem("theme", pref); } catch { /* unavailable */ }
}

export const useLight = () => setTheme("light");
export const useDark = () => setTheme("dark");
export const useSystem = () => setTheme("system");
export const flipTheme = () => setTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light");
