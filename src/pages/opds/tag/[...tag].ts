import type { APIRoute } from "astro";
import { tagBooksFeed } from "../../../opds.ts";
import { baseUrl, storage } from "../../../lib/context.ts";
import { pageParam } from "../../../lib/http.ts";
import { feed } from "../../../lib/opds-route.ts";

export const GET: APIRoute = ({ params, url }) => {
  const tag = params.tag ?? "";
  return feed("acquisition", "tagBooksFeed", () => tagBooksFeed(baseUrl, storage, tag, pageParam(url)), { tag });
};
