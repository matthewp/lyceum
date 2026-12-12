import type { APIRoute } from "astro";
import { storage } from "../../../../lib/context.ts";
import { bookId } from "../../../../lib/book-id.ts";
import { json, redirect } from "../../../../lib/http.ts";

export const POST: APIRoute = async ({ params, request }) => {
  const id = bookId(params);
  if (id === null) return json({ error: "Book not found" }, 404);
  const rating = parseInt(new URLSearchParams(await request.text()).get("rating") ?? "0", 10);
  await storage.setMetadata(id, { rating: rating > 0 ? rating : null });
  return redirect(`/app/book/${id}`);
};
