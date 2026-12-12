import { dialog, listener, postForm, postJson } from "./browser.js";
export { escapeKey, onBackdrop } from "./browser.js";

// --- Rating ---

export const currentRating = (ctx) => ctx.rating ?? 0;
const starValue = (ev) => Number(ev.data.currentTarget.dataset.value);
export const hoveredStar = (ctx, ev) => starValue(ev);
// Clicking the star that's already the rating clears it.
export const pickedRating = (ctx, ev) => (starValue(ev) === ctx.rating ? 0 : starValue(ev));
export const saveRating = (ctx) =>
  fetch(`/app/book/${ctx.bookId}/rating`, { method: "POST", body: new URLSearchParams({ rating: String(ctx.rating) }) });

// --- Read ---

export const isRead = (ctx) => ctx.readAt != null;
export const nowIso = () => new Date().toISOString();
export const noDate = () => null;
export const readClass = () => "read-toggle read-toggle--read";
export const unreadClass = () => "read-toggle";
export const markReadLabel = () => "Mark as read";
export function readLabel(ctx) {
  if (!ctx.readAt) return "Read";
  const date = new Date(ctx.readAt).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  return `Read · ${date}`;
}
// The server toggles; it answers with a redirect, which isn't needed.
export const toggleRead = (ctx) => fetch(`/app/book/${ctx.bookId}/read`, { method: "POST", redirect: "manual" });

// --- Lists from page data, one item at a time ---

export const hasFormats = (ctx) => (ctx.formats ?? []).length > 0;
export const firstFormat = (ctx) => ctx.formats[0];
export const restFormats = (ctx) => ctx.formats.slice(1);
export const noFormats = () => [];
export const hasDevices = (ctx) => (ctx.devices ?? []).length > 0;
export const firstDevice = (ctx) => ctx.devices[0];
export const restDevices = (ctx) => ctx.devices.slice(1);
export const canConvert = (ctx) => (ctx.convertable ?? []).length > 0;

// --- The format dialog ---

const formatDialog = dialog("format-modal");
export const openModal = formatDialog.open;
export const closeModal = formatDialog.close;

// The badge that was clicked is the event's data.
export const badgeName = (ctx, ev) => ev.data.context.name;

export async function downloadLink(ctx) {
  const res = await fetch(`/app/book/${ctx.bookId}/download-url?format=${encodeURIComponent(ctx.format)}`);
  return res.json();
}
export const linkHref = (ctx, ev) => ev.data.url ?? null;
export const linkName = (ctx, ev) => ev.data.filename ?? "";

export const sendBook = (ctx) =>
  postForm(`/app/book/${ctx.bookId}/send-to-device`, { format: ctx.format, device: ctx.device });
export const needsRediscovery = (ctx, ev) => ev.data.needsRediscovery === true;
export const foundDevices = (ctx, ev) => ev.data.devices ?? [];
export function rediscoverText(ctx) {
  const name = ctx.device;
  const n = ctx.found.length;
  if (n === 0) return `Could not reach ${name} and no CrossPoint devices were found on the network. Make sure your device is in transfer mode and try again.`;
  if (n === 1) return `Could not reach ${name} at its saved address. A CrossPoint device was found at a new address — is this your device?`;
  return `Could not reach ${name} at its saved address. Select your device from the list below.`;
}
export const sendingText = (ctx) => `Sending to ${ctx.device}…`;
export const sentText = (ctx) => `Sent to ${ctx.device}`;
export const pendingClass = () => "fmt-send-status";
export const successClass = () => "fmt-send-status fmt-send-status--success";
export const errorClass = () => "fmt-send-status fmt-send-status--error";

export const removeText = () => "Remove";
export const removingText = () => "Removing…";
export const removeFormat = (ctx) => postForm(`/app/book/${ctx.bookId}/remove-format`, { format: ctx.format });

export const hasFound = (ctx) => (ctx.found ?? []).length > 0;
export const firstIp = (ctx) => ctx.found[0].ip;
export const firstPort = (ctx) => String(ctx.found[0].port);
export const firstAddress = (ctx) => `${ctx.found[0].ip}:${ctx.found[0].port}`;
export const restFound = (ctx) => ctx.found.slice(1);
export const hasAddresses = (ctx) => (ctx.addresses ?? []).length > 0;
export const firstAddressMachine = (ctx) => ctx.addresses[0];
export const updateAddress = (ctx) =>
  postJson(`/app/devices/${encodeURIComponent(ctx.device)}/update-ip`, {
    ip: ctx.picked.context.ip,
    port: ctx.picked.context.port,
  });

// --- Convert ---

export const pageClicks = listener((send) => {
  const onClick = () => send("pageClick");
  document.addEventListener("click", onClick);
  return () => document.removeEventListener("click", onClick);
});
export const convertBook = (ctx) =>
  postForm(`/app/book/${ctx.bookId}/convert`, { to_format: ctx.target.context.name });
export const targetName = (ctx) => ctx.target.context.name;
export const wrapClass = () => "convert-wrap__btn";
export const loadingClass = () => "convert-wrap__btn convert-wrap__btn--loading";
export const failedClass = () => "convert-wrap__btn convert-wrap__btn--error";
export const dropdownClass = () => "convert-wrap__dropdown";
export const dropdownOpenClass = () => "convert-wrap__dropdown convert-wrap__dropdown--open";
export const noOptions = (ctx) => (ctx.options ?? []).length === 0;
