import type { APIRoute } from "astro";
import { updateDeviceCredentials } from "../../../../devices/index.ts";
import { json } from "../../../../lib/http.ts";
import { logger } from "../../../../logger.ts";

const log = logger.child({ module: "server" });

// A CrossPoint device's new address, after rediscovery.
export const POST: APIRoute = async ({ params, request }) => {
  const deviceName = params.name ?? "";
  const { ip, port } = await request.json();
  log.info({ device: deviceName, ip, port }, "Update device IP request");
  if (!ip || !port) return json({ error: "ip and port required" }, 400);
  try {
    updateDeviceCredentials(deviceName, { ip, port: String(port) });
    log.info({ device: deviceName, ip, port }, "Device IP updated");
    return json({ ok: true });
  } catch (e: any) {
    log.error({ device: deviceName, err: e.message }, "Update device IP error");
    return json({ error: e.message }, 500);
  }
};
