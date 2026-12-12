# Dharshan J — Portfolio

A quiet, space-themed portfolio built around a single photograph: the
Butterfly Nebula (NGC 6302), captured by Hubble.

No build step, no framework, no 3D intro sequence. Plain HTML, CSS, and a
small vanilla-JS file.

## Design

- **Background** — the nebula photograph is fixed behind the page
  (`assets/nebula-bg.jpg`, 2400px / 391KB; a 1200px / 118KB version is
  served to small screens). A dark scrim gradient keeps text legible
  without hiding the image. On scroll the image drifts a few pixels
  (rAF-throttled parallax); it does not move under `prefers-reduced-motion`.
- **Colour** — near-black throughout, warm off-white text, and one accent:
  ember orange (`#e2602a`) sampled from the amber lobes of the nebula.
  No rainbow gradients, no glow effects.
- **Type** — Space Grotesk for headings, Inter for body text, IBM Plex
  Mono for labels/coordinates, and one italic serif line in the hero as a
  counterpoint.
- **Layout** — hairline rules and an indexed, document-like structure
  (01 About · 02 Skills · 03 Work · 04 Education · 05 Contact) instead
  of floating glass cards.

## Files

```
portfolio/
├── index.html              # All content as real HTML (works with JS off)
├── style.css               # Design tokens, layout, responsive rules
├── script.js               # Reveal-on-scroll, nav, parallax, copy-email, form→mailto
├── assets/
│   ├── nebula-bg.jpg           # Butterfly Nebula, 2400w (converted from weic2316a.tif)
│   └── nebula-bg-mobile.jpg    # Butterfly Nebula, 1200w
└── README.md
```

## Run locally

```bash
# from the portfolio/ folder — any static server works
python -m http.server 8000
# or double-click serve.ps1 (opens the browser for you)
# or just open index.html in a browser
```

## Updating the live site (regular updates)

This repo is deployed with **GitHub Pages** from the `main` branch:

- **Live:** https://darshan477.github.io/portfolio/
- **Repo:** https://github.com/darshan477/portfolio

After editing `index.html`, `style.css`, or `script.js`:

1. Double-click **`update.bat`** in this folder (type a short message when asked), **or** run:
   - `powershell -ExecutionPolicy Bypass -File .\update.ps1 "your message"`
2. Wait ~30-60 seconds, then hard-refresh (Ctrl+F5) the live URL.

No build step — the files deploy as-is. The remote is already configured
(`origin = https://github.com/darshan477/portfolio`), and git
remembers your login via Git Credential Manager, so pushes just work.

Manual equivalent (if you prefer git directly):

```bash
git add -A
git commit -m "your message"
git push origin main
```

## Notes

- The contact form has no backend: submitting opens the visitor's email
  client with a pre-filled message to `darshannn80@gmail.com`.
- Background photo: Butterfly Nebula (NGC 6302) — NASA / ESA / Hubble
  (file `weic2316a.tif`, converted and resized for the web).
