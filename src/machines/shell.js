import { inBrowser, listener } from "./browser.js";

// --- Search ---

/** Ctrl K (or Cmd K) and Escape, anywhere on the page. */
export const searchKeys = listener((send) => {
  const onKey = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "k") {
      e.preventDefault();
      send("searchKey");
    } else if (e.key === "Escape") {
      send("escape");
    }
  };
  document.addEventListener("keydown", onKey);
  return () => document.removeEventListener("keydown", onKey);
});

export function focusSearch() {
  if (!inBrowser()) return;
  const input = document.querySelector(".search__input");
  input?.focus();
  input?.select();
}
export const closedClass = () => "search";
export const openClass = () => "search search--open";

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
