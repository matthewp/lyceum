import type { APIRoute } from "astro";
import { asset } from "../lib/asset.ts";

// The web app manifest: what makes "Install app" open Lyceum as its own
// app (no browser bar) with the Lyceum icon.
export const GET: APIRoute = () => {
  const manifest = {
    name: "Lyceum",
    short_name: "Lyceum",
    description: "Your ebook library.",
    id: "/app",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    background_color: "#0a0908",
    theme_color: "#0a0908",
    icons: [
      { src: asset("/public/icon-192.png"), sizes: "192x192", type: "image/png", purpose: "any" },
      { src: asset("/public/icon-512.png"), sizes: "512x512", type: "image/png", purpose: "any" },
      { src: asset("/public/icon-maskable-192.png"), sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: asset("/public/icon-maskable-512.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
  return new Response(JSON.stringify(manifest), {
    headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=3600" },
  });
};
