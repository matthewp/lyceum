import type { APIRoute } from "astro";
import { openSearchDescriptor } from "../../opds.ts";
import { baseUrl } from "../../lib/context.ts";
import { xml } from "../../lib/http.ts";

export const GET: APIRoute = () => xml(openSearchDescriptor(baseUrl), "application/opensearchdescription+xml");
