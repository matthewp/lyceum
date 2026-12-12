import { redirect } from "./http.ts";

interface Settings { username: string | null; hasPassword: boolean }
type Update = { enabled?: boolean; username?: string; password?: string };

/**
 * The OPDS and KOSync settings forms work the same way: enabling needs a
 * username and password, and a blank password keeps the current one.
 */
export async function saveSyncSettings(
  request: Request,
  name: string,
  current: Settings,
  save: (updates: Update) => void,
): Promise<Response> {
  const body = new URLSearchParams(await request.text());
  const enabled = body.get("enabled") === "true";
  const username = body.get("username") ?? "";
  const password = body.get("password") ?? "";
  const updates: Update = { enabled };
  if (username) updates.username = username;
  if (password) updates.password = password;

  const fail = enabled && !current.hasPassword && !password
    ? `Password is required to enable ${name}.`
    : enabled && !current.username && !username
      ? `Username is required to enable ${name}.`
      : null;
  if (fail) return redirect(`/app/settings?error=${encodeURIComponent(fail)}`);

  save(updates);
  return redirect(`/app/settings?success=${encodeURIComponent(`${name} settings saved.`)}`);
}
