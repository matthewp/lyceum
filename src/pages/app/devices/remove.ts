import type { APIRoute } from "astro";
import { removeDevice } from "../../../devices/index.ts";
import { json } from "../../../lib/http.ts";

export const POST: APIRoute = async ({ request }) => {
  const params = await request.json();
  try {
    removeDevice(params.name);
    return json({ ok: true });
  } catch (e: any) {
    return json({ error: e.message }, 400);
  }
};
