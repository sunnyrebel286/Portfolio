# Upgrade v3 — Feature Audit & Decision Table

Source of truth for factual claims: `assets/documents/Sani_Kumar_Resume.pdf`.
History reviewed across `main` (`backup-before-upgrade` tag at `c9098f0` back through `7924a17`).

| Feature / Element | Where It Lives | Decision | Reason |
| --- | --- | --- | --- |
| Dark navy + gold + serif/sans/mono identity | `css/style.css` | KEEP | Defines the site's calm, credible engineering identity. |
| Light / dark theme toggle with persistence | `index.html`, `js/main.js` | IMPROVE | Fix `.code-panel .button--gold` contrast leak in light theme and keep AA contrast across all panels. |
| Sticky header navigation | `index.html`, `css/style.css` | IMPROVE | Add a visible Resume download button in the header for 30-second recruiter scanning. |
| Skip link & visible focus rings | `index.html`, `css/style.css` | KEEP | Required for keyboard accessibility and WCAG 2.2 AA. |
| Hero availability badge & location | `index.html` | KEEP | Verified availability and location (`Noida, Uttar Pradesh, India`). |
| Hero live IST clock | `index.html`, `js/main.js` | KEEP | Restored and working; uses `Intl.DateTimeFormat` with `Asia/Kolkata`. |
| Hero typewriter role line | `index.html`, `js/main.js` | KEEP | Restored; displays static text when `prefers-reduced-motion` is enabled. |
| Hero value statement & proof strip | `index.html` | IMPROVE | Add a crisp proof strip with only verified facts (current role, stack, MCA CGPA 8.23) and a "Currently" line. |
| Arch-shaped hero portrait with floating chips | `index.html`, `css/style.css` | RESTORE | Restores signature framing from earlier versions (`58e177f`) without clipping (`overflow: visible` on wrapper, border radius on image). |
| Hero constellation canvas background | Earlier `js/main.js` (`58e177f`) | REMOVE | Decorative animation adds CPU cost and visual noise without helping hiring managers evaluate engineering work. |
| Hero stat `1.5+ Years Hands-on` | Earlier `index.html` (`58e177f`) | REMOVE | Imprecise rounding; resume gives exact start date (`Jan 2025`) and roles instead. |
| Eyebrow title `BACKEND DEVELOPER & ARCHITECT` | Earlier `index.html` (`58e177f`) | REMOVE | Resume title is `Backend Developer`, not `Architect`. |
| About section + 4 engineering principles | `index.html` | KEEP | Concise explanation of contract-first API design, data/query discipline, maintainability, and continuous learning. |
| Grouped technical skills | `index.html` | KEEP | Matches resume skills grouped for fast scanning. |
| Skills filter tabs | `index.html`, `js/main.js` | KEEP | Restored interactive category filtering (`All`, `Backend`, `Languages`, `Databases`, `Frontend`, `Dev Tools`). |
| "Inside the Backend" architecture section | `index.html`, `js/main.js` | IMPROVE | Keep flow diagram, tabbed C#/SQL samples with Copy button, and simulation log labeled clearly as anonymised sample; replace emojis with inline SVG icons. |
| Simulated `1.8ms` / `1.1ms` timings in trace log | Earlier `index.html` (`58e177f`) | REMOVE | Sample simulation must not display numbers that look like real production telemetry. |
| Project card 3D hover tilt | Earlier `js/main.js` (`58e177f`) | REMOVE | Purely decorative and risks jittery motion on laptop trackpads; subtle CSS border/elevation hover is calmer. |
| Browser-frame screenshot component | `index.html`, `css/style.css` | IMPROVE | Standardise TypeSider, HOOSSH, and WeatherSense previews inside one clean browser-frame component with WebP images. |
| TypeSider unverified chips (`1,211 Tyzaps/Day`, `100+ Brand Partners`, `Tamper-Proof`) | Earlier `index.html` (`58e177f`) | REMOVE | Not supported by the resume; replaced with verified architectural facts. |
| HOOSSH unverified chip (`Sub-50ms Query Tuning`) | Earlier `index.html` (`58e177f`) | REMOVE | Unverified latency claim not present in the resume. |
| TypeSider & HOOSSH Case Study pages | `case-studies/typesider.html`, `case-studies/hoossh.html` | IMPROVE | Deep-dive pages with inline SVG architecture diagrams, data model overview, decisions, and next improvements grounded strictly in resume facts. |
| Project screenshot lightbox (Escape + focus trap) | `index.html`, `js/main.js` | IMPROVE | Removed `loading="lazy"` on `#lightbox-image` so previews never stall inside the hidden dialog. |
| More Projects section | `index.html` | KEEP | Verified public repos and live demos (`Digital Clock`, `Pixabay Image Browser`). |
| Live GitHub API repository list | `index.html`, `js/main.js` | KEEP | Fetches real public repos and shows a clear error message if rate-limited or offline. |
| Experience timeline | `index.html` | KEEP | Exact dates, roles, companies, and responsibilities from the resume. |
| Education, certifications & recognition | `index.html` | KEEP | Verified MCA/BCA CGPAs, Coursera/Infosys certifications, and awards/activities. |
| Validated `mailto:` contact form | `index.html`, `js/main.js` | KEEP | Accessible inline validation; honestly states it opens an email draft rather than pretending mail was sent. |
| Copy-email button with toast | `index.html`, `js/main.js` | KEEP | Verified convenient contact action with polite live-region feedback. |
| Emoji UI icons | Earlier `index.html` (`58e177f`) | REMOVE | Replaced with one consistent inline SVG icon set for crisp cross-platform rendering. |
| Scroll progress bar & floating back-to-top button | Earlier `index.html` (`58e177f`) | REMOVE | Redundant on a scannable page with a sticky header and footer back-to-top link. |
| `assets/images/profile.webp` | `assets/images/` | KEEP | Actively wired into hero `<picture>` with `profile.jpg` fallback (`20.2 KB` WebP). |
| `assets/images/og-image.jpg` (1200×630) | `assets/images/` | KEEP | Used by Open Graph and Twitter Card metadata. |
| `404.html`, `robots.txt`, `sitemap.xml`, `.nojekyll` | Repo root | IMPROVE | Add case study URLs and `<lastmod>` to `sitemap.xml`. |
| JSON-LD structured data | `index.html`, `case-studies/*.html` | IMPROVE | Keep `Person` schema on homepage; add `CreativeWork` schema to each case study page. |
| Automated quality gate (`scripts/pipeline.js`) | `scripts/pipeline.js` | IMPROVE | Add Playwright contrast (>= 4.5:1) and 44px tap-target checks at 375px plus case study page validation. |
