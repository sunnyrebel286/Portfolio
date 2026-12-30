# Project Audit — Sani Kumar Portfolio (v6 Cinematic 3D)

## Repository Snapshot
- Stack: Plain HTML5, CSS3, Vanilla ES Modules (zero build step, zero runtime dependencies).
- Hosting: GitHub Pages via `.github/workflows/pages.yml` (`test` -> `deploy` -> `verify-live`).
- Quality gate: `node scripts/pipeline.js --check-links`.
- Current baseline: Commit `fbb67ac` (Run #25 green, live at `https://sunnyrebel286.github.io/Portfolio/`).

## Existing Features Preserved
- Editorial Noir dark navy + champagne gold theme + light theme toggle (`localStorage` persisted).
- Responsive header with mobile drawer (`< 1100px`), active desktop underline (`>= 1100px`), Resume PDF CTA, Command Palette (`Ctrl+K`/`Cmd+K`), Terminal (`backtick`).
- Hero arch-shaped WebP portrait with floating stack chips (`C# & .NET Core`, `SQL & EF Core`), live IST clock, typewriter line, proof strip, "Currently" line.
- About section with 4 engineering principles.
- Grouped technical skills with interactive filter tabs.
- "Inside the Backend" architecture section (flow diagram, tabbed C#/SQL samples, Copy button, local simulation trace).
- Interactive Rewards Lab (`js/features/rewards-lab.js`): Eligibility Engine demo, Time-Tamper demo, Mock REST API playground (200/400/404).
- Featured Projects (`TypeSider Platform`, `HOOSSH CRM`, `WeatherSense`) with consistent browser frames, lightbox (`Escape` + focus trap), and case studies (`case-studies/typesider.html`, `case-studies/hoossh.html`).
- More Projects (`Digital Clock`, `Pixabay Image Browser`) + verified GitHub repo integration (`sessionStorage` 10-min cache + inline SVG language chart).
- Experience timeline, Education/Certifications/Recognition, print-ready `resume.html`, vCard (`.vcf`) download, validated `mailto:` contact form.
- PWA (`manifest.webmanifest`, `sw.js` `portfolio-v5` -> bump to `portfolio-v6`, 192/512 PNG icons).
- SEO (`canonical`, `og-image.jpg` 1200x630, Twitter cards, JSON-LD `Person`, `CreativeWork`, `BreadcrumbList`, `sitemap.xml`, `robots.txt`, `404.html`).

## Verification of Candidate Projects & Profiles
- `FreshNest` (`https://github.com/sunnyrebel286/FreshNest`): **Verified** — public non-fork HTML repo. Added to More Projects.
- `SmartKey`, `BotDetectionSystem`, `Sentry`: **Not found** on `sunnyrebel286` public GitHub — omitted to avoid inventing projects.
- `LeetCode` (`https://leetcode.com/u/Sani286/`): User-provided URL; returns HTTP `403` to automated `curl` (Cloudflare guard). Added with bot-guard warning rule in `scripts/pipeline.js`.
- Contact form backend: No Formspree/API endpoint provided — retains honest `mailto:` draft flow with copy-email and vCard alternatives.

## Gaps Upgraded in v6
1. Interactive **3D Hero scene** (`js/features/hero-3d.js`) with perspective-projected floating geometry, electric-blue + gold lighting, atmospheric depth particles, mouse parallax, and scroll rotation.
2. Subtle **non-blocking cinematic entrance overlay** (CSS-only, no fake percentages, respects `prefers-reduced-motion`).
3. Dedicated **Creative Playground** (`js/features/playground.js`) with 3 original interactive experiments (Particle Universe, Interactive 3D Object, Generative Harmonic Visuals).
4. **Electric blue accent harmony** blended into the existing dark navy + champagne gold Editorial Noir system.
5. **FreshNest** and **LeetCode** links added transparently.
