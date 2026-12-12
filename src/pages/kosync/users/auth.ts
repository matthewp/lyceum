import type { APIRoute } from "astro";
import { verifyKosyncAuth } from "../../../kosync.ts";
import { json } from "../../../lib/http.ts";

export const GET: APIRoute = ({ request }) => {
  if (!verifyKosyncAuth(request.headers).ok) return json({ authorized: "DENIED" }, 401);
  return json({ authorized: "OK" });
};
