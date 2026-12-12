// A book's files as the book page shows them, and which one to send.
import { bookFilename } from "../book-filename.ts";
import { fileSize } from "./format.ts";

// The format sent to a device, when a book has several.
const SEND_PRIORITY = ["EPUB", "KEPUB", "AZW3", "MOBI", "PDF", "CBZ", "CBR", "TXT"];

export function sendFormat(formats: string[]): string | null {
  return SEND_PRIORITY.find((f) => formats.includes(f)) ?? formats[0] ?? null;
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
