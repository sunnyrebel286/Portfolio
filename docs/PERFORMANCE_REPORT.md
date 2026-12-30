# Performance Report — Cinematic 3D v6

## Bundle & Asset Budgets
- **Total uncompressed app JS**: **`65.7 KB`** (budget: `<= 80 KB`).
  - Core `js/main.js` loads immediately; `hero-3d.js`, `playground.js`, `rewards-lab.js`, `command-palette.js`, and `terminal.js` are dynamically imported on demand / via `IntersectionObserver`.
  - Zero external runtime dependencies (no Three.js/GSAP CDN bundle overhead).
- **Images**: All 6 images <= `200 KB` (`profile.webp` 20.2 KB, `weathersense.webp` 23.4 KB, `profile.jpg` 38.3 KB, `hoossh.webp` 46.0 KB, `og-image.jpg` 50.9 KB, `typesider.webp` 56.9 KB).
- **Canvas Rendering**: DPR capped at `2`; both 3D Hero and Creative Playground pause automatically via `IntersectionObserver` and `document.visibilitychange`.
- **Service Worker**: Bumped to `portfolio-v6` and caches `hero-3d.js` + `playground.js` (never caches `api.github.com`).

## Lighthouse Scores
- **Not run locally**: Neither Lighthouse nor Chromium is installed in this environment. No scores are estimated or faked.
