// The catalog's URL: which facets are on, the sort and the page, and the
// links that change one of them.
import type { CatalogQuery, CatalogSort, ReadFilter } from "../storage/types.ts";
import { pageParam } from "./http.ts";

export const PER_PAGE = 50;

/** Reading is the books with KOSync progress that aren't read. */
export type Status = ReadFilter | "reading";

export interface CatalogState {
  status: Status;
  author: string | null;
  tag: string | null;
  seriesId: number | null;
  q: string | null;
  /** At least this many stars (from the Rated highly shelf). */
  rating: number | null;
  sort: CatalogSort;
  page: number;
}

const SORTS: CatalogSort[] = ["newest", "title", "author"];

export function catalogState(url: URL): CatalogState {
  const p = url.searchParams;
  const status = p.get("status") ?? p.get("filter");
  const series = p.get("series");
  const sort = p.get("sort") as CatalogSort | null;
  return {
    status: status === "read" || status === "unread" || status === "reading" ? status : "all",
    author: p.get("author") || null,
    tag: p.get("tag") || null,
    seriesId: series && /^\d+$/.test(series) ? parseInt(series, 10) : null,
    q: p.get("q")?.trim() || null,
    rating: /^[1-5]$/.test(p.get("rating") ?? "") ? parseInt(p.get("rating")!, 10) : null,
    // A series lists in its own order unless another is picked.
    sort: sort && SORTS.includes(sort) ? sort : "newest",
    page: pageParam(url),
  };
}

/** readingIds: the books in progress, for the Reading status. */
export function catalogQuery(s: CatalogState, explicitSort: boolean, readingIds: number[]): CatalogQuery {
  return {
    readFilter: s.status === "reading" ? "unread" : s.status,
    ids: s.status === "reading" ? readingIds : undefined,
    author: s.author ?? undefined,
    tag: s.tag ?? undefined,
    seriesId: s.seriesId ?? undefined,
    search: s.q ?? undefined,
    minRating: s.rating ?? undefined,
    sort: explicitSort || s.seriesId == null ? s.sort : undefined,
    limit: PER_PAGE,
    offset: (s.page - 1) * PER_PAGE,
  };
}

/** The catalog with some facets changed; the page goes back to 1. */
export function catalogUrl(s: CatalogState, change: Partial<CatalogState> = {}): string {
  const n = { ...s, page: 1, ...change };
  const p = new URLSearchParams();
  if (n.q) p.set("q", n.q);
  if (n.status !== "all") p.set("status", n.status);
  if (n.author) p.set("author", n.author);
  if (n.seriesId != null) p.set("series", String(n.seriesId));
  if (n.tag) p.set("tag", n.tag);
  if (n.rating != null) p.set("rating", String(n.rating));
  if (n.sort !== "newest") p.set("sort", n.sort);
  if (n.page > 1) p.set("page", String(n.page));
  const qs = p.toString();
  return qs ? `/app/catalog?${qs}` : "/app/catalog";
}

const NONE: CatalogState = { status: "all", author: null, tag: null, seriesId: null, q: null, rating: null, sort: "newest", page: 1 };

/** Links into the catalog from elsewhere: an author, a tag, a series. */
export const authorUrl = (author: string) => catalogUrl(NONE, { author });
export const tagUrl = (tag: string) => catalogUrl(NONE, { tag });
export const seriesUrl = (seriesId: number) => catalogUrl(NONE, { seriesId });
export const ratedUrl = (rating: number) => catalogUrl(NONE, { rating });
