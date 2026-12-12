import { dialog, postJson } from "./browser.js";

const deviceHref = (name) => `/app/devices/${encodeURIComponent(name)}`;

// --- The list, from page data, one device at a time ---

export const hasDevices = (ctx) => (ctx.devices ?? []).length > 0;
export const firstName = (ctx) => ctx.devices[0].name;
export const firstKind = (ctx) => ctx.devices[0].kind;
export const firstDetail = (ctx) => ctx.devices[0].detail;
export const firstHref = (ctx) => deviceHref(ctx.devices[0].name);
export const firstRemoveLabel = (ctx) => `Remove ${ctx.devices[0].name}`;
export const restDevices = (ctx) => ctx.devices.slice(1);

export const deviceCount = (ctx) => (ctx.rows ?? []).length;
export const isEmpty = (ctx) => (ctx.rows ?? []).length === 0;
export const hasRows = (ctx) => (ctx.rows ?? []).length > 0;

// The row that asked to be removed is the event's data.
export const rowName = (ctx) => ctx.target.context.name;

// --- Dialogs ---

const addDialog = dialog("add-device-modal");
const removeDialog = dialog("remove-device-modal");
export const openAdd = addDialog.open;
export const closeAdd = addDialog.close;
export const openRemove = removeDialog.open;
export const closeRemove = removeDialog.close;

export const resetAddForm = () => document.getElementById("add-device-form")?.reset();

// --- Removing ---

export const removeDevice = (ctx) => postJson("/app/devices/remove", { name: ctx.target.context.name });
export const removeText = () => "Remove";
export const removingText = () => "Removing…";

// --- Adding: the fields each type of device needs ---

export const defaultType = () => "boox";
export const hideEmail = (ctx) => ctx.type === "crosspoint";
export const hideRegion = (ctx) => ctx.type !== "boox";
export const hidePassword = (ctx) => ctx.type !== "xteink";
export const hideAddress = (ctx) => ctx.type !== "crosspoint";

export function readFields(ctx, ev) {
  const form = new FormData(ev.data.target);
  const get = (k) => String(form.get(k) ?? "").trim();
  return {
    type: get("type"),
    name: get("name"),
    email: get("email"),
    region: get("region"),
    password: String(form.get("password") ?? ""),
    ip: get("ip"),
    port: get("port"),
  };
}

/** What's missing, as the message to show, or nothing. */
export function missingFields(ctx) {
  const f = ctx.fields;
  if (f.type === "crosspoint") return f.name ? undefined : "Name is required.";
  return f.name && f.email ? undefined : "Name and email are required.";
}

export function startAdd(ctx) {
  const f = ctx.fields;
  const params = {};
  if (f.type === "crosspoint") {
    if (f.ip) params.ip = f.ip;
    if (f.port) params.port = f.port;
  } else {
    params.email = f.email;
    if (f.type === "boox") params.region = f.region;
    else params.password = f.password;
  }
  return postJson("/app/devices/add", { type: f.type, name: f.name, params });
}

export const addLabel = () => "Add device";
export const connectingLabel = (ctx) => (ctx.fields.type === "crosspoint" ? "Discovering…" : "Connecting…");
export const confirmLabel = () => "Confirm";
export const verifyingLabel = () => "Verifying…";

export const addMessage = (ctx, ev) => ev.data.message ?? "";
export const foundDevices = (ctx, ev) => (ev.data.devices ?? []).map((d, i) => ({ ...d, selection: String(i + 1) }));
export const hasFound = (ctx) => (ctx.found ?? []).length > 0;
export const firstSelection = (ctx) => ctx.found[0].selection;
export const firstAddress = (ctx) => `${ctx.found[0].ip}:${ctx.found[0].port}`;
export const restFound = (ctx) => ctx.found.slice(1);
export const hasPicks = (ctx) => (ctx.picks ?? []).length > 0;
export const isPickless = (ctx) => (ctx.picks ?? []).length === 0;
export const firstPick = (ctx) => ctx.picks[0];

export const codeLabelText = (ctx) => (ctx.fields.type === "crosspoint" ? "Selection" : "Verification code");
export const readCode = (ctx, ev) => String(new FormData(ev.data.target).get("code") ?? "").trim();
export function missingCode(ctx) {
  if (ctx.code) return undefined;
  return ctx.fields.type === "crosspoint" ? "Enter the selection number." : "Enter the verification code.";
}

export function verifyCode(ctx) {
  const params = ctx.fields.type === "crosspoint" ? { selection: ctx.code } : { code: ctx.code };
  return postJson("/app/devices/verify", { name: ctx.fields.name, params });
}

// The device that was added is the verify's answer.
export const addedName = (ctx, ev) => ev.data.name;
export const addedKind = (ctx, ev) => ev.data.kind;
export const addedDetail = (ctx, ev) => ev.data.detail;
export const addedHref = (ctx, ev) => deviceHref(ev.data.name);
export const addedRemoveLabel = (ctx, ev) => `Remove ${ev.data.name}`;
