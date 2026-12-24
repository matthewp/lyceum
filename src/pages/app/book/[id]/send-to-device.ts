import type { APIRoute } from "astro";
import { DeviceAuthError, sendToDevice } from "../../../../devices/index.ts";
import { reconnectHref } from "../../../../lib/device-summary.ts";
import { bookFilename } from "../../../../book-filename.ts";
import { storage } from "../../../../lib/context.ts";
import { bookId } from "../../../../lib/book-id.ts";
import { json } from "../../../../lib/http.ts";
import { sendFormat } from "../../../../lib/book-files.ts";
import { logger } from "../../../../logger.ts";

const log = logger.child({ module: "server" });

export const POST: APIRoute = async ({ params, request }) => {
  const id = bookId(params);
  const body = new URLSearchParams(await request.text());
  const deviceName = body.get("device");
  if (!deviceName) return json({ error: "device required" }, 400);

  try {
    const book = id === null ? null : await storage.getBook(id);
    if (!book) return json({ error: "Book not found" }, 404);
    // The format asked for, or the best one the book has.
    const formats = (book.formats as string[] | undefined) ?? [];
    const format = body.get("format")?.toUpperCase() || sendFormat(formats);
    if (!format) return json({ error: "This book has no files to send" }, 400);
    if (!formats.includes(format)) return json({ error: `This book has no ${format} file` }, 400);
    log.info({ bookId: id, format, device: deviceName }, "Send to device request");
    const filename = bookFilename(book.title, (book.authors as string[]) ?? [], format);
    const download = await storage.downloadBook(storage.bookDownloadPath(format, book.id));
    if (!download.ok) return json({ error: "Failed to download book" }, 500);
    const result = await sendToDevice(deviceName, Buffer.from(await download.arrayBuffer()), filename);
    log.info({ device: deviceName, result }, "Send to device result");
    return json(result);
  } catch (e: any) {
    if (e instanceof DeviceAuthError) {
      log.warn({ device: deviceName }, "Send failed: sign-in expired");
      return json({ error: e.message, reconnect: reconnectHref(deviceName) }, 401);
    }
    log.error({ device: deviceName, err: e.message }, "Send to device error");
    return json({ error: e.message }, 500);
  }
};
