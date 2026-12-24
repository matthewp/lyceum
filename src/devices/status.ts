// How each device is doing, as two separate things plus a history:
//
// - account: for cloud devices (Boox, Xteink), whether the saved sign-in
//   still works. "signed_in", "expired" (the token was refused and couldn't
//   be refreshed), or "unknown" (the check itself failed: offline, timeout).
// - reach: whether the device itself can be reached. CrossPoint only takes
//   files while it's on its File Transfer screen, so "not_ready" is normal,
//   not a fault. Xteink's cloud queues sends; it gets "online"/"offline"
//   only if XT Cloud reports it. Boox has none.
// - lastSend: when the last send was, and how it went.
//
// Checks are cheap calls with a short timeout, cached for a few minutes so
// pages stay fast. An expired sign-in is also kept in the database (from a
// check or a failed send), so it shows until the device signs in again.

import { stateDb } from "../state.ts";
import { DeviceAuthError } from "./errors.ts";
import type { DeviceCheck, DeviceInfo, DeviceProvider } from "./index.ts";

export type AccountState = "signed_in" | "expired" | "unknown";

export interface AccountStatus {
  state: AccountState;
  /** Why it's expired, or why it couldn't be checked. */
  message?: string;
}

export interface ReachStatus {
  state: "ready" | "not_ready" | "online" | "offline" | "seen";
  /** When the cloud last saw the device (ms), if it says. */
  lastSeen?: number;
}

export interface LastSend {
  at: number;
  ok: boolean;
  error?: string;
  file?: string;
}

export interface DeviceStatus {
  account?: AccountStatus;
  reach?: ReachStatus;
  lastSend?: LastSend;
  /** When the checks ran (ms), if they have. */
  checkedAt?: number;
}

export const CHECK_TIMEOUT_MS = 4000;
export const CACHE_MS = 3 * 60_000;

/** Device types with a cloud sign-in. */
export const hasAccount = (type: string) => type === "boox" || type === "xteink";

// --- Stored: last send and an expired sign-in ---

interface Row {
  last_send_at: number | null;
  last_send_ok: number | null;
  last_send_error: string | null;
  last_send_file: string | null;
  auth_expired_at: number | null;
  auth_error: string | null;
}

function stored(deviceId: string): Row | undefined {
  return stateDb.prepare("SELECT * FROM device_status WHERE device_id = ?").get(deviceId) as Row | undefined;
}

function ensureRow(deviceId: string) {
  stateDb.prepare("INSERT OR IGNORE INTO device_status (device_id) VALUES (?)").run(deviceId);
}

export function recordSend(deviceId: string, ok: boolean, file: string, error?: string, at = Date.now()) {
  ensureRow(deviceId);
  stateDb.prepare(
    "UPDATE device_status SET last_send_at = ?, last_send_ok = ?, last_send_error = ?, last_send_file = ? WHERE device_id = ?",
  ).run(at, ok ? 1 : 0, ok ? null : (error ?? "Unknown error"), file, deviceId);
}

export function markExpired(deviceId: string, message: string) {
  ensureRow(deviceId);
  stateDb.prepare(
    "UPDATE device_status SET auth_expired_at = COALESCE(auth_expired_at, ?), auth_error = ? WHERE device_id = ?",
  ).run(Date.now(), message, deviceId);
  const cached = cache.get(deviceId);
  if (cached) cached.account = { state: "expired", message };
}

export function clearExpired(deviceId: string) {
  stateDb.prepare("UPDATE device_status SET auth_expired_at = NULL, auth_error = NULL WHERE device_id = ?").run(deviceId);
}

export function lastSend(deviceId: string): LastSend | undefined {
  const row = stored(deviceId);
  if (!row?.last_send_at) return undefined;
  return {
    at: row.last_send_at,
    ok: row.last_send_ok === 1,
    ...(row.last_send_error ? { error: row.last_send_error } : {}),
    ...(row.last_send_file ? { file: row.last_send_file } : {}),
  };
}

