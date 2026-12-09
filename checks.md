# Testing, Security & Deployment Verification Checklist

## 1. Automated Test Coverage (`npm test`)

- [ ] **UTC Timestamp Correctness**: `GET /api/v1/time` returns `timestamp` (ms), `unix` (s), `iso` (valid ISO-8601 UTC ending in `Z`), and `timezone: "UTC"`.
- [ ] **Timezone Conversion**: `GET /api/v1/timezone?tz=...` accurately formats all 6 primary zones (`Asia/Kolkata`, `Europe/London`, `America/New_York`, `America/Los_Angeles`, `Asia/Dubai`, `Asia/Tokyo`).
- [ ] **Daylight Saving Transitions**:
  - `America/New_York` before and after spring-forward (`2026-03-08T07:00:00Z` -> `EDT` `UTC-04:00` vs `EST` `UTC-05:00`) and fall-back (`2026-11-01`).
  - `Europe/London` before and after BST transition (`2026-03-29` & `2026-10-25`).
  - `Asia/Kolkata` (`is_dst: false`, `UTC+05:30` year-round).
- [ ] **Invalid Timezone Handling**: Rejects `Mars/Olympus`, empty `tz`, and malformed strings with HTTP `400` and `INVALID_TIMEZONE`.
- [ ] **Subscription Expiry Semantics**:
  - `now < expires_at` -> `active`, `valid: true`, `remaining_seconds > 0`.
  - `now === expires_at` -> `expired`, `valid: false`, `remaining_seconds === 0`.
  - `now > expires_at` -> `expired`, `valid: false`, `remaining_seconds === 0`.
- [ ] **Subscription States**: Properly returns `revoked`, `suspended`, and `not_found` with `valid: false`.
- [ ] **Authentication & Tampering**:
  - Missing `Authorization` header -> `401 UNAUTHORIZED`.
  - Invalid/unknown Bearer token -> `401 UNAUTHORIZED`.
  - Revoked API client -> `403 CLIENT_REVOKED`.
  - Stale `X-Request-Timestamp` (>300s skew) -> `401 REQUEST_EXPIRED`.
  - Client-supplied `expires_at` in request body is ignored.
- [ ] **Ed25519 Signature Verification**: Validating the returned `signature` with `SIGNING_PUBLIC_KEY` succeeds for intact payloads and fails if any field is modified.
- [ ] **Rate Limiting**: Exceeding configured threshold returns `429 RATE_LIMITED`.
- [ ] **API Consistency & Security**: Error responses never include stack traces, SQL errors, or tokens; `Cache-Control: no-store` is present on `/api/v1/*`.

---

## 2. Frontend UI, UX & Accessibility Checklist

- [ ] **Six Clocks Synchronized**: All 6 IANA locations update in lockstep from one shared ticker without drift.
- [ ] **India Primary Reference**: Visually distinguished via subtle surface/border treatment and `REFERENCE` mono label.
- [ ] **Modes & Persistence**:
  - Digital mode displays `HH:MM:SS` (or `HH:MM` when seconds hidden), 12h/24h toggle, and local date.
  - Analog mode displays minimal circular clock face with hour/minute/second hands and crisp markers.
  - Preferences (`mode`, `hour12`, `showSeconds`) persist in `localStorage` across page reload.
- [ ] **Design Fidelity (`cohere.design.md`)**:
  - Strict light mode (`#ffffff` canvas, `#212121` ink, `#17171c` pill CTAs, `#003c33` API band, `#eeece7` stone accents, `#d9d9dd` 1px borders).
  - Fonts: `Space Grotesk`, `Inter`, `IBM Plex Mono`.
  - No heavy drop shadows, no glassmorphism, no excessive gradients.
- [ ] **Responsiveness & A11y**:
  - 3×2 desktop, 2×3 tablet, 1-column mobile.
  - Keyboard navigable controls with visible `#4c6ee6` focus ring.
  - `prefers-reduced-motion` disables smooth analog sweep in favor of 1s ticks.

---

## 3. Build & Pre-Deploy Checklist

- [ ] `npm run typecheck` passes with 0 errors.
- [ ] `npm test` passes all test suites.
- [ ] `npm run build` produces `dist/client` cleanly.
- [ ] `npx wrangler deploy --dry-run` validates Worker & Static Assets configuration.
- [ ] Local `wrangler dev` smoke tests pass against local D1 migrations.
