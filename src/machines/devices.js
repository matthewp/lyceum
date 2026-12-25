import { dialog, listener, postJson } from "./browser.js";

const deviceHref = (name) => `/app/devices/${encodeURIComponent(name)}`;

// --- A row: its device is page data (or the add's answer), as the page
// words it (deviceSummary and statusView in lib/device-summary.ts) ---

const d = (ctx) => ctx.device;
export const rowName = (ctx) => d(ctx).name;
export const rowType = (ctx) => d(ctx).type;
export const rowHref = (ctx) => deviceHref(d(ctx).name);
export const rowRemoveLabel = (ctx) => `Remove ${d(ctx).name}`;
export const rowDetail = (ctx) => d(ctx).detail || "—";
export const rowDetailClass = (ctx) => (d(ctx).type === "CrossPoint" ? "mono" : "");
export const rowVia = (ctx) => d(ctx).via;
export const rowClassFor = (ctx) => (d(ctx).expired ? "devs__row devs__row--warn" : "devs__row");
export const isCrossPoint = (ctx) => d(ctx).type === "CrossPoint";
export const notCrossPoint = (ctx) => d(ctx).type !== "CrossPoint";
export const rowAccountText = (ctx) => d(ctx).accountText;
export const rowAccountClass = (ctx) => d(ctx).accountClass;
export const rowAccountHidden = (ctx) => d(ctx).accountHidden;
export const rowAccountNote = (ctx) => d(ctx).accountNote;
export const rowReachText = (ctx) => d(ctx).reachText;
export const rowReachClass = (ctx) => d(ctx).reachClass;
export const rowReachHidden = (ctx) => d(ctx).reachHidden;
export const rowUncheckedHidden = (ctx) => !(d(ctx).accountHidden && d(ctx).reachHidden);
export const rowReconnectLabel = (ctx) => d(ctx).reconnectLabel;
export const rowReconnectHref = (ctx) => d(ctx).reconnectHref;
export const rowReconnectHidden = (ctx) => d(ctx).reconnectHidden;
export const rowReconnectClass = (ctx) => d(ctx).reconnectClass;
export const rowSendFile = (ctx) => d(ctx).sendFile;
export const rowSendFileHidden = (ctx) => !d(ctx).sendFile;
export const rowSendFormat = (ctx) => d(ctx).sendFormat;
export const rowSendFormatHidden = (ctx) => !d(ctx).sendFormat;
export const rowSendText = (ctx) => d(ctx).sendText;
export const rowSendClass = (ctx) => d(ctx).sendClass;
export const rowSentIconHidden = (ctx) => d(ctx).sendClass !== "ok";
export const rowFailedIconHidden = (ctx) => d(ctx).sendClass !== "bad";
export const rowHint = (ctx) => d(ctx).hint;
export const rowHintHidden = (ctx) => d(ctx).hintHidden;

// --- The list ---

export const hasDevices = (ctx) => (ctx.devices ?? []).length > 0;
export const firstDevice = (ctx) => ctx.devices[0];
export const restDevices = (ctx) => ctx.devices.slice(1);
// The device that was added is the verify's answer.
export const addedDevice = (ctx, ev) => ev.data;

const rows = (ctx) => ctx.rows ?? [];
export const deviceCount = (ctx) => rows(ctx).length;
export const isEmpty = (ctx) => rows(ctx).length === 0;
export const hasRows = (ctx) => rows(ctx).length > 0;
const needing = (ctx) => rows(ctx).filter((r) => r.context.device?.expired).length;
export function summaryText(ctx) {
  const n = rows(ctx).length;
  if (n === 0) return "Where books get sent.";
  return `${n} e-reader${n === 1 ? "" : "s"}.${ctx.checked ? ` Status checked ${ctx.checked}.` : ""}`;
}
export const attentionText = (ctx) => `${needing(ctx)} need${needing(ctx) === 1 ? "s" : ""} signing in again.`;
export const noAttention = (ctx) => needing(ctx) === 0;

// The row that asked to be removed is the event's data.
export const targetDeviceName = (ctx) => ctx.target.context.device.name;

/** Clicks on the top bar's Add device (anything marked data-add-device). */
export const addClicks = listener((send) => {
  const onClick = (e) => {
    if (e.target instanceof Element && e.target.closest("[data-add-device]")) send("openAdd");
  };
  document.addEventListener("click", onClick);
  return () => document.removeEventListener("click", onClick);
});

// --- Dialogs ---

