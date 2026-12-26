<div align="center">
  <img src="docs/assets/logo.svg" alt="Video Duo logo" width="96" />
  <h1>Video Duo</h1>
  <p><strong>Two videos on one page, with one soundtrack at a time.</strong></p>
  <p>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-f0a020" alt="License: MIT" /></a>
    <img src="https://img.shields.io/badge/built_with-Vite_%2B_React_%2B_TypeScript-5b8fa8" alt="Built with Vite, React and TypeScript" />
    <a href="https://github.com/Manaiakalani/video-duo/actions/workflows/pages.yml"><img src="https://github.com/Manaiakalani/video-duo/actions/workflows/pages.yml/badge.svg" alt="Deploy GitHub Pages" /></a>
  </p>
  <p>
    <a href="https://manaiakalani.github.io/video-duo/">Live demo</a> &middot; <a href="#features">Features</a> &middot; <a href="#honest-limits">Honest limits</a> &middot; <a href="#develop">Develop</a> &middot; <a href="#project-structure">Project structure</a> &middot; <a href="public/privacy.html">Privacy</a> &middot; <a href="SECURITY.md">Security</a>
  </p>
  <img src="docs/assets/hero.png" alt="Video Duo in a desktop browser with two demo clips loaded side by side and Sound on for Pane A" width="800" />
</div>

Dual-pane web player: two `playsinline` videos on one page, with **exclusive audible focus** (only one soundtrack at a time). Built for mobile Safari and iPhone Duo layout: stacked on narrow screens, side-by-side when wide.

**Live demo:** <https://manaiakalani.github.io/video-duo/> · **Keywords:** dual-pane video player · two videos side by side · iPhone Duo · mobile Safari · playsinline video · HLS player · React · TypeScript · Vite · client-only privacy

## Features

- **Two independent panes** (A and B), each with its own video element, native controls, and **Sound** toggle. Tapping Sound on one pane mutes the other; tapping the active side again mutes both.
- **Local file or direct URL sources** per pane. Local files use `URL.createObjectURL` and never leave the browser. Remote URLs must be `http:`/`https:` direct media and catalog hosts such as YouTube/Vimeo are rejected with an inline message.
- **MP4 and HLS playback**: native HLS on Safari; `hls.js` (lazy-loaded) elsewhere. HLS.js runs with a worker and low-latency mode disabled.
- **Transport controls**: **Play both**, **Pause both**, and **Load demo clips**, plus a live status line explaining what Safari is doing.
- **Built-in demo clips**: `public/demos/demo-a.mp4` and `demo-b.mp4` are short original H.264+AAC patterns served from the same site, so the demo works without third-party hosts.
- **Self-hosted UI fonts and assets**: Bricolage Grotesque / Source Sans 3 font files and icons live in `public/`; there are no Google Fonts or demo CDN requests.
- **Client-only privacy**: no media backend, accounts, or analytics SDK. A strict meta CSP restricts scripts, fonts, and media sources.
- **Mobile-oriented UI**: safe-area-aware viewport, `playsinline` video, Photos/Files-friendly file input for iOS Safari, and a layout that stacks on narrow widths.

## Honest limits

iPhone Safari / WebKit generally allows only one *audible* HTML video at a time. Both panes can show video while muted; tap **Sound** on the side you want to hear. This MVP does **not** promise dual audio, YouTube downloading, DRM bypass, catalog scraping, or a Capacitor wrap. Paste direct MP4/HLS URLs you control or pick local files, not site downloaders.

Video Duo runs in your browser. Videos you open stay on your device; we don’t run a media backend or analytics. Pasting a URL makes your browser fetch that address. See [Privacy](./public/privacy.html) for details.

## Stack

