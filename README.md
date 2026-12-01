# DonorBridge website

A multi-page static site for DonorBridge, built with [Astro](https://astro.build).

Live at **https://mahabu-subhani.github.io/donorbridge-site/**

| Page | Path |
| --- | --- |
| Home | `/` |
| How it works (scroll-driven explainer) | `/how-it-works/` |
| Match board (four solvers, live) | `/match-board/` |
| Beat greedy (puzzle) | `/beat-greedy/` |
| Research (the 3-way question, how the solvers work) | `/research/` |
| About (why now, the project, sources) | `/about/` |

## Run it

```sh
npm install
npm run dev       # http://localhost:4321/donorbridge-site/
npm run build     # static files in dist/
npm run preview   # serve dist/ locally
npm run deploy    # build, then publish dist/ to the gh-pages branch
npm run og        # redraw the link preview card, public/og.png (needs Chrome or Edge)
```

## Where things live

- `src/pages/` one file per page
- `src/layouts/Base.astro` the shared page shell (head, header, footer)
- `src/components/` header with mobile menu, footer, page header, next-page link
- `src/styles/global.css` all styles and design tokens (colours, fonts, easing)
- `src/lib/solvers.js` the browser port of the team's Python solvers (unchanged, checked on 2,436 solves)
- `src/lib/graph.js`, `src/lib/ring.js` drawing code shared between pages

## Hosting

GitHub Pages serves the `gh-pages` branch, which `npm run deploy` overwrites with a fresh build each time.
The source lives on `main`. After changing the site, commit to `main`, then run `npm run deploy`.

The site sits under the `/donorbridge-site/` sub-path, set by `base` in `astro.config.mjs`.
Internal links all go through `href()` in `src/lib/paths.js`, so they follow it.
`dist/` is plain HTML, CSS and JS, so any other static host works too (Netlify, Vercel):
change `site` and remove `base` to serve it from the root of a domain.
