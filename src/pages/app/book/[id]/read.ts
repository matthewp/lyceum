import type { APIRoute } from "astro";
import { storage } from "../../../../lib/context.ts";
import { bookId } from "../../../../lib/book-id.ts";
import { json, redirect } from "../../../../lib/http.ts";

// Toggles whether the book has been read.
export const POST: APIRoute = async ({ params }) => {
  const id = bookId(params);
  const book = id === null ? null : await storage.getBook(id);
  if (!book) return json({ error: "Book not found" }, 404);
  await storage.markRead(book.id, book.read_at ? null : new Date().toISOString());
  return redirect(`/app/book/${book.id}`);
};
