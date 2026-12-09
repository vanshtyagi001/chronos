# Visual Design System & UI Specification

Grounded in `cohere.design.md`, adapted specifically for a calm, high-precision **World Clock & Time API Gateway** utility in **strict light mode**.

---

## 1. Visual Philosophy

- **Editorial restraint**: Pure white canvas (`#ffffff`), near-black ink (`#212121`), generous whitespace, flat surfaces, and thin 1px hairline rules (`#d9d9dd`, `#e5e7eb`) instead of drop shadows.
- **No generic dashboard chrome**: No heavy cards with shadows, no glassmorphism, no decorative gradients, no unnecessary icons or illustrations.
- **Light mode only**: The primary canvas is `#ffffff`. The only dark surface is the signature **deep enterprise green (`#003c33`)** API Overview band (and dark code blocks / footer), creating structured editorial contrast.

---

## 2. Color Tokens

| Token | Hex | Usage |
|---|---|---|
| `--color-canvas` | `#ffffff` | Primary page background and clock card surface |
| `--color-soft-stone` | `#eeece7` | Subtle surface tint for primary reference clock (India) and segmented control tracks |
| `--color-primary` | `#17171c` | Primary pill CTA buttons, active toggle pills, dark footer |
| `--color-ink` | `#212121` | Primary headings, clock numerals, body text |
| `--color-body-muted` | `#616161` | Supporting hero subtitle and explanatory copy |
| `--color-slate` | `#75758a` | Secondary labels, dates, timezone abbreviations |
| `--color-muted` | `#93939f` | Tertiary metadata, footer links, subtle captions |
| `--color-hairline` | `#d9d9dd` | Standard card borders, horizontal dividers, table rules |
| `--color-border-light` | `#e5e7eb` | Inner separators and subtle utility borders |
| `--color-deep-green` | `#003c33` | Full-width API Overview band (`dark-feature-band`) |
| `--color-dark-navy` | `#071829` | Code panel / technical console surface inside dark bands |
| `--color-action-blue` | `#1863dc` | Editorial text links, interactive documentation anchors |
| `--color-focus-blue` | `#4c6ee6` | Keyboard focus rings (`outline: 2px solid #4c6ee6`) |
| `--color-coral` | `#ff7759` | Sparingly used: Analog second hand hairline & live/active dot indicator |
| `--color-pale-green` | `#edfce9` | Subtle DST-active or `200 OK` status pill wash |
| `--color-error` | `#b30000` | Error state text/border |

---

## 3. Typography

Loaded via Google Fonts with clean system fallbacks:
- **Display**: `Space Grotesk` (`400`, `500`) — tight tracking (`-0.02em`), line-height `1.0`–`1.1`.
- **UI & Body**: `Inter` (`400`, `500`) — tabular numerals (`font-variant-numeric: tabular-nums`) on all digital times and offsets so digits never jitter on tick.
- **Technical Labels & Code**: `IBM Plex Mono` (`400`, `500`) — uppercase `12px–14px` labels with `0.28px` tracking (`UTC+05:30`, `ASIA/KOLKATA`, `GET /API/V1/TIME`).

| Role | Font | Size | Weight | Tracking |
|---|---|---|---|---|
| Hero Display | Space Grotesk | `clamp(44px, 6vw, 72px)` | 400 | `-0.02em` |
| Section Heading | Inter | `clamp(32px, 4vw, 48px)` | 400 | `-0.01em` |
| Digital Clock Readout | Space Grotesk | `clamp(36px, 3.2vw, 44px)` | 400 | `-0.02em` + `tabular-nums` |
| City Title | Inter | `20px` | 500 | `-0.01em` |
| Body Standard | Inter | `16px` | 400 | `0` |
| Metadata / Caption | Inter | `14px` | 400 | `0` |
| Technical Mono Label | IBM Plex Mono | `12px–13px` | 400 | `0.28px` |

*Principle*: Avoid heavy bold (`700`) weights. Hierarchy comes from scale, tracking, whitespace, and hairline rules.

---

## 4. Shapes, Spacing & Elevation

- **Radii**: `8px` (`sm`) for clock cards and code containers; `22px` (`lg`) for the `#003c33` API Overview band; `32px` (`pill`) for primary buttons and segmented control pills.
- **Elevation**: Zero drop shadows. Cards use `1px solid #d9d9dd` (or `1px solid #17171c` top accent rule for the India reference card).
- **Spacing**: 8px base (`16px`, `24px`, `32px`, `64px`, `80px` section intervals).

---

## 5. Component Specifications

