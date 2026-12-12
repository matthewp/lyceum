import type { APIRoute } from "astro";
import { rootFeed } from "../../opds.ts";
import { baseUrl } from "../../lib/context.ts";
import { feed } from "../../lib/opds-route.ts";

export const GET: APIRoute = () => feed("navigation", "rootFeed", () => rootFeed(baseUrl));
