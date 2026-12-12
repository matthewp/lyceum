import type { APIRoute } from "astro";
import { exchangeCode } from "../auth.ts";
import { json } from "../lib/http.ts";

export const POST: APIRoute = async ({ request }) => {
  const body = new URLSearchParams(await request.text());
  if (body.get("grant_type") !== "authorization_code") {
    return json({ error: "unsupported_grant_type" }, 400);
  }
  const token = exchangeCode(body.get("code") ?? "", body.get("client_id") ?? "", body.get("redirect_uri") ?? "");
  if (!token) return json({ error: "invalid_grant" }, 400);
  return json({ access_token: token, token_type: "Bearer", expires_in: 31536000 });
};