const addDialog = dialog("add-device-modal");
const removeDialog = dialog("remove-device-modal");
export const openAdd = addDialog.open;
export const closeAdd = addDialog.close;
export const openRemove = removeDialog.open;
export const closeRemove = removeDialog.close;

export const resetAddForm = () => document.getElementById("add-device-form")?.reset();

// --- Removing ---

export const removeDevice = (ctx) => postJson("/app/devices/remove", { name: ctx.target.context.device.name });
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
  if (f.type === "xteink") return f.name && f.email && f.password ? undefined : "Name, email and password are required.";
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
export const connectingLabel = (ctx) => (ctx.fields.type === "crosspoint" ? "Looking…" : ctx.fields.type === "boox" ? "Sending code…" : "Signing in…");
export const confirmLabel = () => "Confirm";
export const verifyingLabel = () => "Confirming…";

/** What the first step found, worded for the page rather than for MCP. */
export function addMessage(ctx, ev) {
  const r = ev.data;
  const f = ctx.fields;
  if (f.type === "boox") return `A verification code is on its way to ${f.email}. Type it in here.`;
  if (f.type === "xteink" && (r.choices ?? []).length > 0) {
    return r.choices.length === 1 ? `Signed in. Is this ${f.name}?` : `Signed in. Which device is ${f.name}?`;
  }
  if (f.type === "crosspoint" && (r.devices ?? []).length > 0) {
    return r.devices.length === 1 ? "Found a CrossPoint device. Is this it?" : `Found ${r.devices.length} CrossPoint devices. Which one is ${f.name}?`;
  }
  if (f.type === "crosspoint") return "No CrossPoint device answered. Open File Transfer on it and try again, or type its address.";
  return r.message ?? "";
}

export function verifyCode(ctx) {
  const params = ctx.fields.type === "crosspoint" ? { selection: ctx.code } : { code: ctx.code };
  return postJson("/app/devices/verify", { name: ctx.fields.name, params });
}

// --- Picking: CrossPoint addresses found, or Xteink devices on the
// account, as { selection, label } ---

export function pickChoices(ctx, ev) {
  const r = ev.data;
  if (r.devices?.length) return r.devices.map((x, i) => ({ selection: String(i + 1), label: `${x.ip}:${x.port}` }));
  if (r.choices?.length) return r.choices.map((label, i) => ({ selection: String(i + 1), label }));
  return [];
}
export const hasFound = (ctx) => (ctx.found ?? []).length > 0;
export const firstChoiceSelection = (ctx) => ctx.found[0].selection;
export const firstChoiceLabel = (ctx) => ctx.found[0].label;
export const restFound = (ctx) => ctx.found.slice(1);
export const hasPicks = (ctx) => (ctx.picks ?? []).length > 0;
export const isPickless = (ctx) => (ctx.picks ?? []).length === 0;
export const firstPick = (ctx) => ctx.picks[0];
/** Found nothing to pick (no CrossPoint on the network, no Xteink bound). */
export const nothingToPick = (ctx) => ctx.type !== "boox" && (ctx.picks ?? []).length === 0;

export const readCode = (ctx, ev) => String(new FormData(ev.data.target).get("code") ?? "").trim();
export const missingCode = (ctx) => (ctx.code ? undefined : "Enter the verification code.");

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

/** One Xteink device on the account: it's the one. */
export const onlyChoice = (ctx) => ctx.type === "xteink" && (ctx.picks ?? []).length === 1;
export const oneText = () => "1";

export function verifyReconnect(ctx) {
  const params = ctx.type === "crosspoint" ? { selection: ctx.code } : { code: ctx.code };
  return postJson("/app/devices/verify", { name: ctx.name, params });
}

/** What the first step found, worded for the page rather than for MCP. */
export function reconnectMessage(ctx, ev) {
  const r = ev.data;
  if (ctx.type === "boox") return `A verification code is on its way to ${ctx.fields.email}. Type it in here.`;
  if (ctx.type === "xteink" && (r.choices ?? []).length > 1) return `Signed in. Which device is ${ctx.name}?`;
  if (ctx.type === "crosspoint" && (r.devices ?? []).length > 0) {
    return r.devices.length === 1 ? `Found a CrossPoint device. Is this ${ctx.name}?` : `Found ${r.devices.length} CrossPoint devices. Which one is ${ctx.name}?`;
  }
  if (ctx.type === "crosspoint") return "No CrossPoint device answered. Open File Transfer on it and try again, or type its address.";
  return r.message ?? "";
}

/** Signed in: show the page afresh, without ?reconnect. */
export function reloadPage() {
  if (typeof location !== "undefined") setTimeout(() => location.replace(location.pathname), 600);
}
