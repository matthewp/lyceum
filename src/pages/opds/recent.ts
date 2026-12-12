import type { APIRoute } from "astro";
import { recentFeed } from "../../opds.ts";
import { baseUrl, storage } from "../../lib/context.ts";
import { pageParam } from "../../lib/http.ts";
import { feed } from "../../lib/opds-route.ts";

export const GET: APIRoute = ({ url }) =>
  feed("acquisition", "recentFeed", () => recentFeed(baseUrl, storage, pageParam(url)));
