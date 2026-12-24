import { randomUUID } from "node:crypto";
import { logger as root } from "../logger.ts";
import { stateDb } from "../state.ts";
import { BooxProvider } from "./boox.ts";
import { CrossPointConnectionError, CrossPointProvider, discoverCrossPointDevices } from "./crosspoint.ts";
import { XteinkProvider } from "./xteink.ts";
import { DeviceAuthError } from "./errors.ts";
import * as status from "./status.ts";
import type { DeviceStatus } from "./status.ts";

export { DeviceAuthError } from "./errors.ts";
export type { DeviceStatus } from "./status.ts";

const log = root.child({ module: "devices" });

// --- Interfaces ---

export interface DiscoveredDevice {
  ip: string;
  port: number;
}

export interface StartAuthResult {
  message: string;
  /** CrossPoint devices found on the network, to pick from. */
  devices?: DiscoveredDevice[];
  /** Xteink devices bound to the account, to pick from (1-based). */
  choices?: string[];
}

/** What a device's check found. It throws DeviceAuthError if the sign-in is refused. */
export interface DeviceCheck {
  /** The cloud sign-in works. */
  account?: true;
  /** CrossPoint: it's on its File Transfer screen and answering. */
  ready?: boolean;
  /** What the cloud says about the device itself, if anything. */
  presence?: { online?: boolean; lastSeen?: number };
}

export interface DeviceProvider {
  startAuth(params: Record<string, string>): Promise<StartAuthResult>;
  completeAuth(params: Record<string, string>): Promise<DeviceInfo>;
  sendFile(device: DeviceInfo, file: Buffer, filename: string): Promise<void>;
  check?(device: DeviceInfo, signal: AbortSignal, timeoutMs?: number): Promise<DeviceCheck>;
  /** The saved details signing in again starts from (email, region). */
  reconnectParams?(device: DeviceInfo): Record<string, string>;
}

export interface DeviceInfo {
  id: string;
  name: string;
  type: string;
  credentials: Record<string, string>;
}

interface PendingAuth {
  type: string;
  params: Record<string, string>;
  /** Signing an existing device in again: its credentials get replaced. */
  reconnect?: boolean;
}

// --- Provider registry ---

const providers: Record<string, DeviceProvider> = {
  boox: new BooxProvider(),
  crosspoint: new CrossPointProvider(),
  xteink: new XteinkProvider(),
};

// --- Pending auth state (in-memory only) ---

const pendingAuths = new Map<string, PendingAuth>();

// --- Public API ---

export async function addDevice(
  type: string,
  name: string,
  params: Record<string, string>,
): Promise<StartAuthResult> {
  const provider = providers[type];
  if (!provider) throw new Error(`Unknown device type: ${type}. Supported: ${Object.keys(providers).join(", ")}`);

  const existing = stateDb.prepare("SELECT 1 FROM devices WHERE name = ?").get(name);
  if (existing) throw new Error(`Device "${name}" already exists`);

  const result = await provider.startAuth(params);
  pendingAuths.set(name, { type, params });
  return result;
}

/**
 * Start signing an existing device in again (or, for CrossPoint, finding
 * it on the network again): the same steps as adding it, starting from its
 * saved email and region. verifyDevice finishes it, keeping the device's
 * name and id and replacing its credentials.
 */
export async function reconnectDevice(
  name: string,
  params: Record<string, string> = {},
): Promise<StartAuthResult & { type: string }> {
  const device = getDevice(name);
  if (!device) throw new Error(`Device "${name}" not found`);
  const provider = providers[device.type];
  if (!provider) throw new Error(`No provider for device type "${device.type}"`);

  const merged = { ...(provider.reconnectParams?.(device) ?? {}), ...dropEmpty(params) };
  const result = await provider.startAuth(merged);
  pendingAuths.set(name, { type: device.type, params: merged, reconnect: true });
  return { type: device.type, ...result };
}

function dropEmpty(params: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""));
}

export function isReconnecting(name: string): boolean {
  return pendingAuths.get(name)?.reconnect === true;
}

export async function verifyDevice(
  name: string,
  params: Record<string, string>,
): Promise<DeviceInfo> {
  const pending = pendingAuths.get(name);
  if (!pending) throw new Error(`No pending auth for device "${name}". Call add_device (or reconnect_device) first.`);

  const provider = providers[pending.type];
  const merged = { ...pending.params, ...params };
  const info = await provider.completeAuth(merged);

  if (pending.reconnect) {
    const existing = getDevice(name);
    if (!existing) {
      pendingAuths.delete(name);
      throw new Error(`Device "${name}" not found`);
    }
    updateDeviceCredentials(name, info.credentials);
    pendingAuths.delete(name);
    status.forget(existing.id);
    if (status.hasAccount(existing.type)) status.markSignedIn(existing.id);
    log.info({ name, type: pending.type }, "Device signed in again");
    return { ...existing, credentials: info.credentials };
  }

  const device: DeviceInfo = {
    id: randomUUID(),
    name,
    type: pending.type,
    credentials: info.credentials,
  };

  stateDb.prepare("INSERT INTO devices (id, name, type, credentials) VALUES (?, ?, ?, ?)").run(device.id, device.name, device.type, JSON.stringify(device.credentials));
  pendingAuths.delete(name);

  log.info({ name, type: pending.type }, "Device added");
  return device;
}

