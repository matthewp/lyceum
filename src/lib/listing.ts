import type { ReadFilter } from "../storage/types.ts";
import { pageParam } from "./http.ts";

export const PER_PAGE = 50;

/** The `filter` query parameter. Defaults to "all". */
export function readFilter(url: URL): ReadFilter {
  const v = url.searchParams.get("filter");
  return v === "read" || v === "unread" ? v : "all";
}

/** Page, filter, and the limit/offset to list them with. */
export function listing(url: URL) {
  const page = pageParam(url);
  const filter = readFilter(url);
  return {
    page,
    readFilter: filter,
    query: { limit: PER_PAGE, offset: (page - 1) * PER_PAGE, readFilter: filter },
  };
}
