// What the Devices page shows of a device: never its tokens.
import type { DeviceInfo } from "../devices/index.ts";
import type { DeviceStatus } from "../devices/status.ts";
import { ago } from "./format.ts";

export interface DeviceSummary {
  name: string;
  /** "Boox", "Xteink", "CrossPoint". */
  type: string;
  /** How books get to it: "Boox cloud · US", "XT Cloud", "Local network". */
  via: string;
  /** "Boox · US region", "CrossPoint · local network". */
  kind: string;
  /** The account or address it's reached at. */
  detail: string;
}

const TYPES: Record<string, string> = { boox: "Boox", crosspoint: "CrossPoint", xteink: "Xteink" };

export function deviceSummary(d: DeviceInfo): DeviceSummary {
  const c = d.credentials ?? {};
  const type = TYPES[d.type] ?? d.type;
  if (d.type === "crosspoint") {
    return { name: d.name, type, via: "Local network", kind: `${type} · local network`, detail: c.ip ? `${c.ip}:${c.port ?? "81"}` : "" };
  }
  const region = d.type === "boox" && c.region ? ` · ${c.region.toUpperCase()} cloud` : " · cloud";
  const via = d.type === "boox" ? `Boox cloud${c.region ? ` · ${c.region.toUpperCase()}` : ""}` : d.type === "xteink" ? "XT Cloud" : "Cloud";
  return { name: d.name, type, via, kind: `${type}${region}`, detail: c.email ?? "" };
}

// --- Status, as the pages word it ---

export interface DeviceStatusView {
  /** The sign-in, for cloud devices: "Signed in", "Sign-in expired", "Couldn't check". */
  accountText: string;
  accountClass: string;
  accountHidden: boolean;
  /** Why: the expired or failed check's message. */
  accountNote: string;
  /** The device itself: "Ready to receive", "Not in transfer mode", "Online". */
  reachText: string;
  reachClass: string;
  reachHidden: boolean;
  /** What to do about it, if anything: "Open File Transfer on the device to send." */
  hint: string;
  hintHidden: boolean;
  /** "Sent 2 hours ago", "Failed 1 minute ago: …", "Nothing sent yet". */
  sendText: string;
  /** "ok", "bad" or "". */
  sendClass: string;
  /** What was sent last: its name without the extension, and its format. */
  sendFile: string;
  sendFormat: string;
  /** The account needs signing in again. */
  expired: boolean;
  /** "Sign in again" or "Find device again". */
  reconnectLabel: string;
  reconnectHref: string;
  reconnectHidden: boolean;
  /** Primary when the sign-in expired; otherwise an ordinary button. */
  reconnectClass: string;
}

const TAG = "tag";
const OK = `${TAG} tag--ok`;
const ALERT = `${TAG} tag--alert`;
const QUIET = `${TAG} tag--quiet`;

/** A message short enough for a row: the API's JSON trimmed off. */
export function shortMessage(message: string | undefined, max = 140): string {
  if (!message) return "";
  let m = message;
  const json = m.match(/\{.*"message"\s*:\s*"([^"]+)"/);
  if (json) m = m.slice(0, m.indexOf("{")).replace(/[:\s]+$/, "") + `: ${json[1]}`;
  return m.length > max ? `${m.slice(0, max - 1)}…` : m;
}

/** "2 hours ago", "yesterday", "on 6 Dec". */
function when(ms: number, now: number): string {
  const a = ago(ms, now);
  return /ago$|^just now$|^yesterday$/.test(a) ? a : `on ${a}`;
}

export function reconnectHref(name: string): string {
  return `/app/devices/${encodeURIComponent(name)}?reconnect`;
}

export function statusView(type: string, name: string, s: DeviceStatus, now = Date.now()): DeviceStatusView {
  const cloud = type === "boox" || type === "xteink";
  const view: DeviceStatusView = {
    accountText: "", accountClass: QUIET, accountHidden: true, accountNote: "",
    reachText: "", reachClass: QUIET, reachHidden: true,
    hint: "", hintHidden: true,
    sendText: "Nothing sent yet", sendClass: "", sendFile: "", sendFormat: "",
    expired: false,
    reconnectLabel: cloud ? "Sign in again" : "Find device again",
    reconnectHref: reconnectHref(name),
    reconnectHidden: true,
    reconnectClass: "btn btn--sm",
  };
  const service = type === "boox" ? "Boox" : "XT Cloud";

  if (cloud && s.account) {
    view.accountHidden = false;
    if (s.account.state === "signed_in") {
      view.accountText = "Signed in";
      view.accountClass = OK;
    } else if (s.account.state === "expired") {
      view.accountText = "Sign-in expired";
      view.accountClass = ALERT;
      view.accountNote = shortMessage(s.account.message);
      view.expired = true;
      view.reconnectHidden = false;
      view.reconnectClass = "btn btn--sm btn--primary";
      view.hint = `${service} no longer accepts the saved sign-in, so sends fail until it signs in again.`;
      view.hintHidden = false;
    } else {
      view.accountText = "Couldn't check";
      view.accountClass = QUIET;
      view.accountNote = shortMessage(s.account.message);
    }
  }

  const r = s.reach;
  if (r) {
    view.reachHidden = false;
    if (r.state === "ready") {
      view.reachText = "Ready to receive";
      view.reachClass = OK;
    } else if (r.state === "not_ready") {
      view.reachText = "Not in transfer mode";
      if (!cloud) view.reconnectHidden = false;
      if (!view.expired) {
        view.hint = "Open File Transfer on the device to send to it.";
        view.hintHidden = false;
      }
    } else if (r.state === "online") {
      view.reachText = "Online";
    } else if (r.state === "offline") {
      view.reachText = r.lastSeen ? `Offline · seen ${when(r.lastSeen, now)}` : "Offline";
    } else {
      view.reachText = r.lastSeen ? `Seen ${when(r.lastSeen, now)}` : "";
      view.reachHidden = !r.lastSeen;
    }
  }

  const send = s.lastSend;
  if (send) {
    if (send.ok) {
      view.sendText = `Sent ${when(send.at, now)}`;
      view.sendClass = "ok";
    } else {
      view.sendText = `Failed ${when(send.at, now)}: ${shortMessage(send.error, 90) || "unknown error"}`;
      view.sendClass = "bad";
    }
    const m = send.file?.match(/^(.*)\.([A-Za-z0-9]{2,5})$/);
    view.sendFile = m ? m[1] : send.file ?? "";
    view.sendFormat = m ? m[2].toUpperCase() : "";
    if (/\.kepub$/i.test(view.sendFile)) {
      view.sendFile = view.sendFile.replace(/\.kepub$/i, "");
      view.sendFormat = "KEPUB";
    }
  }
  return view;
}
