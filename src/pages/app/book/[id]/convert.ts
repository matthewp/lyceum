import type { APIRoute } from "astro";
import { storage } from "../../../../lib/context.ts";
import { bookId } from "../../../../lib/book-id.ts";
import { json } from "../../../../lib/http.ts";
import { bookFile } from "../../../../lib/book-files.ts";
import { logger } from "../../../../logger.ts";

const log = logger.child({ module: "server" });

// The format converted from, when a book has several.
const SOURCE_PRIORITY = ["EPUB", "MOBI", "AZW3", "LIT", "FB2", "RTF", "HTMLZ", "DOCX", "TXT", "PDF"];

export const POST: APIRoute = async ({ params, request }) => {
  const id = bookId(params);
  const toFormat = new URLSearchParams(await request.text()).get("to_format")?.toUpperCase();
  if (!toFormat) return json({ error: "to_format required" }, 400);
  const book = id === null ? null : await storage.getBook(id);
  if (!book) return json({ error: "Book not found" }, 404);

  const formats = book.formats as string[];
  const fromFormat = SOURCE_PRIORITY.find(f => formats.includes(f)) ?? formats[0];
  if (!fromFormat) return json({ error: "No source format available" }, 400);

  try {
    await storage.convertBook(book.id, fromFormat, toFormat);
    const updated = await storage.getBook(book.id);
    const sizes = await storage.getFormatSizes(book.id);
    // The new file, as the book page shows it.
    return json({ formats: updated?.formats ?? [], file: bookFile(book, toFormat, sizes[toFormat]) });
  } catch (e: any) {
    log.error({ bookId: book.id, fromFormat, toFormat, err: e.message }, "Conversion failed");
    return json({ error: e.message }, 500);
  }
};