// --- Checked: cached in memory ---

interface Checked {
  at: number;
  account?: AccountStatus;
  reach?: ReachStatus;
}

const cache = new Map<string, Checked>();

export function forget(deviceId?: string) {
  if (deviceId) cache.delete(deviceId);
  else cache.clear();
}

/** A sign-in that just worked (a send, signing in again) needn't be checked. */
export function markSignedIn(deviceId: string) {
  clearExpired(deviceId);
  const cached = cache.get(deviceId);
  if (cached) cached.account = { state: "signed_in" };
}

function withTimeout<T>(work: (signal: AbortSignal) => Promise<T>, ms: number): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new Error(`No answer within ${Math.round(ms / 1000)} seconds`));
    }, ms);
  });
  return Promise.race([work(controller.signal), timeout]).finally(() => clearTimeout(timer));
}

function reachFrom(result: DeviceCheck): ReachStatus | undefined {
  if (result.ready !== undefined) return { state: result.ready ? "ready" : "not_ready" };
  const p = result.presence;
  if (!p) return undefined;
  if (p.online !== undefined) return { state: p.online ? "online" : "offline", ...(p.lastSeen ? { lastSeen: p.lastSeen } : {}) };
  if (p.lastSeen) return { state: "seen", lastSeen: p.lastSeen };
  return undefined;
}

/**
 * Run a device's check. `save` is called when the check changed the
 * device's credentials (a refreshed token), to keep them.
 */
export async function runCheck(
  device: DeviceInfo,
  provider: DeviceProvider,
  save: (credentials: Record<string, string>) => void,
  timeoutMs = CHECK_TIMEOUT_MS,
): Promise<Checked> {
  const at = Date.now();
  if (!provider.check) return { at };
  const before = JSON.stringify(device.credentials);
  const account = hasAccount(device.type);
  try {
    const result = await withTimeout((signal) => provider.check!(device, signal, timeoutMs - 500), timeoutMs);
    if (account) markSignedIn(device.id);
    return {
      at,
      ...(account ? { account: { state: "signed_in" as const } } : {}),
      ...(reachFrom(result) ? { reach: reachFrom(result) } : {}),
    };
  } catch (e: any) {
    if (!account) return { at, reach: { state: "not_ready" } };
    if (e instanceof DeviceAuthError) {
      markExpired(device.id, e.message);
      return { at, account: { state: "expired", message: e.message } };
    }
    return { at, account: { state: "unknown", message: e?.message ?? String(e) } };
  } finally {
    if (JSON.stringify(device.credentials) !== before) save(device.credentials);
  }
}

/** A device's status: checked now if the cache is cold (or `force`). */
export async function deviceStatus(
  device: DeviceInfo,
  provider: DeviceProvider | undefined,
  save: (credentials: Record<string, string>) => void,
  opts: { force?: boolean; check?: boolean } = {},
): Promise<DeviceStatus> {
  let checked = cache.get(device.id);
  const fresh = checked && Date.now() - checked.at < CACHE_MS;
  if (provider && opts.check !== false && (opts.force || !fresh)) {
    checked = await runCheck(device, provider, save);
    cache.set(device.id, checked);
  }

  const row = stored(device.id);
  let account = checked?.account;
  // A sign-in found expired stays so until it works again; a check that
  // couldn't run doesn't hide that.
  if (row?.auth_expired_at && account?.state !== "signed_in") {
    account = { state: "expired", message: row.auth_error ?? account?.message };
  }
  if (!account && hasAccount(device.type) && row?.auth_expired_at) {
    account = { state: "expired", message: row.auth_error ?? undefined };
  }

  const send = lastSend(device.id);
  return {
    ...(account ? { account } : {}),
    ...(checked?.reach ? { reach: checked.reach } : {}),
    ...(send ? { lastSend: send } : {}),
    ...(checked?.at ? { checkedAt: checked.at } : {}),
  };
}
