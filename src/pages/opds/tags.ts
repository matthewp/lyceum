import type { APIRoute } from "astro";
import { tagsFeed } from "../../opds.ts";
import { baseUrl, storage } from "../../lib/context.ts";
import { feed } from "../../lib/opds-route.ts";

export const GET: APIRoute = () => feed("navigation", "tagsFeed", () => tagsFeed(baseUrl, storage));
