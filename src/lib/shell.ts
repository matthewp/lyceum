// What the app shell shows on every page: the library's counts, how many
// devices need attention, and the series in progress. All cheap: device
// status comes from what's already been checked, never a new check.
import type { LibraryStats, SeriesProgress, StorageBackend } from "../storage/types.ts";
import { booksInProgress, type InProgress } from "./reading.ts";
import { deviceStatuses, listDevices } from "../devices/index.ts";

export interface ShellData {
  stats: LibraryStats;
  reading: InProgress[];
  devices: { total: number; attention: number };
  series: SeriesProgress[];
}

const SERIES_SHOWN = 4;

async function stats(storage: StorageBackend): Promise<LibraryStats> {
  try {
    return await storage.libraryStats();
  } catch {
    // Backends without stats: the counts the catalog query gives.
    const [all, unread] = await Promise.all([
      storage.queryBooks({ limit: 0 }),
      storage.queryBooks({ readFilter: "unread", limit: 0 }),
    ]);
    return { books: all.total, unread: unread.total, read: all.total - unread.total, authors: 0, series: 0, addedLast30Days: 0, readThisYear: 0 };
  }
}

export async function shellData(storage: StorageBackend): Promise<ShellData> {
  const devices = listDevices();
  const [s, reading, statuses, series] = await Promise.all([
    stats(storage),
    booksInProgress(storage),
    deviceStatuses(undefined, { check: false }),
    storage.listSeriesInProgress(SERIES_SHOWN).catch(() => []),
  ]);
  const attention = [...statuses.values()].filter((st) => st.account?.state === "expired").length;
  return { stats: s, reading, devices: { total: devices.length, attention }, series };
}

// Once per request: a page that needs the same numbers (Shelves) and the
// layout share them.
const perRequest = new WeakMap<Request, Promise<ShellData>>();

export function shellFor(request: Request, storage: StorageBackend): Promise<ShellData> {
  let data = perRequest.get(request);
  if (!data) {
    data = shellData(storage);
    perRequest.set(request, data);
  }
  return data;
}
