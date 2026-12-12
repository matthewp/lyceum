import type { APIRoute } from "astro";
import { verifyDevice } from "../../../devices/index.ts";
import { json } from "../../../lib/http.ts";
import { deviceSummary } from "../../../lib/device-summary.ts";

// Adding a device, step 2: the code or the picked device.
export const POST: APIRoute = async ({ request }) => {
  const params = await request.json();
  try {
    const device = await verifyDevice(params.name, params.params ?? {});
    return json({ type: device.type, ...deviceSummary(device) });
  } catch (e: any) {
    return json({ error: e.message }, 400);
  }
};
