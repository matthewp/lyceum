import type { APIRoute } from "astro";
import { deviceStatuses } from "../../../devices/index.ts";

// "Check again": check a device (or all of them) now, then go back.
export const POST: APIRoute = async ({ request }) => {
  const form = new URLSearchParams(await request.text());
  const name = form.get("name");
  const back = form.get("back") ?? "";
  await deviceStatuses(name ? [name] : undefined, { force: true });
  const to = back.startsWith("/app/devices") ? back : "/app/devices";
  return new Response(null, { status: 303, headers: { Location: to } });
};
