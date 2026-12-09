# Product & Architecture Plan — World Clock & Time API Gateway

## 1. Product Vision

Build a production-quality **World Clock and Time API Gateway** deployed on Cloudflare infrastructure with two equally important responsibilities:

1. **World Clock Interface**: A calm, editorial, minimal web utility built in strict light mode following `cohere.design.md`. It presents six synchronized IANA time zones (with India as the primary reference location), supports Digital and Analog display modes, and provides an integrated API overview and developer documentation experience.
2. **Authoritative Time & Subscription API Gateway**: An independent, versioned REST API (`Hono` on Cloudflare Workers) backed by `Cloudflare D1`, `Cloudflare KV`, `Cloudflare Rate Limiting`, and `Cloudflare Secrets`. External applications (including Java desktop software and web services) can retrieve authoritative UTC time, convert IANA time zones, and validate subscription/license expiration without loading or depending on the frontend UI.

---

## 2. Core Functional Requirements

### 2.1 World Clock Frontend
- **Six Configured IANA Time Zones** (never hardcoded UTC offsets):
  1. **India** — `Asia/Kolkata` *(Primary / Reference Location)*
  2. **London** — `Europe/London`
  3. **New York** — `America/New_York`
  4. **Los Angeles** — `America/Los_Angeles`
  5. **Dubai** — `Asia/Dubai`
  6. **Tokyo** — `Asia/Tokyo`
- **Clock Card Information**:
  - City and country
  - Current local time (Digital `HH:MM:SS` or `HH:MM`, or minimal SVG Analog face)
  - Current local date
  - Timezone abbreviation (e.g., `IST`, `GMT`/`BST`, `EST`/`EDT`, `PST`/`PDT`, `GST`, `JST`)
  - Dynamic UTC offset (e.g., `UTC+05:30`, `UTC-05:00`)
  - Day / Night indication based on local hour
  - Daylight Saving Time (`DST`) indication when active
  - Subtle editorial distinction for India (`Asia/Kolkata`) as the primary reference clock
- **Synchronization & Controls**:
  - Single shared clock engine (`useClockEngine`) driving all six clocks in lockstep without independent drift, optionally calibrating offset against `GET /api/v1/time`.
  - Unobtrusive controls persisted in `localStorage`:
    - Digital / Analog mode toggle
    - 12-hour / 24-hour format toggle
    - Show / Hide seconds toggle
  - Light mode only (`#ffffff` editorial canvas, `#003c33` deep enterprise green API band, `#eeece7` soft stone accents).
  - Responsive layout: 3×2 grid on desktop (`>=1024px`), 2×3 on tablet (`768–1023px`), 1-column on mobile (`<768px`).

### 2.2 Time & Subscription API Gateway
- **Public Time Endpoints**:
  - `GET /api/v1/time` — Current server UTC time (`timestamp`, `unix`, `iso`, `timezone: "UTC"`).
  - `GET /api/v1/timezone?tz=<IANA>` — Local date/time, UTC offset, DST flag, and ISO representation for any valid IANA timezone.
  - `GET /api/v1/health` — Operational health, UTC timestamp, and API version without leaking internal infrastructure.
- **Authenticated Subscription Endpoints**:
  - `POST /api/v1/subscription/validate` — Authenticates client/license, retrieves stored UTC expiry from D1, compares against authoritative server UTC (`nowMs >= expiresAtMs`), and returns an **Ed25519-signed** validation payload (`active`, `expired`, `not_found`, `revoked`, `suspended`).
  - `GET /api/v1/subscription/status` — Authenticated read of current subscription status and metadata.
- **Administrative Separation**:
  - Zero public administrative HTTP endpoints. Provisioning, revocation, suspension, and API key rotation are performed exclusively via local Wrangler D1 CLI tooling (`scripts/admin-cli.ts`).

---

## 3. Architecture Overview

```text
Browser / External Apps
        │
        ▼ (HTTPS)
Cloudflare Edge
  ├── Static Assets (/ , /assets/*) ──► Workers Static Assets (dist/client)
  └── API Routes (/api/v1/*)         ──► Cloudflare Worker (Hono)
                                            ├── Rate Limiter Binding
                                            ├── Server UTC (Date.now())
                                            ├── Cloudflare D1 (subscriptions, api_clients, audit)
                                            ├── Cloudflare KV (non-critical config/metadata)
                                            └── Cloudflare Secrets (SIGNING_PRIVATE_KEY, TOKEN_PEPPER)
```

### Separation of Concerns
- `worker/` contains all backend routing, middleware, crypto, D1 queries, and timezone logic. It has zero dependency on React or `src/`.
- `src/` contains the React + Vite + Tailwind frontend. It communicates with `/api/v1/time` only as a consumer, and renders the World Clock, `#003c33` API Overview band, and interactive Documentation view.
- `shared/types.ts` defines shared TypeScript interfaces for API payloads so frontend and backend contracts stay strictly aligned.

---

## 4. Technical Risks & Mitigations

| Risk | Mitigation |
|---|---|
| **Independent clock drift in UI** | Single centralized `useClockEngine` ticks on exact `1000 - (now % 1000)` boundaries (or `requestAnimationFrame` for smooth analog sweep) and shares one `Date` instant across all 6 cards. |
| **DST & offset inaccuracies** | Use native `Intl.DateTimeFormat` with canonical IANA identifiers; never hardcode offsets. Extract timezone name, numeric offset, and DST comparison dynamically. |
| **Client clock tampering / replay** | Server ignores client-supplied expiry; enforces `nowMs >= expiresAtMs` in UTC; supports `X-Request-Timestamp` (±300s window) and `nonce` echo; signs responses with Ed25519 and short `valid_until` TTL (300s). |
| **Cloudflare Worker `Date.now()` precision** | Worker `Date.now()` is millisecond-resolution server UTC synchronized by Cloudflare host infrastructure (advancing around I/O during a request). Suitable for subscription/licensing checks; never claim atomic/NTP sub-ms precision. |
| **D1 hot-path abuse** | Enforce Cloudflare Rate Limiting before D1 queries; index `key_hash`, `license_token_hash`, and `subscription_id`; return uniform `429` JSON errors. |

---

## 5. Phased Implementation Roadmap

1. **Phase 1 — Planning & Specifications**: `plan.md`, `design.md`, `api.md`, `deployment.md`, `checks.md` (internally consistent).
2. **Phase 2 — Scaffolding & Database**: `package.json`, TypeScript configs, `vite.config.ts`, `wrangler.toml`, `migrations/0001_initial_schema.sql`, `scripts/generate-keys.ts`, `scripts/admin-cli.ts`.
3. **Phase 3 — Backend API Gateway**: Hono app, security & CORS middleware, rate limiter adapter, IANA timezone service, WebCrypto SHA-256 + Ed25519 signer, D1 repository, all 5 `/api/v1/*` endpoints.
4. **Phase 4 — World Clock & Docs UI**: Cohere light-mode design system, Header, Hero + synchronized 6-clock grid (Digital + minimal SVG Analog), `#003c33` API Overview band with live fetch, and full Documentation view (JS + Java examples).
5. **Phase 5 — Verification & Deliverables**: Automated Vitest suite, type-checking, Vite + Wrangler build verification, local D1 + `wrangler dev` end-to-end checks, live browser inspection, and `README.md`.
