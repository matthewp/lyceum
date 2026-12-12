import { defineMiddleware } from "astro:middleware";
import { verifySessionCookie } from "./auth.ts";
import { verifyOpdsAuth } from "./opds.ts";
import { logger } from "./logger.ts";

const log = logger.child({ module: "server" });

function isApp(path: string): boolean {
  return path === "/app" || path.startsWith("/app/");
}

// The app needs a session, except to sign in. OPDS needs its own Basic
// credentials. Everything else checks for itself (signed URLs, tokens).
export const onRequest = defineMiddleware((context, next) => {
  const path = context.url.pathname;

  if (isApp(path) && path !== "/app/login" && path !== "/app/login/") {
    if (!verifySessionCookie(context.request.headers.get("cookie") ?? undefined)) {
      return new Response(null, { status: 302, headers: { Location: "/app/login" } });
    }
  }

  if (path === "/opds" || path.startsWith("/opds/")) {
    let ip: string | undefined;
    try { ip = context.clientAddress; } catch { /* not known */ }
    if (!verifyOpdsAuth(context.request.headers, ip)) {
      log.info({ url: path + context.url.search }, "OPDS request rejected: unauthorized");
      return new Response("Unauthorized", {
        status: 401,
        headers: { "WWW-Authenticate": 'Basic realm="Lyceum OPDS"', "Content-Type": "text/plain" },
      });
    }
  }

  return next();
});
