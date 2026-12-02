# Binara Prabhanga: portfolio

A one-page portfolio. A slate "studio stage" stays pinned on the left while the right-hand column scrolls. Scrolling moves between seven cards: Binara (00) and six projects (01 to 06). Static HTML, CSS and vanilla JavaScript. No build step, no libraries, no tracking.

## Run it

Use a local server. Opening `index.html` by double-click also works, because nothing is fetched at runtime.

```
python -m http.server 8080
```

Then open http://localhost:8080.

## Deploy

Upload the whole folder to any static host (Cloudflare Pages, Netlify, Vercel, GitHub Pages). Nothing to build.

## Files

- `index.html`: all text. The side panel holds one `<article class="build">` per card, in order. Each project lists its features as `<li class="piece">`.
- `style.css`: the header, the pinned stage, the cards and the side panel. Colours are the variables at the top (`--ink`, `--slate`, `--cool`, `--paper`, `--rule`).
- `sections.css`: everything below the stage (ticker, About, Experience, Archive, Writing, Music, Toolkit, Contact). It loads after `style.css`. Old section rules (about line 220 to 329 of `style.css`, plus a few in its media queries) are no longer used and can be deleted.
- `app.js`: the `PROJECTS` array at the top, then the scroll, pin and zoom behaviour.
- `assets/`: `binara.jpg` (your photo), `inter-600.woff2` (font), `bp-mark.svg` (logo and favicon).

## How a project card works

A card has three parts that stay in step:

1. **The panel text** in `index.html` (description, numbered features, tech chips, status tag).
2. **The stage card**, drawn by `app.js` from that same panel text. Edit the panel text and the card updates.
3. **The architecture box** (top right of the stage), from `hud` in `PROJECTS` in `app.js`. Each row is `['label', 'value']`.

Order matters: the nth `<article class="build">` matches the nth item in `PROJECTS`.

## Change things

- **Photo:** replace `assets/binara.jpg`. Pin 1 is at `pins: [{ n: 1, x: 0.66, y: 0.12 }]` in `PROJECTS[0]`. `x` and `y` are fractions of the photo (0 to 1). The zoom centres on the pin.
- **Add or reorder a project:** add or move its `<article class="build">` in `index.html`, and its entry in `PROJECTS` in `app.js`, in the same position. Update the "Project 0N / 06" labels.
- **Zoom strength:** `const z = mobile() ? 2 : 2.3` in `zoomTo()` in `app.js`.
- **Contact links:** the `#contact` section at the bottom of `index.html`.

## Open items

Search `index.html` for `CONFIRM`. These need your answer before you publish:

- Glitz and Clicks: your exact role, and any numbers you want to show.
- DeepShield: public wording and the demo video link. Its architecture rows in `app.js` follow the project title only.
- Enlear technical writer role: LinkedIn gives only the title and dates. Add what you wrote.
- The "Exceptional" performance rating (left off).
- Featured Medium articles, violin level and any recordings, and your Upwork and Fiverr links.

## Accessibility and motion

- Keyboard: Tab to a pin or feature and press Enter or Space to zoom. Arrow keys change card. Esc zooms out.
- `prefers-reduced-motion` turns off the camera move, the waveform and looping animations.
- The page works without JavaScript, with all text visible.

## Credits

See `CREDITS.md`.
