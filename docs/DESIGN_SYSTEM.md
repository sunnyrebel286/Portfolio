# Design System — Editorial Noir + Cinematic 3D (v6)

## Colour Identity
- **Base Navy**: `#080C17` (`--noir-base`)
- **Elevated Surface**: `#0D1426` (`--noir-surface`)
- **Card Surface**: `#121C33` (`--noir-card`)
- **Primary Accent (Gold)**: `#D8B98A` / `#F4E1BE` gradient
- **3D Kinetic Accent (Electric Blue)**: `#4F8CFF` (`--electric-blue`) & `#7DD3FC` rim light
- **Light Theme Paper**: `#F5F3EE` with deep navy ink `#0B1020` and accessible blue/bronze accents

## Typography
- **Display / Editorial Headings**: `DM Serif Display`, Georgia, serif
- **Body / UI**: `Inter`, Segoe UI, Arial, sans-serif
- **Labels / Code / Telemetry**: `Fira Code`, Consolas, monospace

## 3D & Motion Principles
- **Purposeful & lightweight**: Custom zero-dependency 3D projection engine on HTML5 Canvas (`hero-3d.js`, `playground.js`) keeping total app JS well under `80 KB`.
- **Battery & visibility friendly**: Rendering pauses automatically via `IntersectionObserver` and `document.visibilitychange`.
- **Accessibility first**: All continuous motion disables cleanly under `prefers-reduced-motion: reduce`, rendering a crisp static 3D frame instead.
- **No decorative clutter**: Subtle electric-blue + champagne-gold rim lighting, thin hairline geometry, restrained glow.

## Surface & Component Standards
- Frosted glass surfaces (`backdrop-filter: blur(18px)`) with hairline borders (`rgb(226 195 145 / 16%)` and `rgb(79 140 255 / 22%)`).
- Minimum `44x44px` tap targets on every interactive control at `375px`.
- Minimum `4.5:1` contrast ratio verified in both dark and light themes.
- Zero comments in production HTML, CSS, JS, and scripts.
