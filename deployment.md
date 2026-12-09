# Cloudflare Deployment & Operations Guide

## 1. Infrastructure Components

| Resource | Cloudflare Service | Purpose |
|---|---|---|
| API + Asset Router | **Cloudflare Workers** (`worker/index.ts`) | Serves `/api/v1/*` and falls back to static SPA assets |
| Frontend Bundle | **Workers Static Assets** (`dist/client`) | Zero-cold-start global static delivery |
| Persistent Store | **Cloudflare D1** (`amazing-clocks-db`) | Stores hashed API keys, subscriptions, UTC expiry, audit metadata |
| Non-critical Cache | **Cloudflare KV** (`CONFIG_KV`) | Optional non-authoritative metadata / config (never used for UTC time) |
| Abuse Protection | **Cloudflare Rate Limiting** (`RATE_LIMITER`) | Edge-native request throttling before D1 queries |
| Secrets | **Cloudflare Secrets** | `SIGNING_PRIVATE_KEY` (PKCS#8 Ed25519), `TOKEN_PEPPER` |

---

## 2. Environment Variables & Secrets

### Secrets (via `wrangler secret put` or `.dev.vars` locally)
- `SIGNING_PRIVATE_KEY`: Base64-encoded PKCS#8 Ed25519 private key used to sign validation responses.
- `TOKEN_PEPPER`: High-entropy random string (32+ bytes hex) used as pepper when hashing API keys and license tokens with SHA-256.

### Public/Non-Secret Vars (`wrangler.toml` `[vars]`)
- `API_VERSION`: `"1.0.0"`
- `SIGNING_PUBLIC_KEY`: Base64-encoded SPKI Ed25519 public key (safe to share with clients for signature verification).
- `SIGNING_KEY_ID`: `"key-2026-01"`
- `ALLOWED_ORIGINS`: Comma-separated allowed origins for authenticated browser calls (e.g., `"https://clock.example.com"`).
- `VALIDATION_TTL_SECONDS`: `"300"` (5-minute signed response validity window).

---

## 3. Initial Provisioning Steps

1. **Install dependencies**:
   ```powershell
   npm install
   ```
2. **Generate Ed25519 signing keys & pepper**:
   ```powershell
   npm run generate-keys
   ```
   Copy the generated values into `.dev.vars` for local dev and `wrangler secret put` for production.
3. **Create D1 database & KV namespace**:
   ```powershell
   npx wrangler d1 create amazing-clocks-db
   npx wrangler kv namespace create CONFIG_KV
   ```
   Update `database_id` and `id` in `wrangler.toml`.
4. **Apply D1 Migrations**:
   ```powershell
   # Local
   npx wrangler d1 migrations apply amazing-clocks-db --local
   # Production
   npx wrangler d1 migrations apply amazing-clocks-db --remote
   ```
5. **Provision API Client / Subscription (Local or Remote D1)**:
   ```powershell
   npm run admin -- create-client --name "desktop-app"
   npm run admin -- create-subscription --client-id <id> --plan "pro" --days 30
   ```
6. **Build & Deploy**:
   ```powershell
   npm run build
   npx wrangler deploy
   ```

---

## 4. Time Source & Accuracy Assumptions

- **Authoritative Source**: Server UTC time is read dynamically via `Date.now()` inside the Cloudflare Worker isolate.
- **Accuracy**: Synchronized by Cloudflare's edge host infrastructure to UTC at millisecond resolution. Note that within a single Worker request, `Date.now()` advances around I/O operations due to Spectre/timing mitigations.
- **Scope**: Appropriate for world clock display and second/minute-granularity subscription validation; **not** an atomic-clock or sub-millisecond NTP stratum-1 server.
