import type { APIRoute } from "astro";
import { deviceStatuses, verifyDevice } from "../../../devices/index.ts";
import { json } from "../../../lib/http.ts";
import { deviceSummary, statusView } from "../../../lib/device-summary.ts";

// Adding a device (or signing it in again), step 2: the code or the
// picked device.
export const POST: APIRoute = async ({ request }) => {
  const params = await request.json();
  try {
    const device = await verifyDevice(params.name, params.params ?? {});
    const status = (await deviceStatuses([device.name], { check: false })).get(device.name) ?? {};
    // It just signed in.
    if (!status.account && device.type !== "crosspoint") status.account = { state: "signed_in" };
    return json({ type: device.type, ...deviceSummary(device), ...statusView(device.type, device.name, status) });
  } catch (e: any) {
    return json({ error: e.message }, 400);
  }
};
