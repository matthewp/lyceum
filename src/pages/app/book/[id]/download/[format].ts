import type { APIRoute } from "astro";
import { createSignedUrl } from "../../../../../auth.ts";
import { baseUrl, storage } from "../../../../../lib/context.ts";
import { bookId } from "../../../../../lib/book-id.ts";
import { json } from "../../../../../lib/http.ts";

// One of the book's files: a fresh signed download link, so the book
// page's download buttons are plain links that don't go stale.
export const GET: APIRoute = async ({ params }) => {
  const id = bookId(params);
  const format = params.format?.toUpperCase();
  const book = id === null ? null : await storage.getBook(id);
  if (!book || !format || !book.formats.includes(format)) return json({ error: "Not found" }, 404);
  const url = createSignedUrl(baseUrl, `/download${storage.bookDownloadPath(format, book.id)}`, 300);
  return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "no-store" } });
};
