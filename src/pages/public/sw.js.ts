import type { APIRoute } from "astro";
// The tombstone service worker, which unregisters the one older versions
// installed. It's served with a header that lets it keep that worker's
// scope, "/", or the browser wouldn't update to it.
import sw from "../../assets/sw.js?raw";
import { etagged } from "../../lib/http.ts";

export const GET: APIRoute = ({ request }) => {
  const res = etagged(request, Buffer.from(sw), "text/javascript");
  res.headers.set("Service-Worker-Allowed", "/");
  return res;
};
