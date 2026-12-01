# Video Duo

Dual-pane web player: two `playsinline` videos on one page, with **exclusive audible focus** (only one soundtrack at a time). Built for mobile Safari and iPhone Duo layout — stacked on narrow screens, side-by-side when wide.

## Honest limits

iPhone Safari / WebKit generally allows only one *audible* HTML video at a time. Both panes can show video while muted; tap **Sound** on the side you want to hear. This MVP does **not** promise dual audio, YouTube downloading, or a Capacitor wrap.

## Stack

- Vite + React + TypeScript
- Native HLS on Safari; [hls.js](https://github.com/video-dev/hls.js/) elsewhere
- Local file picker via `input[type=file]` (where the browser allows)

## Develop

```bash
npm install
npm run dev
```

```bash
npm run build
npm run preview
```

## Try on iPhone Duo

1. Open the deployed / preview URL in **Safari** (or Add to Home Screen).
2. Tap **Load demo clips**, then **Play both**.
3. Confirm both frames advance while muted.
4. Tap **Sound** on Pane A, then Pane B — only one side should be audible; the other stays muted (Safari may pause the previous audible session).
5. Rotate / unfold for side-by-side; narrow width stacks the panes.
6. Optional: paste your own MP4/HLS URLs or pick local files.

## Product notes

Web is free for learning Duo UX. True dual-audible playback is a **native AVFoundation** path later — not this browser shell.
