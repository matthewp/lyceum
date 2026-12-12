/** The book id from a route's params, or null if it isn't a number. */
export function bookId(params: Record<string, string | undefined>): number | null {
  return /^\d+$/.test(params.id ?? "") ? parseInt(params.id!, 10) : null;
}
