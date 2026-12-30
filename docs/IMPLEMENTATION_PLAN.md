# Implementation Plan — Cinematic 3D v6

1. **Safety & Branching**: Create tag `backup-before-3d-v6` and branch `cinematic-3d-v6`. Do **not** push/merge to `main` without explicit user approval.
2. **Audit & Docs**: Generate `docs/PROJECT_AUDIT.md`, `docs/DESIGN_SYSTEM.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/QUALITY_CHECKLIST.md`.
3. **3D Hero Module (`js/features/hero-3d.js`)**:
   - Original perspective-projected 3D rotating icosahedron core + dual orbital rings + atmospheric depth particles.
   - Electric-blue (`#4F8CFF`) & champagne-gold (`#D8B98A`) lighting, mouse parallax camera, scroll-linked rotation.
   - Pauses when off-screen or tab hidden; static frame under `prefers-reduced-motion`.
4. **Creative Playground (`js/features/playground.js`)**:
   - Lazy-loaded via `IntersectionObserver`.
   - Tabbed experiments: Particle Universe, Interactive 3D Object (drag to rotate, shape/material switcher), Generative Visuals (procedural harmonic pattern with controls).
5. **HTML & CSS Upgrades**:
   - Add `<canvas id="hero-3d-canvas">` inside `.hero`.
   - Add subtle non-blocking CSS entrance line (no fake percentage loader).
   - Add `#playground` section after `#rewards-lab` (with zero removal of existing sections).
   - Add verified `FreshNest` repo entry in `#more-projects` and `LeetCode` (`https://leetcode.com/u/Sani286/`) link in Hero socials & Contact card.
   - Blend subtle electric-blue accent tokens into `css/style.css` without sacrificing contrast.
   - Bump `sw.js` cache to `portfolio-v6` and add new modules to `APP_SHELL`.
6. **Pipeline & Verification**:
   - Add `leetcode.com` to bot-guard warning host regex in `scripts/pipeline.js`.
   - Add Playwright smoke checks for `#hero-3d-canvas` and `#playground` experiment tabs.
   - Run `node scripts/pipeline.js --check-links` and verify total JS stays under `80 KB`.
7. **Reports & Handoff**:
   - Create `docs/FINAL_QA_REPORT.md`, `docs/PERFORMANCE_REPORT.md`, `docs/ACCESSIBILITY_REPORT.md`, `docs/DEPLOYMENT_REPORT.md`.
   - Commit on `cinematic-3d-v6` and pause for explicit push/deploy approval.
