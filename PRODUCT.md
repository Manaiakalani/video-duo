# Video Duo

## Product
Dual-pane video viewer for watching two sources at once on one page — especially iPhone Duo and mobile Safari.

## Mechanism
Two `playsinline` video panes with **exclusive audible focus**: only one soundtrack at a time; both can show muted video.

## Audience & scene
Someone comparing or co-watching two clips (sports form, dance, lecture + notes, two streams) on a phone held landscape or an iPhone Duo fold. Dim ambient light; eyes on the panes.

## Platform
Web MVP (Vite + React + TypeScript). Free. Native Pro (dual audible) is later — not this surface.

## Constraints (honest)
- iPhone Safari plays one audible media session at a time
- No dual-audio promises, no YouTube downloaders / DRM bypass / catalog scrapers, no Capacitor wrap
- Prefer MP4 / native HLS; per-pane local file (Photos/Files) and direct http(s) media URL
- No catalog-page loaders (YouTube etc.); exclusive audible focus on web
- Client-only: no media backend or analytics SDK; see `public/privacy.html`

## Surface
Focused player app shell (Operate), not a marketing landing.
