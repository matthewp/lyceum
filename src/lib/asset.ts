// Links to files under /public carry a hash of the file (see
// astro.config.mjs), so a changed file gets a new URL and no cache serves
// the old one.
declare const __ASSET_HASHES__: Record<string, string> | undefined;

const hashes: Record<string, string> =
  typeof __ASSET_HASHES__ === "object" && __ASSET_HASHES__ ? __ASSET_HASHES__ : {};

export function asset(path: string): string {
  const hash = hashes[path];
  return hash ? `${path}?v=${hash}` : path;
}
