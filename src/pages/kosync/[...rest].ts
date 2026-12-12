import type { APIRoute } from "astro";
import { json } from "../../lib/http.ts";

export const ALL: APIRoute = () => json({ error: "Not found" }, 404);