export function listDevices(): { id: string; name: string; type: string }[] {
  return stateDb.prepare("SELECT id, name, type FROM devices").all() as { id: string; name: string; type: string }[];
}

export function getDevice(name: string): DeviceInfo | undefined {
  const row = stateDb.prepare("SELECT id, name, type, credentials FROM devices WHERE name = ?").get(name) as { id: string; name: string; type: string; credentials: string } | undefined;
  if (!row) return undefined;
  return { id: row.id, name: row.name, type: row.type, credentials: JSON.parse(row.credentials) };
}

export function removeDevice(name: string): void {
  const device = getDevice(name);
  if (device) status.forget(device.id);
  const result = stateDb.prepare("DELETE FROM devices WHERE name = ?").run(name);
  if (result.changes === 0) throw new Error(`Device "${name}" not found`);
  log.info({ name }, "Device removed");
}

export interface SendToDeviceResult {
  ok: true;
}

export interface SendToDeviceRediscovery {
  needsRediscovery: true;
  devices: DiscoveredDevice[];
}

/** Replace a device's credentials (a new address, a new sign-in); it's checked afresh. */
export function updateDeviceCredentials(name: string, credentials: Record<string, string>): void {
  writeCredentials(name, credentials);
  const device = getDevice(name);
  if (device) status.forget(device.id);
  log.info({ name }, "Updated device credentials");
}

function writeCredentials(name: string, credentials: Record<string, string>) {
  const result = stateDb.prepare("UPDATE devices SET credentials = ? WHERE name = ?").run(JSON.stringify(credentials), name);
  if (result.changes === 0) throw new Error(`Device "${name}" not found`);
}

export async function sendToDevice(
  deviceName: string,
  file: Buffer,
  filename: string,
): Promise<SendToDeviceResult | SendToDeviceRediscovery> {
  const device = getDevice(deviceName);
  if (!device) throw new Error(`Device "${deviceName}" not found`);

  const provider = providers[device.type];
  if (!provider) throw new Error(`No provider for device type "${device.type}"`);

  const before = JSON.stringify(device.credentials);
  try {
    await provider.sendFile(device, file, filename);
    log.info({ device: deviceName }, "Sent to device");
    status.recordSend(device.id, true, filename);
    if (status.hasAccount(device.type)) status.markSignedIn(device.id);
    return { ok: true };
  } catch (e: any) {
    const auth = e instanceof DeviceAuthError;
    const unreachable = e instanceof CrossPointConnectionError;
    status.recordSend(device.id, false, filename,
      auth ? "the sign-in has expired" : unreachable ? "the device wasn't in transfer mode at its saved address" : e?.message ?? String(e));
    if (auth) {
      status.markExpired(device.id, e.message);
      throw new DeviceAuthError(`${deviceName}'s sign-in has expired. Sign in again to keep sending to it.`, e.status);
    }
    if (e instanceof CrossPointConnectionError) {
      log.info({ device: deviceName }, "CrossPoint connection failed, running rediscovery");
      const devices = await discoverCrossPointDevices();
      return { needsRediscovery: true, devices };
    }
    throw e;
  } finally {
    // A send can refresh a token on the way; keep it.
    if (JSON.stringify(device.credentials) !== before) saveCredentials(deviceName, device.credentials);
  }
}

// Refreshed tokens: the sign-in is the same, so what's known still holds.
function saveCredentials(name: string, credentials: Record<string, string>) {
  try {
    writeCredentials(name, credentials);
    log.info({ name }, "Saved refreshed credentials");
  } catch (e: any) {
    log.warn({ name, err: e.message }, "Couldn't save refreshed credentials");
  }
}

/**
 * Each device's status (sign-in, whether it's reachable, last send), all
 * checked at once; a check takes at most a few seconds and is cached for a
 * few minutes. `force` checks again; `check: false` only reads what's known.
 */
export async function deviceStatuses(
  names?: string[],
  opts: { force?: boolean; check?: boolean } = {},
): Promise<Map<string, DeviceStatus>> {
  const all = (names ?? listDevices().map((d) => d.name))
    .map((n) => getDevice(n))
    .filter((d): d is DeviceInfo => d !== undefined);
  const entries = await Promise.all(all.map(async (d) => {
    const s = await status.deviceStatus(d, providers[d.type], (c) => saveCredentials(d.name, c), opts);
    return [d.name, s] as const;
  }));
  return new Map(entries);
}
