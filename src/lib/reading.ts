// Books in progress: KOSync's progress records joined to the library's
// books, for the Continue reading shelf.
import type { BookSummary, StorageBackend } from "../storage/types.ts";
import { getKosyncSettings, listRecentProgress } from "../kosync.ts";
import { findBookIdForDocument } from "../book-progress.ts";

export interface InProgress {
  book: BookSummary;
  /** 0 to 100. */
  percentage: number;
  device: string;
  /** When it last synced, in ms. */
  syncedAt: number;
}

// How many records to look through, and how many records without a book
// (from before progress was matched to books) to match by filename.
const RECORDS = 200;
const UNMATCHED = 20;

/** Unread books with progress, the most recently synced first. */
export async function booksInProgress(storage: StorageBackend): Promise<InProgress[]> {
  const settings = getKosyncSettings();
  if (!settings.enabled || !settings.username) return [];

  const seen = new Set<number>();
  const result: InProgress[] = [];
  let unmatched = 0;
  for (const record of listRecentProgress(settings.username, RECORDS)) {
    let id = record.book_id;
    if (id == null && unmatched < UNMATCHED) {
      unmatched++;
      id = await findBookIdForDocument(record.document, storage);
    }
    // Each book once: its latest sync.
    if (id == null || seen.has(id)) continue;
    seen.add(id);
    const book = await storage.getBook(id);
    if (!book || book.read_at) continue;
    result.push({
      book: {
        id: book.id, title: book.title, authors: book.authors, timestamp: book.timestamp, pubdate: book.pubdate,
        formats: book.formats, tags: book.tags, series: book.series, series_id: book.series_id,
        series_index: book.series_index, has_cover: book.has_cover, read_at: book.read_at,
      },
      percentage: Math.max(0, Math.min(100, record.percentage * 100)),
      device: record.device,
      syncedAt: record.timestamp * 1000,
    });
  }
  return result;
}
