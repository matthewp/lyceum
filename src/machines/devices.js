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

// Its status, as the page words it (see statusView in lib/device-summary.ts).
export const firstAccountText = (ctx) => ctx.devices[0].accountText;
export const firstAccountClass = (ctx) => ctx.devices[0].accountClass;
export const firstAccountHidden = (ctx) => ctx.devices[0].accountHidden;
export const firstAccountNote = (ctx) => ctx.devices[0].accountNote;
export const firstReachText = (ctx) => ctx.devices[0].reachText;
export const firstReachClass = (ctx) => ctx.devices[0].reachClass;
export const firstReachHidden = (ctx) => ctx.devices[0].reachHidden;
export const firstHint = (ctx) => ctx.devices[0].hint;
export const firstHintHidden = (ctx) => ctx.devices[0].hintHidden;
export const firstSendText = (ctx) => ctx.devices[0].sendText;
export const firstSendClass = (ctx) => ctx.devices[0].sendClass;
export const firstReconnectLabel = (ctx) => ctx.devices[0].reconnectLabel;
export const firstReconnectHref = (ctx) => ctx.devices[0].reconnectHref;
export const firstReconnectHidden = (ctx) => ctx.devices[0].reconnectHidden;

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
export const addedAccountText = (ctx, ev) => ev.data.accountText;
export const addedAccountClass = (ctx, ev) => ev.data.accountClass;
export const addedAccountHidden = (ctx, ev) => ev.data.accountHidden;
export const addedAccountNote = (ctx, ev) => ev.data.accountNote;
export const addedReachText = (ctx, ev) => ev.data.reachText;
export const addedReachClass = (ctx, ev) => ev.data.reachClass;
export const addedReachHidden = (ctx, ev) => ev.data.reachHidden;
export const addedHint = (ctx, ev) => ev.data.hint;
export const addedHintHidden = (ctx, ev) => ev.data.hintHidden;
export const addedSendText = (ctx, ev) => ev.data.sendText;
export const addedSendClass = (ctx, ev) => ev.data.sendClass;
export const addedReconnectLabel = (ctx, ev) => ev.data.reconnectLabel;
export const addedReconnectHref = (ctx, ev) => ev.data.reconnectHref;
export const addedReconnectHidden = (ctx, ev) => ev.data.reconnectHidden;

// --- Signing in again (or finding a CrossPoint device again), on the
// device's page: its add steps, for the device that's already there ---

const reconnectDialog = dialog("reconnect-modal");
export const openReconnect = reconnectDialog.open;
export const closeReconnect = reconnectDialog.close;
export const startsOpen = (ctx) => ctx.startOpen === true;


/** The saved email and region, in the dialog's fields. */
export function prefill(ctx) {
  if (typeof document === "undefined") return;
  const email = document.getElementById("reconnect-email");
  const region = document.getElementById("reconnect-region");
  if (email && !email.value) email.value = ctx.email ?? "";
  if (region && ctx.region) region.value = ctx.region;
}

export function readReconnectFields(ctx, ev) {
  const form = new FormData(ev.data.target);
  const get = (k) => String(form.get(k) ?? "").trim();
  return { email: get("email"), region: get("region"), password: String(form.get("password") ?? ""), ip: get("ip"), port: get("port") };
}

export function missingReconnectFields(ctx) {
  const f = ctx.fields;
  if (ctx.type === "boox") return f.email ? undefined : "Email is required.";
  if (ctx.type === "xteink") return f.email && f.password ? undefined : "Email and password are required.";
  return undefined;
}

export function startReconnect(ctx) {
  const f = ctx.fields;
  const params = {};
  if (ctx.type === "crosspoint") {
    if (f.ip) params.ip = f.ip;
    if (f.port) params.port = f.port;
  } else {
    params.email = f.email;
    if (ctx.type === "boox") params.region = f.region;
    else params.password = f.password;
  }
  return postJson("/app/devices/reconnect", { name: ctx.name, params });
}

export const reconnectSubmitLabel = (ctx) => (ctx.type === "boox" ? "Send code" : ctx.type === "xteink" ? "Sign in" : "Find it");
export const reconnectBusyLabel = (ctx) => (ctx.type === "crosspoint" ? "Looking…" : ctx.type === "boox" ? "Sending…" : "Signing in…");
export const doneLabel = (ctx) => (ctx.type === "crosspoint" ? "Found" : "Signed in");

// What there is to pick: CrossPoint addresses found, or Xteink devices on
// the account, as { selection, label }.
export function reconnectChoices(ctx, ev) {
  const d = ev.data;
  if (d.devices?.length) return d.devices.map((x, i) => ({ selection: String(i + 1), label: `${x.ip}:${x.port}` }));
  if (d.choices?.length) return d.choices.map((label, i) => ({ selection: String(i + 1), label }));
  return [];
}
export const firstChoiceSelection = (ctx) => ctx.found[0].selection;
export const firstChoiceLabel = (ctx) => ctx.found[0].label;
/** Found nothing to pick (no CrossPoint on the network, no Xteink bound). */
export const nothingFound = (ctx) => ctx.type !== "boox" && (ctx.picks ?? []).length === 0;
/** One Xteink device on the account: it's the one. */
export const onlyChoice = (ctx) => ctx.type === "xteink" && (ctx.picks ?? []).length === 1;
export const oneText = () => "1";
export const reconnectCodeLabel = () => "Verification code";
export function missingReconnectCode(ctx) {
  return ctx.code ? undefined : "Enter the verification code.";
}

export function verifyReconnect(ctx) {
  const params = ctx.type === "crosspoint" ? { selection: ctx.code } : { code: ctx.code };
  return postJson("/app/devices/verify", { name: ctx.name, params });
}

/** What the first step found, worded for the page rather than for MCP. */
export function reconnectMessage(ctx, ev) {
  const d = ev.data;
  if (ctx.type === "boox") return `A verification code is on its way to ${ctx.fields.email}. Type it in here.`;
  if (ctx.type === "xteink" && (d.choices ?? []).length > 1) return `Signed in. Which device is ${ctx.name}?`;
  if (ctx.type === "crosspoint" && (d.devices ?? []).length > 0) {
    return d.devices.length === 1 ? `Found a CrossPoint device. Is this ${ctx.name}?` : `Found ${d.devices.length} CrossPoint devices. Which one is ${ctx.name}?`;
  }
  if (ctx.type === "crosspoint") return "No CrossPoint device answered. Open File Transfer on it and try again, or type its address.";
  return d.message ?? "";
}

/** Signed in: show the page afresh, without ?reconnect. */
export function reloadPage() {
  if (typeof location !== "undefined") setTimeout(() => location.replace(location.pathname), 600);
}
