export interface BookSummary {
  id: number;
  title: string;
  authors: string[];
  timestamp: string;
  pubdate: string;
  formats: string[];
  tags: string[];
  series: string | null;
  series_id: number | null;
  series_index: number | null;
  has_cover: boolean;
  read_at: string | null;
}

export interface BookDetail {
  id: number;
  title: string;
  authors: string[];
  author_sort: string;
  timestamp: string;
  pubdate: string;
  last_modified: string;
  series: string | null;
  series_id: number | null;
  series_index: number | null;
  publisher: string | null;
  rating: number | null;
  tags: string[];
  formats: string[];
  identifiers: Record<string, string>;
  languages: string[];
  comments: string | null;
  has_cover: boolean;
  cover: string | null;
  read_at: string | null;
  reading_progress: { percentage: number; device: string; timestamp: number } | null;
  custom_columns: Record<string, { name: string; datatype: string; value: unknown }>;
}

/** A series and how far through it the reader is. */
export interface SeriesProgress {
  id: number;
  name: string;
  read: number;
  total: number;
}

/** Counts for the Shelves page's stats strip. */
export interface LibraryStats {
  books: number;
  read: number;
  unread: number;
  authors: number;
  series: number;
  /** Books added in the last 30 days. */
  addedLast30Days: number;
  /** Books marked read since 1 January. */
  readThisYear: number;
}

export interface CategoryItem {
  id?: number;
  name: string;
  count: number;
}

export interface AddBookResult {
  book_id: number;
  title: string;
  authors: string[];
}

/** Filter by read state. "all" (or undefined) = no filtering. */
export type ReadFilter = "all" | "read" | "unread";

export interface ListOpts {
  limit?: number;
  offset?: number;
  /** Filter by read state. Defaults to "all". */
  readFilter?: ReadFilter;
}

/** How the catalog orders books. */
export type CatalogSort = "newest" | "oldest" | "title" | "author";

/** The catalog's facets, any of which can be combined. */
export interface CatalogQuery extends ListOpts {
  author?: string;
  tag?: string;
  seriesId?: number;
  /** Words to find (all of them, each as a prefix). */
  search?: string;
  /** Only these books. */
  ids?: number[];
  sort?: CatalogSort;
}

export interface StorageBackend {
  // Read
  listBooks(opts?: ListOpts): Promise<{ books: BookSummary[]; total: number }>;
  getBook(id: number): Promise<BookDetail | null>;
  searchBooks(query: string, opts?: { limit?: number; offset?: number }): Promise<{ results: BookSummary[]; count: number }>;
  listAuthors(): Promise<CategoryItem[]>;
  listTags(): Promise<CategoryItem[]>;
  listSeries(): Promise<CategoryItem[]>;
  listBooksByTag(tag: string, opts?: ListOpts): Promise<{ books: BookSummary[]; total: number }>;
  listBooksBySeries(seriesId: number, opts?: ListOpts): Promise<{ books: BookSummary[]; total: number; seriesName: string | null }>;
  listBooksByAuthor(author: string, opts?: ListOpts): Promise<{ books: BookSummary[]; total: number }>;
  /** The catalog: books matching every facet given. */
  queryBooks(query: CatalogQuery): Promise<{ books: BookSummary[]; total: number }>;
  /** Series with some books read and some not, the most recently read first. */
  listSeriesInProgress(limit: number): Promise<SeriesProgress[]>;
  /** Counts for the stats strip. */
  libraryStats(): Promise<LibraryStats>;
  /** Each format's size in bytes. */
  getFormatSizes(bookId: number): Promise<Record<string, number>>;

  // Write
  addBook(filename: string, data: Buffer): Promise<AddBookResult>;
  addFormat(bookId: number, filename: string, data: Buffer): Promise<void>;
  setMetadata(bookId: number, fields: Record<string, unknown>): Promise<void>;
  markRead(bookId: number, readAt: string | null): Promise<void>;
  setCover(bookId: number, imageUrl: string): Promise<void>;
  setCoverBuffer(bookId: number, buffer: Buffer): Promise<void>;
  removeFormats(bookId: number, formats: string[]): Promise<void>;
  deleteBooks(bookIds: number[]): Promise<void>;

  // Conversion
  convertBook(bookId: number, inputFmt: string, outputFmt: string): Promise<string>;

  // File access
  bookDownloadPath(format: string, id: number): string;
  downloadBook(path: string): Promise<Response>;
  getBookCover(id: number): Promise<Buffer | null>;
}
