import type { APIRoute } from "astro";
import { putProgress, verifyKosyncAuth } from "../../../kosync.ts";
import { findBookIdForDocument } from "../../../book-progress.ts";
import { storage } from "../../../lib/context.ts";
import { json } from "../../../lib/http.ts";

export const PUT: APIRoute = async ({ request }) => {
  const auth = verifyKosyncAuth(request.headers);
  if (!auth.ok) return json({ authorized: "DENIED" }, 401);
  const { document, progress, percentage, device, device_id } = await request.json();
  if (!document || !progress) return json({ message: "Missing required fields" }, 400);
  const bookId = await findBookIdForDocument(document, storage);
  const timestamp = putProgress(auth.username!, document, progress, percentage ?? 0, device ?? "", device_id ?? "", bookId);
  return json({ document, timestamp });
};
