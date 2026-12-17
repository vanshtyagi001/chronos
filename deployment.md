# Cloudflare Deployment & Operations Guide

Live production URL: **https://chronos.cocsher127.workers.dev/**

## 1. Infrastructure Components

| Resource | Cloudflare Service | Purpose |
|---|---|---|
| API + Asset Router | **Cloudflare Workers** (`worker/index.ts`) | Serves `/api/v1/*`, `/llms.txt`, `/docs.md`, `/openapi.json`, and falls back to static assets |
| Frontend Bundle | **Workers Static Assets** (`dist/client`) | Global static delivery including pre-rendered `/`, `/docs`, and `/documentation` |
| Abuse Protection | **Cloudflare Rate Limiting** (`RATE_LIMITER`) | Edge-native request throttling (`60 requests / 60s`) |

---

## 2. Environment Variables (`wrangler.toml`)

- `API_VERSION`: `"1.0.0"`
- `workers_dev`: `true`
- `preview_urls`: `true`

---

## 3. Build & Deploy Steps

1. **Install dependencies**:
   ```powershell
   npm install
   ```
2. **Verify types, tests, and build** (runs `vite build` + `scripts/prerender-docs.mjs`):
   ```powershell
   npm run typecheck
   npm test
   npm run build
   ```
3. **Deploy to Cloudflare Workers**:
   ```powershell
   npm run deploy
   ```

---

## 4. Time Source & Accuracy Assumptions

- **Authoritative Source**: Server UTC time is read dynamically via `Date.now()` inside the Cloudflare Worker isolate.
- **Accuracy**: Synchronized by Cloudflare's edge host infrastructure to UTC at millisecond resolution. Within a single Worker request, `Date.now()` advances around I/O operations due to timing mitigations.
- **Scope**: Suitable for world clock display, timezone conversion, and general UTC reference; **not** an atomic-clock or sub-millisecond stratum-1 NTP server.
