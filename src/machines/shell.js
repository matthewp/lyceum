import { getPref, setPref, listener } from "./browser.js";

export const isLightTheme = () => getPref("theme") === "light";
export const useDark = () => setPref("theme", "dark");
export const useLight = () => setPref("theme", "light");
export const lightModeLabel = () => "Light mode";
export const darkModeLabel = () => "Dark mode";

export const toggleSidebar = () => setPref("sidebar", getPref("sidebar") === "open" ? "closed" : "open");


/** Scrolling, Ctrl K (or Cmd K), and clicks anywhere on the page. */
export const pageEvents = listener((send) => {
  const onScroll = () => send("scroll", window.scrollY > 30);
  const onKey = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "k") {
      e.preventDefault();
      send("searchKey");
    }
  };
  const onClick = () => send("pageClick");
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("keydown", onKey);
  document.addEventListener("click", onClick);
  onScroll();
  return () => {
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("keydown", onKey);
    document.removeEventListener("click", onClick);
  };
});

export const isScrolled = (ctx, ev) => ev.data === true;
export const focusSearch = () => document.querySelector(".search-form__input")?.focus();
