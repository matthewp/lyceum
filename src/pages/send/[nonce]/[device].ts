import type { APIRoute } from "astro";
import { verifySignedUrl } from "../../../auth.ts";
import { DeviceAuthError, sendToDevice } from "../../../devices/index.ts";
import { json } from "../../../lib/http.ts";
import { parseMultipart } from "../../../multipart.ts";
import { logger } from "../../../logger.ts";

const log = logger.child({ module: "send-file" });

// A link from the MCP tool get_send_file_link: whoever holds it can send one
// file to one device, without the file going into the library. Each link
// works once (signatures are remembered until they expire).
const used = new Map<string, number>();

function forget(now: number) {
  for (const [sig, expires] of used) if (expires < now) used.delete(sig);
}

function safeName(name: string | null | undefined): string {
  const base = (name ?? "").split(/[\\/]/).pop()?.replace(/[^\w.\- ()'&,]+/g, "_").trim();
  return base || "document.epub";
}

const send: APIRoute = async ({ request, url, params }) => {
  const expires = url.searchParams.get("expires") ?? "";
  const sig = url.searchParams.get("sig") ?? "";
  if (!verifySignedUrl(url.pathname, expires, sig)) {
    return json({ error: "Invalid or expired send link" }, 403);
  }
  const now = Math.floor(Date.now() / 1000);
  forget(now);
  if (used.has(sig)) return json({ error: "This send link has already been used" }, 410);

  const device = decodeURIComponent(params.device ?? "");
  const body = Buffer.from(await request.arrayBuffer());
  const type = request.headers.get("content-type") ?? "";

  let filename = url.searchParams.get("filename");
  let data = body;
  if (type.startsWith("multipart/form-data")) {
    const file = parseMultipart(body, type);
    if (!file) return json({ error: "No file in the form" }, 400);
    filename ??= file.filename;
    data = file.data;
  }
  if (data.length === 0) return json({ error: "No file received" }, 400);
  filename = safeName(filename);

  used.set(sig, parseInt(expires, 10));
  try {
    const result = await sendToDevice(device, data, filename);
    if ("needsRediscovery" in result) {
      used.delete(sig);
      const found = result.devices.map((d) => `${d.ip}:${d.port}`);
      return json({
        error: `Could not connect to "${device}"; its IP address may have changed.`,
        devices_found: found,
      }, 502);
    }
    log.info({ device, filename, bytes: data.length }, "Sent a file that isn't in the library");
    return json({ ok: true, device, filename });
  } catch (e: any) {
    // A failed send can be tried again with the same link.
    used.delete(sig);
    if (e instanceof DeviceAuthError) {
      return json({ error: `${e.message} Use reconnect_device to sign it in again.`, sign_in_expired: true }, 401);
    }
    log.error({ err: e, device, filename }, "Send failed");
    return json({ error: e.message }, 500);
  }
};

export const PUT = send;
export const POST = send;
