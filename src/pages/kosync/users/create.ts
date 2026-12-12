import type { APIRoute } from "astro";
import { getKosyncSettings, verifyKosyncCredentials } from "../../../kosync.ts";
import { json } from "../../../lib/http.ts";

// KOReader's "register": there is one account, set in Settings, so this
// only says whether the credentials are that account's.
export const PUT: APIRoute = async ({ request }) => {
  if (!getKosyncSettings().enabled) return json({ message: "KOSync is not enabled" }, 403);
  const { username, password } = await request.json();
  if (!username || !password) return json({ message: "Missing username or password" }, 400);
  if (verifyKosyncCredentials(username, password)) return json({ username }, 201);
  return json({ message: "Forbidden" }, 403);
};
