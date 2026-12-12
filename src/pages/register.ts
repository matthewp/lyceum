import type { APIRoute } from "astro";
import { registerClient } from "../auth.ts";
import { json } from "../lib/http.ts";

// Dynamic client registration.
export const POST: APIRoute = async ({ request }) => {
  const client = registerClient(await request.json());
  if (!client) return json({ error: "invalid_client_metadata" }, 400);
  return json(client, 201);
};
