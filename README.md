# no-bubble.github.io

Personal homepage for **nobubble**, a static portfolio of the projects I build and host.

| Project | Live site | Kind | Source folder |
| --- | --- | --- | --- |
| Beanoid | <https://beanoid.github.io> | Browser arena shooter | `Documents/Blip` |
| Toastie | <https://toastieloader.github.io> | Mod loader for Toast Flipper | `Documents/ToastFlipper` |
| Noir | <https://noirtv.github.io> | Streaming front-end | `Documents/aniworld` |

Plain HTML, one stylesheet, one small script, and Lenis from a CDN for smooth scrolling. No build step,
served straight from the repository root. If the Lenis script does not load, the page falls back to native
scrolling.

## Publishing on GitHub Pages

1. Create a public repository named exactly `no-bubble.github.io`.
2. Push these files to the `main` branch.
3. **Settings → Pages → Build and deployment → Source: Deploy from a branch**, then `main` and `/ (root)`, save.
4. The site goes live at <https://no-bubble.github.io>. The first deploy can take a few minutes.

`.nojekyll` is included so Pages serves the files as-is.

## Layout

Near-black dot grid, white type and full-colour banners.

- Fixed header with the GitHub avatar, name and index links
- Hero: a staggered three-line headline over one line of intro
- Work: three plates, each with a small banner, kind, one-liner and link
- About: one screen, set as a short letter. The statement sits on the left with the place and age under it and
  three paragraphs about how I work on the right. Nothing is hidden behind a click.
- Games: its own screen after About, opened by "Where the time went". One card per row, alternating left and
  right, with a single branch zigzagging down between them: it leaves one card, crosses the middle, and reaches
  the next. The branch fills from the top as you scroll it.
- **The games list:** each `<li class="game">` in `.games__list` is a full cover from `assets/games/full/`, the
  game's name and one line on why it stayed installed. Covers sit in a 616x353 frame with `object-fit: contain`,
  so nothing is cropped. Cards are 40% wide and alternate sides with `margin-left/right: auto`.
- **The scroll:** the games block is an IIFE in `assets/main.js`. Wheel deltas there are eased towards a target
  (`glide`), so the list glides and stops with the same feel as the rest of the page, and it stays inside its own
  window. Scrolling by keys or by dragging the bar is picked up from the `scroll` event instead. At either end of
  the list the wheel is handed back to the page, so scrolling up from the first card returns to About; while the
  list can still move it keeps the wheel and stops the event there.
- **The branch:** `.games__tree` is an SVG inside `.games__scroll`, so it moves with the cards. `shape()` builds one
  path through the middle of every cover's inner edge, which is what makes it zigzag; each turn is cut with an
  18px quadratic so the corner reads as drawn rather than as a needle. It runs again on resize and through a
  `ResizeObserver`. The bright copy of the path is revealed from the top
  with `stroke-dasharray`/`stroke-dashoffset`, and the dot at its head is placed with `getPointAtLength`. To add a
  game, add an `<li>` and the branch redraws itself.
- **Where the list came from:** a hand-picked six. The order follows playtime from this machine's Steam install
  (`Steam/userdata/<id>/config/localconfig.vdf`, the `Playtime` value in minutes), with R.E.P.O. added last. Art is
  each store's own `header.jpg` (460x215) or `capsule_616x353.jpg`, kept at native size in `assets/games/full/` and
  shown whole inside a 616x353 frame, so nothing is cropped. To change a game, edit its `<li class="game">`: the
  image, `.game__name` and `.game__why`.
- **Motion:** bubbles, reveal, parallax, tilt and the games scroll live in `assets/main.js` and switch off under
  `prefers-reduced-motion: reduce`.
- **Preview locally:** open `index.html` directly, or run `python -m http.server` and visit
  <http://localhost:8000>.
