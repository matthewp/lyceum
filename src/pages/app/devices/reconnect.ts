import type { APIRoute } from "astro";
import { reconnectDevice } from "../../../devices/index.ts";
import { json } from "../../../lib/http.ts";

// Signing a device in again (or finding it on the network again), step 1:
// the same as adding it, for the device that's already there. Step 2 is
// verify, as for adding.
export const POST: APIRoute = async ({ request }) => {
  const params = await request.json();
  try {
    return json(await reconnectDevice(params.name, params.params ?? {}));
  } catch (e: any) {
    return json({ error: e.message }, 400);
  }
};
