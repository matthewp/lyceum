import type { APIRoute } from "astro";
import { sendToDevice } from "../../../../devices/index.ts";
import { bookFilename } from "../../../../book-filename.ts";
import { storage } from "../../../../lib/context.ts";
import { bookId } from "../../../../lib/book-id.ts";
import { json } from "../../../../lib/http.ts";
import { logger } from "../../../../logger.ts";

const log = logger.child({ module: "server" });

export const POST: APIRoute = async ({ params, request }) => {
  const id = bookId(params);
  const body = new URLSearchParams(await request.text());
  const format = body.get("format")?.toUpperCase();
  const deviceName = body.get("device");
  if (!format || !deviceName) return json({ error: "format and device required" }, 400);

  log.info({ bookId: id, format, device: deviceName }, "Send to device request");
  try {
    const book = id === null ? null : await storage.getBook(id);
    if (!book) return json({ error: "Book not found" }, 404);
    const filename = bookFilename(book.title, (book.authors as string[]) ?? [], format);
    const download = await storage.downloadBook(storage.bookDownloadPath(format, book.id));
    if (!download.ok) return json({ error: "Failed to download book" }, 500);
    const result = await sendToDevice(deviceName, Buffer.from(await download.arrayBuffer()), filename);
    log.info({ device: deviceName, result }, "Send to device result");
    return json(result);
  } catch (e: any) {
    log.error({ device: deviceName, err: e.message }, "Send to device error");
    return json({ error: e.message }, 500);
  }
};
