import type { APIRoute } from "astro";
import { searchFeed } from "../../opds.ts";
import { baseUrl, storage } from "../../lib/context.ts";
import { json, pageParam } from "../../lib/http.ts";
import { feed } from "../../lib/opds-route.ts";

export const GET: APIRoute = ({ url }) => {
  const q = url.searchParams.get("q") ?? "";
  if (!q) return json({ error: "query required" }, 400);
  return feed("acquisition", "searchFeed", () => searchFeed(baseUrl, storage, q, pageParam(url)), { q });
};
