import { json, xml } from "./http.ts";
import { logger } from "../logger.ts";

const log = logger.child({ module: "opds" });

const NAV = "application/atom+xml;profile=opds-catalog;kind=navigation";
const ACQ = "application/atom+xml;profile=opds-catalog;kind=acquisition";

/** An OPDS feed response, logging and answering 500 when the feed fails. */
export async function feed(kind: "navigation" | "acquisition", what: string, make: () => Promise<string | null> | string, ctx: object = {}): Promise<Response> {
  try {
    const body = await make();
    if (body === null) return json({ error: "Not found" }, 404);
    return xml(body, kind === "navigation" ? NAV : ACQ);
  } catch (err) {
    log.error({ err, ...ctx }, `OPDS ${what} failed`);
    return new Response(null, { status: 500 });
  }
}