- Vite + React + TypeScript
- Native HLS on Safari; [hls.js](https://github.com/video-dev/hls.js/) elsewhere
- Per-pane **Local file** (Photos / Files on iPhone) and **Media URL** tabs
- Remote URL loads limited to `http:` / `https:` direct media (catalog pages rejected)
- Self-hosted UI fonts and short demo clips (no Google Fonts / demo CDNs)
- oxlint for linting; no unit/E2E test suite yet

## Develop

```bash
npm install
npm run dev
```

```bash
npm run build
npm run preview
npm run lint
```

`npm run build` runs `tsc -b && vite build`. For a project-pages build matching production, set `VITE_BASE=/video-duo/`.

## Deploy

Pushes to `main` build with `VITE_BASE=/video-duo/` and publish `dist/` to the `gh-pages` branch (branch-based GitHub Pages). Live site: https://manaiakalani.github.io/video-duo/

The workflow in [`.github/workflows/pages.yml`](.github/workflows/pages.yml) runs on pushes to `main` and manual dispatch: it runs `npm ci`, builds with Node 22, adds `.nojekyll`, and force-pushes the orphan `gh-pages` branch. It does not run `npm run lint`; run that locally before opening a PR.

## Try on iPhone Duo

1. Open the deployed / preview URL in **Safari** (or Add to Home Screen).
2. Tap **Load demo clips**, then **Play both**.
3. Confirm both frames advance while muted.
4. Tap **Sound** on Pane A, then Pane B: only one side should be audible; the other stays muted (Safari may pause the previous audible session).
5. Rotate / unfold for side-by-side; narrow width stacks the panes.
6. On each pane: **Local file** → Choose video (Photos / Files), and/or **Media URL** → paste an https `.mp4` / `.m3u8` and **Load URL**.

## Project structure

```
.
├── index.html                  # App shell, meta CSP, font stylesheet
├── src/
│   ├── main.tsx                # React entry
│   ├── App.tsx                 # Pane state, exclusive sound focus, transport
│   ├── components/
│   │   ├── VideoPane.tsx       # Per-pane video, source tabs, error states
│   │   └── icons.tsx           # Inline SVG icons
│   ├── lib/media.ts            # URL validation, file checks, HLS attachment
│   ├── tokens.css / base.css / index.css
├── public/
│   ├── demos/                  # Bundled demo clips and README.txt
│   ├── fonts/                  # Self-hosted WOFF2 fonts, CSS, notice
│   ├── privacy.html            # Privacy page
│   └── favicon.svg
├── PRODUCT.md                  # Product scope and constraints
├── SECURITY.md                 # Vulnerability reporting and scope
├── .github/workflows/pages.yml # GitHub Pages deployment
├── vite.config.ts
└── package.json
```

### How exclusive sound works

`App.tsx` owns `soundFocus` (`"A" | "B" | null`). `applyExclusiveMute` sets `video.muted` on both panes immediately inside the click handler so Safari can unmute within the user-gesture window; if the newly focused pane is paused it tries `play()` and falls back to a status message asking for another tap. `VideoPane.tsx` also listens for `volumechange` so unmuting via native controls claims focus instead of producing two audible videos. `lib/media.ts` validates schemes and hostnames, detects HLS by `.m3u8`, and attaches either the native source or an `Hls` instance.

## Troubleshooting and limitations

- **A pane stays paused after choosing Sound**: Safari requires a user gesture for playback. Tap the pane's native play control or **Play both** after selecting Sound.
- **A pasted URL is rejected**: only direct `http(s)` media is accepted; YouTube/Vimeo and similar catalog hosts are intentionally blocked. The host must also allow your browser to fetch the media (no CORS proxy is provided).
- **Local file will not play**: use a common container such as MP4/MOV/M4V/WebM; the file input also accepts HLS playlists. Safari may transcode or reject unusual codecs.
- **HLS fails on non-Safari browsers**: `hls.js` must load and `MediaSource` must be available; an unsupported browser reports "HLS is not supported in this browser."
- **No dual audible playback**: this is a browser limitation, not a bug; a native AVFoundation path for true dual-audio is future work, not part of this web MVP.
- **No automated tests**: verification is manual (including the iPhone checklist above) plus `npm run build` and `npm run lint`.

## Product notes

Web is free for learning Duo UX. True dual-audible playback is a **native AVFoundation** path later, not this browser shell.

## Contributing

Issues and pull requests are welcome.

1. Open an issue first for larger changes, especially anything touching the exclusive-sound logic or the meta CSP in `index.html`.
2. Keep the app client-only and self-hosted: no analytics, no third-party CDNs or fonts, no catalog-page downloaders.
3. Run `npm run lint` and `npm run build` (and `VITE_BASE=/video-duo/ npm run build` for a production-matching build) before opening a PR.
4. Note that there is no automated test suite yet; include manual verification steps in your PR description.

## License

MIT. See [LICENSE](LICENSE).
