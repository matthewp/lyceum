import type { APIRoute } from "astro";
import { getProgress, verifyKosyncAuth } from "../../../../kosync.ts";
import { json } from "../../../../lib/http.ts";

export const GET: APIRoute = ({ params, request }) => {
  const auth = verifyKosyncAuth(request.headers);
  if (!auth.ok) return json({ authorized: "DENIED" }, 401);
  return json(getProgress(auth.username!, params.document ?? "") ?? {});
};
