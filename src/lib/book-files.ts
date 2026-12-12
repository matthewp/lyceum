// A book's files as the book page shows them, and which one to send.
import { bookFilename } from "../book-filename.ts";
import { fileSize } from "./format.ts";

// Which format suits an e-reader best, when a book has several.
const SEND_PRIORITY = ["EPUB", "KEPUB", "AZW3", "MOBI", "PDF", "CBZ", "CBR", "TXT"];

const rank = (f: string) => {
  const i = SEND_PRIORITY.indexOf(f.toUpperCase());
  return i === -1 ? SEND_PRIORITY.length : i;
};

/** A book's formats, the best to send to a device first. */
export function sendFormats(formats: string[]): string[] {
  return [...formats].sort((a, b) => rank(a) - rank(b));
}

/** The best format to send, if the book has any. */
export function sendFormat(formats: string[]): string | null {
  return sendFormats(formats)[0] ?? null;
}

export interface BookFile {
  name: string;
  size: string;
  href: string;
  filename: string;
}

export function bookFile(book: { id: number; title: string; authors: string[] }, format: string, bytes: number | undefined): BookFile {
  return {
    name: format,
    size: bytes ? fileSize(bytes) : "",
    href: `/app/book/${book.id}/download/${encodeURIComponent(format)}`,
    filename: bookFilename(book.title, book.authors, format),
  };
}

/** The files an upload takes. */
export const ACCEPT = ".epub,.pdf,.mobi,.azw3,.cbz,.cbr,.txt,.rtf,.docx";
