// Small formatting helpers for pages.

/** 1.4 MB, 820 KB. */
export function fileSize(bytes: number): string {
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
  if (bytes >= 1_000) return `${Math.round(bytes / 1_000)} KB`;
  return `${bytes} B`;
}

/** "2 hours ago", "yesterday", "6 Dec". */
export function ago(ms: number, now = Date.now()): string {
  const minutes = Math.round((now - ms) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  if (hours < 48) return "yesterday";
  return new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** The year a book came out, if its date has one. */
export function pubYear(pubdate: string | null | undefined): number | null {
  const y = pubdate ? new Date(pubdate).getFullYear() : null;
  return y && y > 100 ? y : null;
}

/** "Book 4", "Book 1.5". */
export function seriesNumber(index: number | null): string {
  return index == null ? "" : `Book ${Number.isInteger(index) ? index : index.toFixed(1)}`;
}

const languageNames = new Intl.DisplayNames(["en"], { type: "language" });

/** "English" for "en" or "eng"; the code itself if it isn't known. */
export function languageName(code: string): string {
  const short: Record<string, string> = { eng: "en", fre: "fr", fra: "fr", ger: "de", deu: "de", spa: "es", ita: "it", jpn: "ja", por: "pt", rus: "ru", chi: "zh", zho: "zh", dut: "nl", nld: "nl" };
  try {
    return languageNames.of(short[code.toLowerCase()] ?? code) ?? code;
  } catch {
    return code;
  }
}
