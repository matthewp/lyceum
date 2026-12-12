import { defineConfig } from "astro/config";
import node from "@astrojs/node";
import lucy from "@lucy/astro";

export default defineConfig({
  output: "server",
  adapter: node({ mode: "standalone" }),
  integrations: [lucy({ hydrate: true })],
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