### 5.1 Header
- Height `72px`, white `#ffffff` background, bottom `1px solid #e5e7eb` hairline.
- Left: Minimal geometric clock mark + `Chronos` wordmark (`Space Grotesk`, 18px).
- Right: Three clean links (`World Clock`, `API`, `Documentation`) with subtle active underline indicator. Collapses cleanly on narrow screens.

### 5.2 Hero & Clock Control Bar
- Headline: `"Time, everywhere."`
- Supporting text: `"One reliable reference for the world's time zones."`
- Inline, unobtrusive control strip aligned to the right/below on mobile:
  - **Display Mode**: Segmented pill (`Digital` | `Analog`)
  - **Time Format**: Segmented pill (`12h` | `24h`) — disabled/subtle when Analog is active or kept accessible
  - **Seconds**: Toggle pill (`Seconds: On` | `Off`)
  - Subtle live sync indicator in mono (`SYNCED · UTC`)

### 5.3 Six-Location Clock Grid
- Desktop (`>=1024px`): `grid-cols-3` (3 columns × 2 rows), `gap-6` (`24px`).
- Tablet (`768px–1023px`): `grid-cols-2`, `gap-5`.
- Mobile (`<768px`): `grid-cols-1`, `gap-4`.

#### Clock Card Anatomy (`8px` radius, `24px–28px` padding)
1. **Top Row**:
   - Left: City & Country (`India` / `New Delhi`, `London` / `United Kingdom`, etc.)
   - Right: Day/Night indicator (minimal geometric sun/moon 14px SVG + `Day` or `Night` mono label) + optional `DST` pill if daylight saving is active.
   - *Primary Reference Distinction (India)*: Warm `#eeece7/45` subtle surface fill, `1px solid #17171c` border (or `2px` top rule), and a crisp `REFERENCE · UTC+05:30` mono tag.
2. **Center Readout**:
   - **Digital Mode**: Large `Space Grotesk` `tabular-nums` time (`20:17:21` or `08:17:21 PM`), with smaller `AM`/`PM` in `IBM Plex Mono` when in 12h mode.
   - **Analog Mode**: Centered `164px × 164px` minimal SVG circular face:
     - Outer `1px` `#d9d9dd` ring (or `#17171c` for India), 12 crisp radial hour ticks (`#212121` at 12/3/6/9, `#93939f` otherwise).
     - Thin-line hour hand (`2px`, `#17171c`), minute hand (`1.5px`, `#212121`), and optional second hand (`1px`, `#ff7759` coral) with tiny center pivot.
     - Smooth 60fps sweep via `requestAnimationFrame` when `prefers-reduced-motion: no-preference`, falling back to crisp 1-second steps when reduced motion is enabled.
     - Accessible `aria-label` announcing the current local time.
3. **Bottom Metadata Row** (`1px solid #e5e7eb` top divider):
   - Left: Formatted local date (`Wed, 9 Dec 2026`)
   - Right: Mono technical metadata (`IST · UTC+05:30`)

### 5.4 Deep Green API Overview Band (`#003c33`)
- Full-width rounded band (`22px` radius on desktop container, `64px–80px` vertical padding, `#003c33` background, `#ffffff` text).
- Two-column layout on desktop:
  - Left: Mono label (`TIME API GATEWAY`), heading (`Authoritative UTC & license validation at the edge.`), concise summary of server-side UTC synchronization and D1-backed subscription verification, plus white pill CTA (`Read API Documentation`) and underlined secondary link (`Check /api/v1/health`).
  - Right: Dark `#071829` console card (`8px` radius, `1px solid rgba(255,255,255,0.12)`) showing live `GET /api/v1/time` request, HTTP `200 OK` badge, and live dynamically fetched JSON response with a `Refresh` trigger.

### 5.5 Documentation View
- Clean white editorial layout with left sticky section index and right endpoint specifications:
  - Authentication & Ed25519 signature verification guide
  - All 5 endpoints with method badges, parameters, request/response JSON, and error tables
  - Language switcher tabs (`JavaScript (fetch)` | `Java 17+ (HttpClient + Ed25519)`) with copy-to-clipboard buttons
  - Honest security & offline-grace documentation block

---

## 6. Accessibility & Reduced Motion

- Semantic landmarks (`<header>`, `<main>`, `<section>`, `<footer>`, `<nav>`).
- Keyboard-accessible segmented controls (`role="radiogroup"` / `aria-checked`) and visible `#4c6ee6` focus outlines.
- WCAG AA contrast (`#212121` on `#ffffff` = 16.1:1; `#ffffff` on `#003c33` = 12.6:1).
- `@media (prefers-reduced-motion: reduce)` disables smooth analog sweep and CSS transitions.
