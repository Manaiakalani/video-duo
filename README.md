# Video Duo

Dual-pane web player: two `playsinline` videos on one page, with **exclusive audible focus** (only one soundtrack at a time). Built for mobile Safari and iPhone Duo layout — stacked on narrow screens, side-by-side when wide.

**License:** [MIT](./LICENSE) · **Privacy:** [privacy.html](./public/privacy.html) (also on [GitHub Pages](https://manaiakalani.github.io/video-duo/privacy.html)) · **Security:** [SECURITY.md](./SECURITY.md)

## Honest limits

iPhone Safari / WebKit generally allows only one *audible* HTML video at a time. Both panes can show video while muted; tap **Sound** on the side you want to hear. This MVP does **not** promise dual audio, YouTube downloading, DRM bypass, catalog scraping, or a Capacitor wrap. Paste direct MP4/HLS URLs you control or pick local files — not site downloaders.

Video Duo runs in your browser. Videos you open stay on your device; we don’t run a media backend or analytics. Pasting a URL makes your browser fetch that address. See [Privacy](./public/privacy.html) for details (including Google Fonts and demo CDN hosts).

## Stack

- Vite + React + TypeScript
- Native HLS on Safari; [hls.js](https://github.com/video-dev/hls.js/) elsewhere
- Local file picker via `input[type=file]` (where the browser allows)
- Remote URL loads are limited to `http:` / `https:` schemes

## Develop

```bash
npm install
npm run dev
```

```bash
npm run build
npm run preview
```

## Deploy

Pushes to `main` build with `VITE_BASE=/video-duo/` and publish `dist/` to the `gh-pages` branch (branch-based GitHub Pages). Live site: https://manaiakalani.github.io/video-duo/

## Try on iPhone Duo

1. Open the deployed / preview URL in **Safari** (or Add to Home Screen).
2. Tap **Load demo clips**, then **Play both**.
3. Confirm both frames advance while muted.
4. Tap **Sound** on Pane A, then Pane B — only one side should be audible; the other stays muted (Safari may pause the previous audible session).
5. Rotate / unfold for side-by-side; narrow width stacks the panes.
6. Optional: paste your own MP4/HLS URLs or pick local files.

## Product notes

Web is free for learning Duo UX. True dual-audible playback is a **native AVFoundation** path later — not this browser shell.
