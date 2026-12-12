import type { APIRoute } from "astro";
import { getOpdsSettings, setOpdsSettings } from "../../../opds.ts";
import { saveSyncSettings } from "../../../lib/sync-settings.ts";

export const POST: APIRoute = ({ request }) =>
  saveSyncSettings(request, "OPDS", getOpdsSettings(), setOpdsSettings);
