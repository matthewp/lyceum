# The Lyceum site

The project's public page: what Lyceum is, what it works with and how to
run it. It is its own small [Astro](https://astro.build) project and shares
nothing with the app at build time, so the app's build and container image
don't see it.

- One page, `src/pages/index.astro`, made of a section per component in
  `src/components/`. `src/layouts/Base.astro` is the document around it and
  `src/styles/site.css` is all of the styling.
- No JavaScript is sent to the browser. Light and dark follow the
  visitor's system setting (`prefers-color-scheme`).
- The colours and type are the app's own
  (`../static/public/css/tokens.css`). When those change, change the top of
  `src/styles/site.css` to match.
- `public/` holds the favicon, the mascot and the wordmark (a mask, so it
  takes the page's colour), copied from `../static/public/`.
- What the page says is for people deciding whether to run Lyceum. Check
  claims against the app and the main README when features change; the
  README is the documentation the page links to.

```sh
npm install
npm run dev        # http://127.0.0.1:4329, rebuilds on change
npm run build      # writes dist/
npm run preview    # serves dist/
```

Node is pinned in `.node-version`. The first build takes about a minute
while it makes the AVIF images; later builds reuse them.

## Screenshots

`src/assets/shots/` has each screenshot twice, `<name>-light.webp` and
`<name>-dark.webp`, captured at twice the size they're drawn (1280×860 for
the desktop ones, 390×844 for the phone). `Shot.astro` picks the pair by
name and the build writes AVIF and WebP in the widths listed there.

They show a demo library of well-known books, with covers from
[Open Library](https://openlibrary.org/dev/docs/api/covers), and made-up
devices. To replace one, capture the same page of the app at the same size
in both themes and save it over the old pair.

## Deploying

The site is a Cloudflare Worker with static assets and no code, named
`lyceum-site` (`cloudflare.config.ts`). For now it is deployed by hand to
https://lyceum-site.matthew-51c.workers.dev:

```sh
npm run deploy     # astro build, then cf deploy dist
```

To have Cloudflare build it on every push instead, connect the Worker to
this repository in Workers Builds with root directory `site`, build command
`npm run build` and deploy command `npx cf deploy dist`. A custom domain goes in `domains` in
`cloudflare.config.ts`.
