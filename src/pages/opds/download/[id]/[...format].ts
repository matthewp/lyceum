import type { APIRoute } from "astro";
import { storage } from "../../../../lib/context.ts";
import { json, passThrough } from "../../../../lib/http.ts";
import { logger } from "../../../../logger.ts";

const log = logger.child({ module: "opds" });

export const GET: APIRoute = async ({ params }) => {
  if (!/^\d+$/.test(params.id ?? "") || !params.format) return json({ error: "Not found" }, 404);
  const bookId = parseInt(params.id!, 10);
  const format = params.format.toUpperCase();
  try {
    return await passThrough(await storage.downloadBook(storage.bookDownloadPath(format, bookId)));
  } catch (e: any) {
    log.error({ err: e, bookId, format }, "OPDS download failed");
    return json({ error: e.message }, 500);
  }
};
