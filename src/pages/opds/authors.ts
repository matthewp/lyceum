import type { APIRoute } from "astro";
import { authorsFeed } from "../../opds.ts";
import { baseUrl, storage } from "../../lib/context.ts";
import { feed } from "../../lib/opds-route.ts";

export const GET: APIRoute = () => feed("navigation", "authorsFeed", () => authorsFeed(baseUrl, storage));
