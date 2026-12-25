# AGENTS.md

## What this is

Video Duo: a client-only dual-pane web video player (two `playsinline` videos on one page with **exclusive audible focus** — only one soundtrack at a time). Built for mobile Safari / iPhone Duo. Vite + React 19 + TypeScript + hls.js. No backend, no accounts, no analytics.

## Commands

```bash
npm install
npm run dev       # vite
npm run build     # tsc -b && vite build
npm run preview   # vite preview
npm run lint      # oxlint
```

There is **no automated test suite** — verification is manual (iPhone checklist in README) plus `npm run build` and `npm run lint`. There is no `typecheck` script; `build` runs `tsc -b`.

For a production-matching project-pages build locally: `VITE_BASE=/video-duo/ npm run build`.

## CI / Deploy

`.github/workflows/pages.yml` (push to main / manual): `npm ci`, builds with `VITE_BASE=/video-duo/` on Node 22, adds `.nojekyll`, force-pushes `dist/` to the orphan `gh-pages` branch (branch-based GitHub Pages, not `actions/deploy-pages`). The workflow does **not** run lint — run `npm run lint` locally before a PR.

## Architecture & pitfalls

- `src/App.tsx` owns `soundFocus` (`"A" | "B" | null`) and `applyExclusiveMute`: muting is applied synchronously inside the click handler so Safari unmutes within the user-gesture window. `VideoPane.tsx` also listens to `volumechange` so native-control unmutes claim focus. Don't move the mute call behind async work.
- `src/lib/media.ts`: URL validation (only direct `http(s)` media; YouTube/Vimeo-style catalog hosts are rejected), HLS detection by `.m3u8`, and attaching either native HLS (Safari) or a lazy-loaded `hls.js` instance (worker enabled, low-latency off).
- Hard product constraints (`PRODUCT.md`): no dual-audio promises, no downloaders/DRM bypass/catalog scraping, no Capacitor wrap, no backend. Don't add these.
- `index.html` carries a strict meta CSP and the app is self-hosted: fonts in `public/fonts/`, demo clips in `public/demos/`. Don't introduce Google Fonts or third-party CDNs; update the CSP deliberately if adding sources.
- Local files use `URL.createObjectURL` and never leave the browser.
