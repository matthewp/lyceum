import { defineConfig } from "astro/config";

// A static site: `astro build` writes plain files to dist/, which the
// Worker in cloudflare.config.ts serves as static assets.
export default defineConfig({
  site: "https://lyceum.spooky.click",
  output: "static",
  build: { inlineStylesheets: "always" },
  server: { host: "127.0.0.1", port: 4329 },
});
