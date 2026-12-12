// The shelves on the home page. Each is a query on the library, shown only
// when it has books.
import type { BookSummary, StorageBackend } from "../storage/types.ts";
import { ratedUrl, seriesUrl } from "./catalog.ts";

export interface Shelf {
  /** The heading, with one word as the accent. */
  title: string;
  accent: string;
  link: { href: string; label: string };
  books: BookSummary[];
  /** Mark books added in the last week as new. */
  markNew?: boolean;
}

const SHELF_SIZE = 12;

export async function homeShelves(storage: StorageBackend): Promise<{ shelves: Shelf[]; total: number }> {
  const shelves: Shelf[] = [];

  const recent = await storage.queryBooks({ sort: "newest", limit: SHELF_SIZE });
  if (recent.total === 0) return { shelves, total: 0 };
  shelves.push({
    title: "New", accent: "arrivals",
    link: { href: "/app/catalog", label: `All ${recent.total} books →` },
    books: recent.books,
    markNew: true,
  });

  // The next books in series that have been started.
  for (const series of await storage.listSeriesInProgress(2)) {
    const { books } = await storage.queryBooks({ seriesId: series.id, readFilter: "unread", limit: SHELF_SIZE });
    shelves.push({
      title: "Unread in", accent: series.name,
      link: { href: seriesUrl(series.id!), label: "Series →" },
      books,
    });
  }

  const rated = await storage.queryBooks({ minRating: 4, sort: "rating", limit: SHELF_SIZE });
  if (rated.total > 0) {
    shelves.push({
      title: "Rated", accent: "highly",
      link: { href: ratedUrl(4), label: `All ${rated.total} →` },
      books: rated.books,
    });
  }

  // Unread books, the ones that have waited longest first. Left out when
  // they'd be the same books as New arrivals.
  const waiting = await storage.queryBooks({ readFilter: "unread", sort: "oldest", limit: SHELF_SIZE });
  if (waiting.total > 0 && recent.total > SHELF_SIZE) {
    shelves.push({
      title: "Waiting to be", accent: "read",
      link: { href: "/app/catalog?status=unread", label: `All ${waiting.total} unread →` },
      books: waiting.books,
    });
  }

  return { shelves, total: recent.total };
}
