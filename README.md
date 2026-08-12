# Akshat ♥ Sanskrati

A tiny, playful "do you hate me?" apology site that ends in love. Plain HTML/CSS/JS — no build step, no dependencies.

**Live site:** https://akshat8171.github.io/ui-interaction-demo/

**Repo:** https://github.com/akshat8171/ui-interaction-demo

## Open it locally

Just double-click `index.html`, or serve it with any static server, e.g.:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

(Google Fonts requires an internet connection; everything else works fully offline.)

## Deploy on GitHub Pages

This repo is structured to work as the **root** of GitHub Pages with zero config:

1. Push this repo to GitHub.
2. Go to **Settings → Pages**.
3. Under "Build and deployment", set **Source: Deploy from a branch**, branch **main** (or whichever default branch), folder **/ (root)**.
4. Save — your site will be live at `https://<username>.github.io/<repo>/` within a minute or two.

No build tools, bundlers, or `dist/` folder needed — `index.html` at the repo root is all Pages needs.

## Adding your own photos

By default each stage shows a cute SVG illustration from `assets/svg/`. To use real photos instead, just drop image files into `assets/images/` using this naming convention — the site automatically prefers a photo over the SVG if one exists:

| Stage | Filename (any one of these) |
|---|---|
| Stage 1 — "Are you seriously don't love me?" | `assets/images/stage1.jpg`, `.png`, or `.webp` |
| Stage 2 — "Are you fuckkkkkkkngggg serious??" | `assets/images/stage2.jpg`, `.png`, or `.webp` |
| Stage 3 — "Wait… you REALLY don't love me?" | `assets/images/stage3.jpg`, `.png`, or `.webp` |
| Stage 4 — "Sanskrati… say it ain't so 🥺" | `assets/images/stage4.jpg`, `.png`, or `.webp` |

Tips:
- Square-ish images (e.g. 600×600px) look best since they're displayed in a rounded, centered frame.
- Keep file sizes small (under ~500KB each) for fast loading.
- No code changes needed — the JS in `app.js` automatically checks for `stage1.jpg` → `stage1.jpeg` → `stage1.png` → `stage1.webp`, and falls back to the bundled SVG if none exist.
- The celebration ending's `assets/svg/love-couple.svg` can also be swapped for a real photo by editing the `<img>` `src` in `index.html` (search for `love-couple.svg`).

## The flow

1. **Intro:** "DO YOU HATE ME?" with Yes/No.
   - **No** → love celebration ending (floating hearts, confetti, message from Akshat).
   - **Yes** → escalates through 4 increasingly dramatic stages, each with its own image and question.
2. **Stages 1–4:** Any "No" jumps straight to the celebration ending. "Yes" advances to the next stage.
3. **Final stage:** "I'm asking one last time…" — the **Yes** button runs away from the cursor/touch forever, so it can (almost) never be caught by a mouse or finger. **No** still leads to the celebration ending. (Keyboard/assistive-tech users can still activate the Yes button directly, as an accessibility fallback.)

## Files

- `index.html` — markup for all stages
- `styles.css` — Blush Blossom palette, fonts, animations (see `DESIGN_NOTES.md`)
- `app.js` — stage navigation, floating hearts, confetti, runaway-button logic, photo fallback
- `assets/svg/` — placeholder illustrations (sad-puppy, shocked-face, tearful, heartbroken, love-couple)
- `assets/images/` — drop your own personal photos here (optional, see above)
