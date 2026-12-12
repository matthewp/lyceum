import type { APIRoute } from "astro";
import { addDevice } from "../../../devices/index.ts";
import { json } from "../../../lib/http.ts";

// Adding a device, step 1: start the provider's sign-in or discovery.
export const POST: APIRoute = async ({ request }) => {
  const params = await request.json();
  try {
    return json(await addDevice(params.type, params.name, params.params ?? {}));
  } catch (e: any) {
    return json({ error: e.message }, 400);
  }
};
