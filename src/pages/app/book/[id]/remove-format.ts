import type { APIRoute } from "astro";
import { storage } from "../../../../lib/context.ts";
import { bookId } from "../../../../lib/book-id.ts";
import { json } from "../../../../lib/http.ts";

export const POST: APIRoute = async ({ params, request }) => {
  const id = bookId(params);
  if (id === null) return json({ error: "Book not found" }, 404);
  const format = new URLSearchParams(await request.text()).get("format")?.toUpperCase();
  if (!format) return json({ error: "format required" }, 400);
  try {
    await storage.removeFormats(id, [format]);
    const updated = await storage.getBook(id);
    return json({ formats: updated?.formats ?? [] });
  } catch (e: any) {
    return json({ error: e.message }, 500);
  }
};
