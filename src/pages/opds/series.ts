import type { APIRoute } from "astro";
import { seriesFeed } from "../../opds.ts";
import { baseUrl, storage } from "../../lib/context.ts";
import { feed } from "../../lib/opds-route.ts";

export const GET: APIRoute = () => feed("navigation", "seriesFeed", () => seriesFeed(baseUrl, storage));
