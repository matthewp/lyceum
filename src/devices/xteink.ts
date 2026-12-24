import { logger as root } from "../logger.ts";
import { DeviceAuthError, isAuthStatus } from "./errors.ts";
import type { DeviceProvider, DeviceInfo, DeviceCheck } from "./index.ts";

const log = root.child({ module: "xteink" });

const API_BASE = "http://8.130.157.48:8000";

const HEADERS = {
  "Content-Type": "application/json; charset=UTF-8",
  "User-Agent": "okhttp/4.12.0",
};

interface TokenSet {
  access_token: string;
  refresh_token: string;
}

async function xteinkFetch(
  path: string,
  opts: RequestInit = {},
  tokens?: TokenSet,
): Promise<any> {
  const headers: Record<string, string> = {
    ...HEADERS,
    ...(opts.headers as Record<string, string> ?? {}),
  };
  if (tokens) headers["Authorization"] = `Bearer ${tokens.access_token}`;

  let res = await request(`${API_BASE}${path}`, { ...opts, headers });

  // Auto-refresh on 401. The new tokens go into `tokens`, for the caller to
  // save; a refresh that fails means signing in again.
  if (res.status === 401 && tokens) {
    if (!tokens.refresh_token) throw new DeviceAuthError("Xteink sign-in expired (401)", 401);
    log.info("Access token expired, refreshing");
    const refreshRes = await request(`${API_BASE}/auth/refresh`, {
      method: "POST",
      headers: { ...HEADERS, Authorization: `Bearer ${tokens.refresh_token}` },
      signal: opts.signal,
    });
    const refreshData = refreshRes.ok ? await refreshRes.json().catch(() => null) as any : null;
    if (!refreshData?.access_token) {
      log.warn({ status: refreshRes.status }, "Token refresh failed");
      throw new DeviceAuthError(`Xteink sign-in expired (refresh failed, ${refreshRes.status})`, 401);
    }
    tokens.access_token = refreshData.access_token;
    if (refreshData.refresh_token) tokens.refresh_token = refreshData.refresh_token;
    headers["Authorization"] = `Bearer ${tokens.access_token}`;
    res = await request(`${API_BASE}${path}`, { ...opts, headers });
  }

  if (!res.ok) {
    const body = await res.text();
    log.error({ path, status: res.status }, "Request failed");
    if (tokens && isAuthStatus(res.status)) {
      throw new DeviceAuthError(`Xteink sign-in expired (${res.status}): ${body}`, res.status);
    }
    throw new Error(`Xteink API error (${res.status}): ${body}`);
  }
  return res.json();
}

async function request(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (e: any) {
    throw new Error(`Xteink request failed: ${e.cause?.message ?? e.message}`);
  }
}

/**
 * Whether XT Cloud says the device is online, or when it last was, if the
 * binding entry says so at all. Sends are queued in the cloud, so this is
 * only ever shown as information, never as a fault.
 */
export function bindingPresence(entry: any): { online?: boolean; lastSeen?: number } {
  if (!entry || typeof entry !== "object") return {};
  const out: { online?: boolean; lastSeen?: number } = {};
  for (const key of ["online", "is_online", "isOnline", "online_status", "onlineStatus", "status"]) {
    const v = entry[key];
    if (typeof v === "boolean") { out.online = v; break; }
    if (key !== "status" && (v === 0 || v === 1)) { out.online = v === 1; break; }
    if (typeof v === "string" && /^(online|offline)$/i.test(v)) { out.online = v.toLowerCase() === "online"; break; }
  }
  for (const key of ["last_seen", "lastSeen", "last_online", "last_online_time", "lastOnlineTime", "last_active", "last_active_time", "last_heartbeat", "heartbeat_time"]) {
    const t = toMillis(entry[key]);
    if (t) { out.lastSeen = t; break; }
  }
  return out;
}

function toMillis(v: unknown): number | undefined {
  if (typeof v === "number" && v > 0) return v < 1e12 ? v * 1000 : v;
  if (typeof v === "string" && v) {
    if (/^\d+$/.test(v)) return toMillis(Number(v));
    const t = Date.parse(v);
    return Number.isNaN(t) ? undefined : t;
  }
  return undefined;
}

let loggedBindingKeys = false;

export class XteinkProvider implements DeviceProvider {
  // In-memory storage for tokens between startAuth and completeAuth
  private pendingTokens = new Map<string, { tokens: TokenSet; devices: any[] }>();

