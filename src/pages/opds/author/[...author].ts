import type { APIRoute } from "astro";
import { authorBooksFeed } from "../../../opds.ts";
import { baseUrl, storage } from "../../../lib/context.ts";
import { pageParam } from "../../../lib/http.ts";
import { feed } from "../../../lib/opds-route.ts";

export const GET: APIRoute = ({ params, url }) => {
  const author = params.author ?? "";
  return feed("acquisition", "authorBooksFeed", () => authorBooksFeed(baseUrl, storage, author, pageParam(url)), { author });
};
