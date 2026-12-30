# Accessibility Report — Cinematic 3D v6

- **Semantic structure**: Proper landmarks (`header`, `nav`, `main`, `section`, `article`, `footer`), skip link, sequential headings.
- **Reduced motion**: Both `hero-3d.js` and `playground.js` stop continuous `requestAnimationFrame` loops and render a static frame when `prefers-reduced-motion: reduce` is enabled; `.entrance-bar` is hidden under reduced motion.
- **Keyboard & overlays**: `Ctrl+K`/`Cmd+K` command palette, backtick terminal, and lightbox all support `Escape` close and focus restoration/trapping. Creative Playground uses accessible `role="tablist"`, `role="tab"`, `aria-controls`, and `role="tabpanel"`.
- **Canvas labels**: Decorative `#hero-3d-canvas` uses `aria-hidden="true"`; interactive playground canvases provide descriptive `aria-label` text.
- **Tap targets & contrast**: Existing 44px minimum tap target and >= 4.5:1 dark/light contrast rules are preserved and enforced by CI Playwright checks in `scripts/pipeline.js`.
