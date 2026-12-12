import { inBrowser, setPref } from "./browser.js";

export const showGrid = () => setPref("view", "grid");
export const showTable = () => setPref("view", "table");

// --- A facet's choices, from page data, one at a time ---

export const hasOptions = (ctx) => (ctx.options ?? []).length > 0;
export const firstValue = (ctx) => ctx.options[0].value;
export const firstLabel = (ctx) => ctx.options[0].label;
export const firstSelected = (ctx) => ctx.options[0].selected;
export const restOptions = (ctx) => ctx.options.slice(1);

/** Load the URL the select's choice is. */
export function goToValue(ctx, ev) {
  if (inBrowser()) window.location.href = ev.data.target.value;
}
