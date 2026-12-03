<div align="center">
  <img src="docs/assets/logo.svg" alt="Video Duo logo" width="96" />
  <h1>Video Duo</h1>
  <p><strong>Two videos on one page, with one soundtrack at a time.</strong></p>
  <p>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-f0a020" alt="License: MIT" /></a>
    <img src="https://img.shields.io/badge/built_with-Vite_%2B_React_%2B_TypeScript-5b8fa8" alt="Built with Vite, React and TypeScript" />
  </p>
  <p>
    <a href="https://manaiakalani.github.io/video-duo/">Live demo</a> &middot; <a href="#honest-limits">Honest limits</a> &middot; <a href="#develop">Develop</a> &middot; <a href="public/privacy.html">Privacy</a> &middot; <a href="SECURITY.md">Security</a>
  </p>
  <img src="docs/assets/hero.png" alt="Video Duo in a desktop browser with two demo clips loaded side by side and Sound on for Pane A" width="800" />
</div>

Dual-pane web player: two `playsinline` videos on one page, with **exclusive audible focus** (only one soundtrack at a time). Built for mobile Safari and iPhone Duo layout: stacked on narrow screens, side-by-side when wide.

## Honest limits

iPhone Safari / WebKit generally allows only one *audible* HTML video at a time. Both panes can show video while muted; tap **Sound** on the side you want to hear. This MVP does **not** promise dual audio, YouTube downloading, DRM bypass, catalog scraping, or a Capacitor wrap. Paste direct MP4/HLS URLs you control or pick local files, not site downloaders.

Video Duo runs in your browser. Videos you open stay on your device; we don’t run a media backend or analytics. Pasting a URL makes your browser fetch that address. See [Privacy](./public/privacy.html) for details.

## Stack

- Vite + React + TypeScript
- Native HLS on Safari; [hls.js](https://github.com/video-dev/hls.js/) elsewhere
- Per-pane **Local file** (Photos / Files on iPhone) and **Media URL** tabs
- Remote URL loads limited to `http:` / `https:` direct media (catalog pages rejected)
- Self-hosted UI fonts and short demo clips (no Google Fonts / demo CDNs)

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
4. Tap **Sound** on Pane A, then Pane B: only one side should be audible; the other stays muted (Safari may pause the previous audible session).
5. Rotate / unfold for side-by-side; narrow width stacks the panes.
6. On each pane: **Local file** → Choose video (Photos / Files), and/or **Media URL** → paste an https `.mp4` / `.m3u8` and **Load URL**.

## Product notes

Web is free for learning Duo UX. True dual-audible playback is a **native AVFoundation** path later, not this browser shell.
