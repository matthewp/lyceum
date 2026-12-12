import type { APIRoute } from "astro";
import { seriesBooksFeed } from "../../../opds.ts";
import { baseUrl, storage } from "../../../lib/context.ts";
import { json, pageParam } from "../../../lib/http.ts";
import { feed } from "../../../lib/opds-route.ts";

export const GET: APIRoute = ({ params, url }) => {
  if (!/^\d+$/.test(params.id ?? "")) return json({ error: "Not found" }, 404);
  const seriesId = parseInt(params.id!, 10);
  return feed("acquisition", "seriesBooksFeed", () => seriesBooksFeed(baseUrl, storage, seriesId, pageParam(url)), { seriesId });
};
