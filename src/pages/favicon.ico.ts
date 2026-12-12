import type { APIRoute } from "astro";
import favicon from "../../static/public/favicon.png?inline";
import { etagged } from "../lib/http.ts";

// Served at the root for Google's favicon indexing. It's a PNG.
const png = Buffer.from(favicon.slice(favicon.indexOf(",") + 1), "base64");

export const GET: APIRoute = ({ request }) => etagged(request, png, "image/png", "public, max-age=86400");
