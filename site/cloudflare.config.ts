import { defineConfig } from "cf/config";

// The site is a Worker with static assets and no code: `npm run build`
// writes dist/, and `npm run deploy` (cf deploy dist) uploads it.
export default defineConfig({
	worker: {
		name: "lyceum-site",
		compatibilityDate: "2026-12-25",
		assets: { notFoundHandling: "404-page" },
		// Temporary home until the site has a domain of its own.
		domains: ["lyceum.spooky.click"],
		workersDev: true,
	},
});
