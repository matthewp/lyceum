import type { APIRoute } from "astro";
import { createSignedUrl } from "../../../../auth.ts";
import { bookFilename } from "../../../../book-filename.ts";
import { baseUrl, storage } from "../../../../lib/context.ts";
import { bookId } from "../../../../lib/book-id.ts";
import { json } from "../../../../lib/http.ts";

// A signed, five-minute link to one of the book's files.
export const GET: APIRoute = async ({ params, url }) => {
  const id = bookId(params);
  const format = url.searchParams.get("format")?.toUpperCase();
  if (!format) return json({ error: "format required" }, 400);
  const book = id === null ? null : await storage.getBook(id);
  if (!book) return json({ error: "Book not found" }, 404);
  return json({
    url: createSignedUrl(baseUrl, `/download${storage.bookDownloadPath(format, book.id)}`, 300),
    filename: bookFilename(book.title, (book.authors as string[]) ?? [], format),
  });
};