  async startAuth(params: Record<string, string>): Promise<{ message: string; choices?: string[] }> {
    const email = params.email;
    const password = params.password;
    if (!email || !password) throw new Error("email and password are required");

    // Login
    const loginResult = await xteinkFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    if (!loginResult.access_token) {
      throw new Error("Login failed: no access token returned");
    }

    const tokens: TokenSet = {
      access_token: loginResult.access_token,
      refresh_token: loginResult.refresh_token ?? "",
    };

    // List bound devices
    const bindingResult = await xteinkFetch("/api/v1/device/binding", {}, tokens);
    const devices = bindingResult.data ?? [];

    // Store for completeAuth
    this.pendingTokens.set(email, { tokens, devices });

    if (devices.length === 0) {
      return {
        message: `Logged in successfully but no devices are bound to this account. Bind your device in the Xteink app first, then try again.`,
      };
    }

    const choices = devices.map((d: any) => d.version ? `${d.device_id} (${d.version})` : String(d.device_id));
    if (devices.length === 1) {
      return {
        message: `Logged in. Found 1 device: "${devices[0].device_id}" (${devices[0].version}). Use verify_device with the code "1" to confirm.`,
        choices,
      };
    }

    const deviceList = devices
      .map((d: any, i: number) => `${i + 1}. ${d.device_id} (${d.version})`)
      .join("\n");
    return {
      message: `Logged in. Found ${devices.length} devices:\n${deviceList}\nUse verify_device with the number of the device you want to use.`,
      choices,
    };
  }

  async completeAuth(params: Record<string, string>): Promise<DeviceInfo> {
    const email = params.email;
    if (!email) throw new Error("email is required");

    const pending = this.pendingTokens.get(email);
    if (!pending) throw new Error("No pending auth. Call add_device first.");

    const { tokens, devices } = pending;
    if (devices.length === 0) {
      throw new Error("No devices bound to this account");
    }

    const selection = parseInt(params.code ?? "1", 10) - 1;
    if (selection < 0 || selection >= devices.length) {
      throw new Error(`Invalid selection. Choose 1-${devices.length}.`);
    }

    const device = devices[selection];
    this.pendingTokens.delete(email);

    return {
      id: "",
      name: "",
      type: "xteink",
      credentials: {
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        device_id: device.device_id,
        email,
      },
    };
  }

  /**
   * Whether the sign-in still works, by listing the bound devices (which
   * refreshes the token if it needs it), and whatever the cloud says about
   * the device being online.
   */
  async check(device: DeviceInfo, signal: AbortSignal): Promise<DeviceCheck> {
    const tokens: TokenSet = {
      access_token: device.credentials.access_token ?? "",
      refresh_token: device.credentials.refresh_token ?? "",
    };
    try {
      const result = await xteinkFetch("/api/v1/device/binding", { signal }, tokens);
      const entries: any[] = Array.isArray(result?.data) ? result.data : [];
      const entry = entries.find((d) => String(d?.device_id) === String(device.credentials.device_id));
      if (entry && !loggedBindingKeys) {
        loggedBindingKeys = true;
        log.info({ fields: Object.keys(entry) }, "XT Cloud binding entry fields");
      }
      const presence = bindingPresence(entry);
      return {
        account: true,
        ...(presence.online !== undefined || presence.lastSeen ? { presence } : {}),
      };
    } finally {
      keepTokens(device, tokens);
    }
  }

  reconnectParams(device: DeviceInfo): Record<string, string> {
    const { email } = device.credentials;
    return email ? { email } : {};
  }

  async sendFile(device: DeviceInfo, file: Buffer, filename: string): Promise<void> {
    const tokens: TokenSet = {
      access_token: device.credentials.access_token,
      refresh_token: device.credentials.refresh_token,
    };
    const deviceId = device.credentials.device_id;

    // Step 1: Upload file via multipart form
    const boundary = `----NodeFormBoundary${crypto.randomUUID().replace(/-/g, "")}`;
    const parts: Buffer[] = [];

    // device_id field
    parts.push(Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="device_id"\r\n\r\n${deviceId}\r\n`
    ));

    // file field
    parts.push(Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${filename}"\r\nContent-Type: application/octet-stream\r\n\r\n`
    ));
    parts.push(file);
    parts.push(Buffer.from(`\r\n--${boundary}--\r\n`));

    const body = Buffer.concat(parts);

    log.info({ bytes: file.length }, "Uploading to Xteink");
    try {
      await this.upload(deviceId, boundary, body, filename, file.length, tokens);
    } finally {
      // Refreshed tokens go back on the device, for the caller to save.
      keepTokens(device, tokens);
    }
    log.info("Send complete");
  }

  private async upload(deviceId: string, boundary: string, body: Buffer, filename: string, size: number, tokens: TokenSet): Promise<void> {
    const uploadResult = await xteinkFetch("/api/v1/upload", {
      method: "POST",
      headers: { "Content-Type": `multipart/form-data; boundary=${boundary}` },
      body: body as unknown as BodyInit,
    }, tokens);

    if (!uploadResult.download_url) {
      throw new Error("Upload failed: no download URL returned");
    }

    // Step 2: Create device task
    const now = new Date();
    const datePath = `${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}-${now.getFullYear()}`;
    const savePath = `/Pushed Files/${datePath}/${filename}`;

    log.info("Creating device task");
    await xteinkFetch("/api/v1/device/tasks", {
      method: "POST",
      body: JSON.stringify({
        device_id: deviceId,
        file_url: uploadResult.download_url,
        save_path: savePath,
        size,
        type: "file_transfer",
      }),
    }, tokens);
  }
}

function keepTokens(device: DeviceInfo, tokens: TokenSet) {
  device.credentials.access_token = tokens.access_token;
  device.credentials.refresh_token = tokens.refresh_token;
}
