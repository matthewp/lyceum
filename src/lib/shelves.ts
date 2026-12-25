// The shelves on the home page. Each is a query on the library, shown only
// when it has books.
import type { BookSummary, StorageBackend } from "../storage/types.ts";
import { seriesUrl } from "./catalog.ts";

export interface Shelf {
  /** Covers, or a table in reading order (a series). */
  kind: "grid" | "series";
  title: string;
  /** A word after the title, picked out (a series' name). */
  accent?: string;
  /** "8 of 248", "1 of 6 read". */
  count: string;
  link: { href: string; label: string };
  books: BookSummary[];
  /** Mark books added in the last week as new. */
  markNew?: boolean;
  /** How far through the series. */
  series?: { read: number; total: number };
}

const GRID = 8;
const SERIES_ROWS = 6;

export async function homeShelves(storage: StorageBackend): Promise<{ shelves: Shelf[]; total: number }> {
  const shelves: Shelf[] = [];

  const recent = await storage.queryBooks({ sort: "newest", limit: GRID });
  if (recent.total === 0) return { shelves, total: 0 };
  shelves.push({
    kind: "grid",
    title: "New arrivals",
    count: `${recent.books.length} of ${recent.total}`,
    link: { href: "/app/catalog", label: "All books" },
    books: recent.books,
    markNew: true,
  });

  // The next books in series that have been started.
  for (const series of await storage.listSeriesInProgress(2)) {
    const { books } = await storage.queryBooks({ seriesId: series.id, readFilter: "unread", limit: SERIES_ROWS });
    shelves.push({
      kind: "series",
      title: "Unread in",
      accent: series.name,
      count: `${series.read} of ${series.total} read`,
      link: { href: seriesUrl(series.id), label: "Series" },
      books,
      series: { read: series.read, total: series.total },
    });
  }

  // Unread books, the ones that have waited longest first. Left out when
  // they'd be the same books as New arrivals.
  const waiting = await storage.queryBooks({ readFilter: "unread", sort: "oldest", limit: GRID });
  if (waiting.total > 0 && recent.total > GRID) {
    shelves.push({
      kind: "grid",
      title: "Waiting to be read",
      count: `${waiting.books.length} of ${waiting.total}, oldest first`,
      link: { href: "/app/catalog?status=unread", label: "All unread" },
      books: waiting.books,
    });
  }

  return { shelves, total: recent.total };
}
