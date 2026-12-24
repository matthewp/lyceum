import { dialog, listener, postForm, postJson } from "./browser.js";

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
export const readClass = () => "btn btn--done";
export const unreadClass = () => "btn";
export const markReadLabel = () => "Mark as read";
export function readLabel(ctx) {
  if (!ctx.readAt) return "Read";
  const date = new Date(ctx.readAt).toLocaleDateString("en-GB", { year: "numeric", month: "short", day: "numeric" });
  return `Read · ${date}`;
}
// The server toggles; it answers with a redirect, which isn't needed.
export const toggleRead = (ctx) => fetch(`/app/book/${ctx.bookId}/read`, { method: "POST", redirect: "manual" });

// --- Sending ---

export const sendLabel = (ctx) => `Send to ${ctx.device}`;
export const sendingLabel = (ctx) => `Sending to ${ctx.device}…`;
export const sentLabel = (ctx) => `Sent to ${ctx.device}`;
export const idleSendClass = (ctx) => `${ctx.buttonClass} btn--wide btn--start`;
export const busySendClass = (ctx) => `${ctx.buttonClass} btn--wide btn--start btn--busy`;
export const sentSendClass = () => "btn btn--done btn--wide btn--start";

// A send refused because the sign-in expired says where to sign in again.
export async function sendBook(ctx) {
  const res = await fetch(`/app/book/${ctx.bookId}/send-to-device`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ format: ctx.format, device: ctx.device }).toString(),
  });
  const data = await res.json();
  if (data.error) throw Object.assign(new Error(data.error), { reconnect: data.reconnect });
  return data;
}
export const needsSignIn = (ctx, ev) => Boolean(ev.data?.reconnect);
export const signInHref = (ctx, ev) => ev.data.reconnect;
export const needsRediscovery = (ctx, ev) => ev.data.needsRediscovery === true;
export const foundDevices = (ctx, ev) => ev.data.devices ?? [];
export const unreachableText = (ctx) => `Couldn't reach ${ctx.device}. Put it in transfer mode and try again.`;

// With several formats, Send opens a menu of them, the best first.
export const hasChoices = (ctx) => (ctx.choices ?? []).length > 0;
export const firstChoiceName = (ctx) => ctx.choices[0].name;
export const firstChoiceBest = (ctx) => ctx.choices[0].best;
export const restChoices = (ctx) => ctx.choices.slice(1);
export const hasMenu = (ctx) => (ctx.options ?? []).length > 0;
export const sendMenuKey = (ctx) => `send:${ctx.device}`;
export const menuText = () => "menu";
export const notBest = (ctx) => !ctx.best;
export const chosenFormat = (ctx, ev) => ev.data.context.name;

// --- The lists, from page data, one item at a time ---

export const hasDevices = (ctx) => (ctx.devices ?? []).length > 0;
export const firstDevice = (ctx) => ctx.devices[0].name;
export const firstSendFormat = (ctx) => ctx.devices[0].format;
export const firstSendChoices = (ctx) => ctx.devices[0].choices;
export const firstSendDetail = (ctx) => ctx.devices[0].detail;
export const firstSendClass = (ctx) => ctx.devices[0].buttonClass;
export const restDevices = (ctx) => ctx.devices.slice(1);

export const hasFiles = (ctx) => (ctx.files ?? []).length > 0;
export const firstFileName = (ctx) => ctx.files[0].name;
export const firstFileSize = (ctx) => ctx.files[0].size;
export const firstFileHref = (ctx) => ctx.files[0].href;
export const firstFileFilename = (ctx) => ctx.files[0].filename;
export const restFiles = (ctx) => ctx.files.slice(1);
export const removeFileLabel = (ctx) => `Remove the ${ctx.name} file`;

export const canConvert = (ctx) => (ctx.convertable ?? []).length > 0;
export const noFormats = () => [];

// A converted file is the event's data: { name, size, href, filename }.
export const convertedName = (ctx, ev) => ev.data.name;
export const convertedSize = (ctx, ev) => ev.data.size;
export const convertedHref = (ctx, ev) => ev.data.href;
export const convertedFilename = (ctx, ev) => ev.data.filename;

// --- Dialogs ---

const removeDialog = dialog("remove-format-dialog");
const rediscoverDialog = dialog("rediscover-dialog");
export const openRemove = removeDialog.open;
export const closeRemove = removeDialog.close;
export const openRediscover = rediscoverDialog.open;
export const closeRediscover = rediscoverDialog.close;

// --- Removing a file (the row that asked is context.target) ---

export const fileName = (ctx) => ctx.target.context.name;
export const removeText = () => "Remove";
export const removingText = () => "Removing…";
export const removeFormat = (ctx) => postForm(`/app/book/${ctx.bookId}/remove-format`, { format: ctx.target.context.name });

// --- Finding a CrossPoint device again (the button that asked is context.sender) ---

export const senderName = (ctx) => ctx.sender.context.device;
export const senderFound = (ctx) => ctx.sender.context.found ?? [];
export function rediscoverText(ctx) {
  const n = ctx.found.length;
  if (n === 0) return `${ctx.device} isn't at its saved address, and no CrossPoint devices were found on the network. Put it in transfer mode and try again.`;
  if (n === 1) return `${ctx.device} isn't at its saved address. A CrossPoint device was found at a new one. Is it this?`;
  return `${ctx.device} isn't at its saved address. Which of these is it?`;
}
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

export const hasFormats = (ctx) => (ctx.formats ?? []).length > 0;
export const firstFormat = (ctx) => ctx.formats[0];
export const restFormats = (ctx) => ctx.formats.slice(1);
export const noOptions = (ctx) => (ctx.options ?? []).length === 0;

// Clicks anywhere, so an open menu can close when one lands outside it.
export const pageClicks = listener((send) => {
  const onClick = (e) => send("pageClick", e);
  document.addEventListener("click", onClick);
  return () => document.removeEventListener("click", onClick);
});
// The menu is the element marked data-menu with the machine's menuKey.
export function clickedOutside(ctx, ev) {
  const el = ev.data?.target?.closest?.("[data-menu]");
  return !el || el.dataset.menu !== ctx.menuKey;
}
export const convertMenuKey = () => "convert";
export const convertBook = (ctx) =>
  postForm(`/app/book/${ctx.bookId}/convert`, { to_format: ctx.target.context.name });
// The server answers with the new file.
export const convertedFile = (ctx, ev) => ev.data.file;
export const convertClass = () => "btn btn--small btn--wide";
export const convertingClass = () => "btn btn--small btn--wide btn--busy";
export const convertFailedClass = () => "btn btn--small btn--wide btn--danger";
export const menuClass = () => "menu";
export const menuOpenClass = () => "menu menu--open";
