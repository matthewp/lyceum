import { defineConfig } from "astro/config";
import node from "@astrojs/node";
import lucy from "@lucy/astro";
import { copyFileSync, readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

// A short hash of each file under static/public, so pages can link to
// /public/x.css?v=<hash>. The URL changes whenever the file does, so
// browsers and Cloudflare fetch the new one straight after a release
// instead of reusing a cached copy for hours.
function assetHashes() {
  const root = new URL("./static/", import.meta.url);
  const hashes = {};
  for (const entry of readdirSync(new URL("public/", root), { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const full = join(entry.parentPath ?? entry.path, entry.name);
    const path = "/" + full.slice(root.pathname.length);
    hashes[path] = createHash("sha256").update(readFileSync(full)).digest("hex").slice(0, 10);
  }
  return hashes;
}

// The MOBI reader loads mobi.wasm from next to its own module, which after
// the build is a chunk in dist/server/chunks/.
const mobiWasm = {
  name: "mobi-wasm",
  hooks: {
    "astro:build:done": () => {
      copyFileSync(
        new URL("./src/metadata-extract/mobi.wasm", import.meta.url),
        new URL("./dist/server/chunks/mobi.wasm", import.meta.url),
      );
    },
  },
};

export default defineConfig({
  output: "server",
  adapter: node({ mode: "standalone" }),
  integrations: [lucy({ hydrate: true }), mobiWasm],
  // Listen on every interface, on port 3000 unless PORT says otherwise, as
  // the server always has (the container depends on it).
  server: { host: true, port: 3000 },
  // Static files are served from /public/... (the URLs the app has always
  // used), so Astro's public directory is static/ with a public/ inside it.
  publicDir: "./static",
  // Every POST that changes something is already checked: the app's by the
  // session cookie (SameSite=Lax), and the OAuth, KOSync and MCP endpoints
  // are called cross-origin by design.
  security: { checkOrigin: false },
  vite: {
    define: { __ASSET_HASHES__: JSON.stringify(assetHashes()) },
    ssr: {
      // Native modules and the MCP SDK stay as Node imports.
      external: ["better-sqlite3", "sharp"],
    },
  },
});
