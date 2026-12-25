import { test, before, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { AddressInfo } from "node:net";

// The state db opens at import, so point it at a scratch directory first.
const dataDir = mkdtempSync(join(tmpdir(), "lyceum-status-"));
process.env.DATA_DIR = dataDir;

const devices = await import("../src/devices/index.ts");
const status = await import("../src/devices/status.ts");
const { stateDb } = await import("../src/state.ts");
const { statusView, shortMessage } = await import("../src/lib/device-summary.ts");
const { bindingPresence } = await import("../src/devices/xteink.ts");
const { probeWebSocket } = await import("../src/devices/crosspoint.ts");

// --- A fake fetch: each test says what each URL answers ---

type Handler = (url: string, init: RequestInit) => Response | Promise<Response>;
const realFetch = globalThis.fetch;
let routes: Array<[RegExp, Handler]> = [];
let calls: Array<{ url: string; init: RequestInit }> = [];

function route(pattern: RegExp, handler: Handler) {
  routes.push([pattern, handler]);
}
const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
const status401 = () => new Response(JSON.stringify({ result_code: 42010012, message: "jwt expired", data: null }), { status: 401 });

before(() => {
  globalThis.fetch = (async (input: any, init: RequestInit = {}) => {
    const url = String(input);
    calls.push({ url, init });
    for (const [p, h] of routes) if (p.test(url)) return h(url, init);
    throw new TypeError(`fetch failed: no route for ${url}`);
  }) as typeof fetch;
});

after(() => {
  globalThis.fetch = realFetch;
  stateDb.close();
  rmSync(dataDir, { recursive: true, force: true });
});

beforeEach(() => {
  routes = [];
  calls = [];
  status.forget();
  stateDb.exec("DELETE FROM device_status; DELETE FROM devices;");
});

function insert(name: string, type: string, credentials: Record<string, string>, id = `id-${name}`) {
  stateDb.prepare("INSERT INTO devices (id, name, type, credentials) VALUES (?, ?, ?, ?)").run(id, name, type, JSON.stringify(credentials));
  return id;
}

const credsOf = (name: string) => devices.getDevice(name)!.credentials;

// --- Wording ---

test("statusView: signed in is green, nothing to do", () => {
  const v = statusView("boox", "Boox", { account: { state: "signed_in" } });
  assert.equal(v.accountText, "Signed in");
  assert.match(v.accountClass, /tag--ok/);
  assert.equal(v.reconnectHidden, true);
  assert.equal(v.sendText, "Nothing sent yet");
});

test("statusView: expired is red and offers signing in again", () => {
  const v = statusView("boox", "My Boox", { account: { state: "expired", message: 'Boox sign-in expired (401): {"result_code":1,"message":"jwt expired"}' } });
  assert.equal(v.accountText, "Sign-in expired");
  assert.match(v.accountClass, /tag--alert/);
  assert.equal(v.expired, true);
  assert.equal(v.reconnectHidden, false);
  assert.equal(v.reconnectLabel, "Sign in again");
  assert.equal(v.reconnectHref, "/app/devices/My%20Boox?reconnect");
  assert.equal(v.accountNote, "Boox sign-in expired (401): jwt expired");
});

test("statusView: a check that couldn't run is neutral", () => {
  const v = statusView("xteink", "X", { account: { state: "unknown", message: "No answer within 4 seconds" } });
  assert.equal(v.accountText, "Couldn't check");
  assert.match(v.accountClass, /tag--quiet/);
  assert.equal(v.expired, false);
  assert.equal(v.reconnectHidden, true);
});

test("statusView: CrossPoint not in transfer mode is grey with a hint, never an error", () => {
  const v = statusView("crosspoint", "X4", { reach: { state: "not_ready" } });
  assert.equal(v.accountHidden, true);
  assert.equal(v.reachText, "Not in transfer mode");
  assert.match(v.reachClass, /tag--quiet/);
  assert.match(v.hint, /Open File Transfer/);
  assert.equal(v.reconnectLabel, "Find device again");
  const ready = statusView("crosspoint", "X4", { reach: { state: "ready" } });
  assert.equal(ready.reachText, "Ready to receive");
  assert.match(ready.reachClass, /tag--ok/);
  assert.equal(ready.hintHidden, true);
});

test("statusView: last send, sent and failed", () => {
  const now = Date.UTC(2026, 11, 24, 12);
  const sent = statusView("boox", "B", { lastSend: { at: now - 2 * 3600_000, ok: true } }, now);
  assert.equal(sent.sendText, "Sent 2 hours ago");
  assert.equal(sent.sendClass, "ok");
  const failed = statusView("boox", "B", { lastSend: { at: now - 60_000, ok: false, error: "the sign-in has expired" } }, now);
  assert.equal(failed.sendText, "Failed 1 minute ago: the sign-in has expired");
  assert.equal(failed.sendClass, "bad");
  const old = statusView("boox", "B", { lastSend: { at: Date.UTC(2026, 11, 6), ok: true } }, now);
  assert.equal(old.sendText, "Sent on 6 Dec");
  const named = statusView("boox", "B", { lastSend: { at: now, ok: true, file: "Dune - Frank Herbert.kepub.epub" } }, now);
  assert.equal(named.sendFile, "Dune - Frank Herbert");
  assert.equal(named.sendFormat, "KEPUB");
});

test("statusView: Xteink presence only when the cloud reports it", () => {
  assert.equal(statusView("xteink", "X", { account: { state: "signed_in" } }).reachHidden, true);
  const now = Date.now();
  const v = statusView("xteink", "X", { reach: { state: "offline", lastSeen: now - 3 * 3600_000 } }, now);
  assert.equal(v.reachText, "Offline · seen 3 hours ago");
  assert.match(v.reachClass, /tag--quiet/);
});

test("shortMessage trims long messages", () => {
  assert.equal(shortMessage("x".repeat(200), 10), `${"x".repeat(9)}…`);
  assert.equal(shortMessage(undefined), "");
});

test("bindingPresence reads what fields there are, and nothing when there are none", () => {
  assert.deepEqual(bindingPresence({ device_id: "a", version: "1.0" }), {});
  assert.deepEqual(bindingPresence({ online: true }), { online: true });
  assert.deepEqual(bindingPresence({ is_online: 0 }), { online: false });
  assert.deepEqual(bindingPresence({ status: "Offline", last_seen: 1766500000 }), { online: false, lastSeen: 1766500000000 });
  assert.deepEqual(bindingPresence({ last_online_time: "2026-12-24T10:00:00Z" }), { lastSeen: Date.parse("2026-12-24T10:00:00Z") });
  assert.deepEqual(bindingPresence({ status: 1 }), {});
});

// --- Boox: the account check ---

test("Boox check: a working token is signed in", async () => {
  insert("Boox", "boox", { token: "t", uid: "u", email: "a@b.c", region: "eu" });
  route(/eur\.boox\.com\/api\/1\/users\/me$/, () => ok({ data: { uid: "u" } }));
  const s = (await devices.deviceStatuses()).get("Boox")!;
  assert.deepEqual(s.account, { state: "signed_in" });
  assert.equal(calls[0].init.headers && (calls[0].init.headers as any).Authorization, "Bearer t");
});

test("Boox check: a refused token is expired, and stays so when the next check can't run", async () => {
  const id = insert("Boox", "boox", { token: "old", uid: "u", email: "a@b.c", region: "us" });
  route(/push\.boox\.com\/api\/1\/users\/me$/, status401);
  const s = (await devices.deviceStatuses()).get("Boox")!;
  assert.equal(s.account?.state, "expired");
  const row = stateDb.prepare("SELECT auth_expired_at FROM device_status WHERE device_id = ?").get(id) as any;
  assert.ok(row.auth_expired_at > 0);

  routes = [];
  route(/users\/me$/, () => { throw new TypeError("fetch failed"); });
  const again = (await devices.deviceStatuses(undefined, { force: true })).get("Boox")!;
  assert.equal(again.account?.state, "expired");
});

test("Boox check: a network failure is 'couldn't check', not expired", async () => {
  insert("Boox", "boox", { token: "t", uid: "u", email: "a@b.c", region: "eu" });
  route(/users\/me$/, () => { throw new TypeError("getaddrinfo ENOTFOUND"); });
  const s = (await devices.deviceStatuses()).get("Boox")!;
  assert.equal(s.account?.state, "unknown");
  assert.match(s.account?.message ?? "", /ENOTFOUND/);
});

test("checks are cached; force checks again", async () => {
  insert("Boox", "boox", { token: "t", uid: "u", email: "a@b.c", region: "eu" });
  route(/users\/me$/, () => ok({ data: { uid: "u" } }));
  await devices.deviceStatuses();
  await devices.deviceStatuses();
  assert.equal(calls.length, 1);
  await devices.deviceStatuses(undefined, { force: true });
  assert.equal(calls.length, 2);
  await devices.deviceStatuses(undefined, { force: true, check: false });
  assert.equal(calls.length, 2);
});

test("a check that hangs gives up after the timeout", async () => {
  const device = { id: "slow", name: "Slow", type: "boox", credentials: {} };
  const provider = {
    startAuth: async () => ({ message: "" }),
    completeAuth: async () => device,
    sendFile: async () => {},
    check: () => new Promise<never>(() => {}),
  };
  const t0 = Date.now();
  const checked = await status.runCheck(device, provider, () => {}, 200);
  assert.ok(Date.now() - t0 < 1000);
  assert.equal(checked.account?.state, "unknown");
  assert.match(checked.account?.message ?? "", /No answer/);
});

// --- Boox: a send refused for its sign-in ---

test("a Boox send refused with 401 records the failure and marks the sign-in expired", async () => {
  insert("Boox", "boox", { token: "old", uid: "u", email: "a@b.c", region: "eu" });
  route(/\/api\/1\//, status401);
  await assert.rejects(
    () => devices.sendToDevice("Boox", Buffer.from("x"), "book.epub"),
    (e: any) => e instanceof devices.DeviceAuthError && /sign-in has expired/.test(e.message),
  );
  const s = (await devices.deviceStatuses(undefined, { check: false })).get("Boox")!;
  assert.equal(s.account?.state, "expired");
  assert.equal(s.lastSend?.ok, false);
  assert.equal(s.lastSend?.file, "book.epub");
  assert.match(s.lastSend?.error ?? "", /sign-in has expired/);
});

// --- Xteink: refreshed tokens are kept ---

test("Xteink check refreshes an expired token and saves the new one", async () => {
  insert("X3", "xteink", { access_token: "a1", refresh_token: "r1", device_id: "dev-1", email: "x@y.z" });
  route(/\/api\/v1\/device\/binding$/, (url, init) =>
    (init.headers as any).Authorization === "Bearer a2" ? ok({ data: [{ device_id: "dev-1", version: "2.0" }] }) : new Response("{}", { status: 401 }));
  route(/\/auth\/refresh$/, (url, init) =>
    (init.headers as any).Authorization === "Bearer r1" ? ok({ access_token: "a2", refresh_token: "r2" }) : new Response("{}", { status: 401 }));
  const s = (await devices.deviceStatuses()).get("X3")!;
  assert.deepEqual(s.account, { state: "signed_in" });
  assert.equal(s.reach, undefined);
  assert.equal(credsOf("X3").access_token, "a2");
  assert.equal(credsOf("X3").refresh_token, "r2");
});

test("Xteink check: a refresh that fails is expired", async () => {
  insert("X3", "xteink", { access_token: "a1", refresh_token: "r1", device_id: "dev-1", email: "x@y.z" });
  route(/\/api\/v1\/device\/binding$/, () => new Response("{}", { status: 401 }));
  route(/\/auth\/refresh$/, () => new Response("{}", { status: 401 }));
  const s = (await devices.deviceStatuses()).get("X3")!;
  assert.equal(s.account?.state, "expired");
});

test("Xteink check reports the device being online when the binding says so", async () => {
  insert("X3", "xteink", { access_token: "a1", refresh_token: "r1", device_id: "dev-1", email: "x@y.z" });
  route(/\/api\/v1\/device\/binding$/, () => ok({ data: [{ device_id: "dev-1", online: false, last_seen: 1766500000 }] }));
  const s = (await devices.deviceStatuses()).get("X3")!;
  assert.deepEqual(s.reach, { state: "offline", lastSeen: 1766500000000 });
});

test("an Xteink send that refreshes its token saves it, and records the send", async () => {
  insert("X3", "xteink", { access_token: "a1", refresh_token: "r1", device_id: "dev-1", email: "x@y.z" });
  const authed = (init: RequestInit) => (init.headers as any).Authorization === "Bearer a2";
  route(/\/auth\/refresh$/, () => ok({ access_token: "a2" }));
  route(/\/api\/v1\/upload$/, (u, init) => authed(init) ? ok({ download_url: "http://files/1" }) : new Response("{}", { status: 401 }));
  route(/\/api\/v1\/device\/tasks$/, (u, init) => authed(init) ? ok({}) : new Response("{}", { status: 401 }));
  const result = await devices.sendToDevice("X3", Buffer.from("book"), "book.epub");
  assert.deepEqual(result, { ok: true });
  assert.equal(credsOf("X3").access_token, "a2");
  assert.equal(credsOf("X3").refresh_token, "r1");
  const s = (await devices.deviceStatuses(undefined, { check: false })).get("X3")!;
  assert.equal(s.lastSend?.ok, true);
});

// --- CrossPoint: in transfer mode or not ---

// Just enough of a WebSocket server to accept a connection.
function fakeCrossPoint(): Promise<Server> {
  const server = createServer();
  server.on("upgrade", (req, socket) => {
    const accept = createHash("sha1").update(`${req.headers["sec-websocket-key"]}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`).digest("base64");
    socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`);
    socket.on("data", () => socket.end());
    socket.on("error", () => {});
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}

test("CrossPoint: answering its WebSocket is ready to receive; not answering is not in transfer mode", async () => {
  const server = await fakeCrossPoint();
  const port = (server.address() as AddressInfo).port;
  try {
    assert.equal(await probeWebSocket("127.0.0.1", port, 2000), true);
    insert("X4", "crosspoint", { ip: "127.0.0.1", port: String(port) });
    const s = (await devices.deviceStatuses()).get("X4")!;
    assert.deepEqual(s.reach, { state: "ready" });
    assert.equal(s.account, undefined);
  } finally {
    await new Promise((r) => server.close(r));
  }
  const closed = (await devices.deviceStatuses(undefined, { force: true })).get("X4")!;
  assert.deepEqual(closed.reach, { state: "not_ready" });
});

// --- Signing in again ---

test("reconnecting a Boox starts from its saved email and region, then replaces its credentials in place", async () => {
  const id = insert("Boox", "boox", { token: "old", uid: "u", email: "a@b.c", region: "us" });
  status.markExpired(id, "Boox sign-in expired (401)");
  route(/push\.boox\.com\/api\/1\/users\/sendMobileCode$/, () => ok({}));
  route(/push\.boox\.com\/api\/1\/users\/signupByPhoneOrEmail$/, () => ok({ data: { token: "new" } }));
  route(/push\.boox\.com\/api\/1\/users\/me$/, () => ok({ data: { uid: "u" } }));

  const started = await devices.reconnectDevice("Boox");
  assert.equal(started.type, "boox");
  assert.deepEqual(JSON.parse(String(calls[0].init.body)), { mobi: "a@b.c" });
  assert.equal(devices.isReconnecting("Boox"), true);

  const device = await devices.verifyDevice("Boox", { code: "123456" });
  assert.equal(device.id, id);
  assert.equal(devices.listDevices().length, 1);
  assert.deepEqual(credsOf("Boox"), { token: "new", uid: "u", email: "a@b.c", region: "us" });
  const s = (await devices.deviceStatuses(undefined, { check: false })).get("Boox")!;
  assert.notEqual(s.account?.state, "expired");
  assert.equal(devices.isReconnecting("Boox"), false);
});

test("reconnecting can change the saved region", async () => {
  insert("Boox", "boox", { token: "old", uid: "u", email: "a@b.c", region: "us" });
  route(/eur\.boox\.com\/api\/1\/users\/sendMobileCode$/, () => ok({}));
  await devices.reconnectDevice("Boox", { region: "eu", email: "" });
  assert.match(calls[0].url, /eur\.boox\.com/);
  assert.deepEqual(JSON.parse(String(calls[0].init.body)), { mobi: "a@b.c" });
});

test("reconnecting an Xteink signs in with the saved email and lists its devices", async () => {
  const id = insert("X3", "xteink", { access_token: "a1", refresh_token: "r1", device_id: "dev-2", email: "x@y.z" });
  route(/\/auth\/login$/, (u, init) => {
    assert.deepEqual(JSON.parse(String(init.body)), { email: "x@y.z", password: "pw" });
    return ok({ access_token: "a9", refresh_token: "r9" });
  });
  route(/\/api\/v1\/device\/binding$/, () => ok({ data: [{ device_id: "dev-1", version: "1" }, { device_id: "dev-2", version: "2" }] }));
  const started = await devices.reconnectDevice("X3", { password: "pw" });
  assert.deepEqual(started.choices, ["dev-1 (1)", "dev-2 (2)"]);
  const device = await devices.verifyDevice("X3", { code: "2" });
  assert.equal(device.id, id);
  assert.deepEqual(credsOf("X3"), { access_token: "a9", refresh_token: "r9", device_id: "dev-2", email: "x@y.z" });
});

test("finding a CrossPoint device again updates its address, keeping its id", async () => {
  const id = insert("X4", "crosspoint", { ip: "10.0.0.5", port: "81" });
  const started = await devices.reconnectDevice("X4", { ip: "10.0.0.9", port: "82" });
  assert.deepEqual(started.devices, [{ ip: "10.0.0.9", port: 82 }]);
  const device = await devices.verifyDevice("X4", { selection: "1" });
  assert.equal(device.id, id);
  assert.deepEqual(credsOf("X4"), { ip: "10.0.0.9", port: "82" });
});

test("reconnecting a device that isn't there fails; adding one with its name still does", async () => {
  await assert.rejects(() => devices.reconnectDevice("Nope"), /not found/);
  insert("Boox", "boox", { token: "t", uid: "u", email: "a@b.c", region: "eu" });
  await assert.rejects(() => devices.addDevice("boox", "Boox", { email: "a@b.c" }), /already exists/);
});

test("removing a device removes its status", async () => {
  const id = insert("Boox", "boox", { token: "t", uid: "u", email: "a@b.c", region: "eu" });
  status.recordSend(id, true, "a.epub");
  devices.removeDevice("Boox");
  assert.equal(stateDb.prepare("SELECT COUNT(*) AS n FROM device_status").get().n, 0);
});
