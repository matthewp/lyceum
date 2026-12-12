import type { APIRoute } from "astro";
import { redirect } from "../../lib/http.ts";

export const POST: APIRoute = () =>
  redirect("/app/login", { "Set-Cookie": "session=; Path=/app; HttpOnly; SameSite=Lax; Max-Age=0" });
