# Security

## Supported versions

Security fixes are considered for the current `main` branch of this repository (the GitHub Pages web MVP).

## Reporting a vulnerability

Please **do not** open a public issue for security reports.

Prefer one of:

1. [GitHub private vulnerability reporting](https://github.com/Manaiakalani/video-duo/security/advisories/new) for this repository (if enabled), or
2. A private note via [GitHub issues](https://github.com/Manaiakalani/video-duo/issues/new) marked clearly as security-sensitive (avoid pasting exploit details in the title).

Include the affected URL or commit, steps to reproduce, and impact. We will acknowledge reports as soon as practical.

## Scope notes

Video Duo web is a **client-only** static player:

- There is no Video Duo backend, account system, or first-party analytics SDK.
- Pasting a media URL makes **your browser** request that host (and HLS segment hosts). That is intentional; do not expect same-origin proxying.
- Local files stay in the browser tab via object URLs; they are not uploaded to us.
