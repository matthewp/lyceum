import type { APIRoute } from "astro";
import { storage } from "../../../lib/context.ts";
import { etagged, json } from "../../../lib/http.ts";
import { logger } from "../../../logger.ts";

const log = logger.child({ module: "opds" });

export const GET: APIRoute = async ({ params, request }) => {
  if (!/^\d+$/.test(params.id ?? "")) return json({ error: "Not found" }, 404);
  const bookId = parseInt(params.id!, 10);
  try {
    const cover = await storage.getBookCover(bookId);
    if (!cover) return new Response(null, { status: 404 });
    return etagged(request, cover, "image/jpeg");
  } catch (err) {
    log.error({ err, bookId }, "OPDS cover fetch failed");
    return new Response(null, { status: 500 });
  }
};
