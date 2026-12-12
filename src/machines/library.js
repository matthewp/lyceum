import { setPref } from "./browser.js";

export const showGrid = () => setPref("view", "grid");
export const showTable = () => setPref("view", "table");

/**
 * The URL for a filter. basePath may have a query string already
 * (/app/search?q=...). "All" drops the parameter, and the page goes back
 * to 1.
 */
export function goToFilter(ctx, ev) {
  const value = ev.data.target.value;
  const [path, existing] = ctx.basePath.split("?", 2);
  const params = new URLSearchParams(existing ?? "");
  params.delete("page");
  if (value === "all") params.delete("filter");
  else params.set("filter", value);
  const qs = params.toString();
  window.location.href = qs ? `${path}?${qs}` : path;
}
