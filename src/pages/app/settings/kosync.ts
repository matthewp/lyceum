import type { APIRoute } from "astro";
import { getKosyncSettings, setKosyncSettings } from "../../../kosync.ts";
import { saveSyncSettings } from "../../../lib/sync-settings.ts";

export const POST: APIRoute = ({ request }) =>
  saveSyncSettings(request, "KOSync", getKosyncSettings(), setKosyncSettings);
