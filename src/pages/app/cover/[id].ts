import type { APIRoute } from "astro";
import { storage } from "../../../lib/context.ts";
import { bookId } from "../../../lib/book-id.ts";
import { etagged } from "../../../lib/http.ts";

export const GET: APIRoute = async ({ params, request }) => {
  const id = bookId(params);
  const cover = id === null ? null : await storage.getBookCover(id);
  if (!cover) return new Response(null, { status: 404 });
  return etagged(request, cover, "image/jpeg");
};
