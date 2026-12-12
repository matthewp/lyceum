import type { APIRoute } from "astro";
import { verifySignedUrl } from "../../auth.ts";
import { storage } from "../../lib/context.ts";
import { json, passThrough } from "../../lib/http.ts";
import { logger } from "../../logger.ts";

const log = logger.child({ module: "download" });

// Signed download links, made by the app and the MCP tools.
export const GET: APIRoute = async ({ url }) => {
  const path = url.pathname;
  if (!verifySignedUrl(path, url.searchParams.get("expires") ?? "", url.searchParams.get("sig") ?? "")) {
    return json({ error: "Invalid or expired download link" }, 403);
  }
  const downloadPath = path.replace("/download", "");
  try {
    return await passThrough(await storage.downloadBook(downloadPath));
  } catch (e: any) {
    log.error({ err: e, path: downloadPath }, "Download failed");
    return json({ error: e.message }, 500);
  }
};
