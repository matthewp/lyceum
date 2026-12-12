import { defineConfig } from "astro/config";
import node from "@astrojs/node";
import lucy from "@lucy/astro";
import { copyFileSync } from "node:fs";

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
    ssr: {
      // Native modules and the MCP SDK stay as Node imports.
      external: ["better-sqlite3", "sharp"],
    },
  },
});
