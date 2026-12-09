# Time & Subscription API Gateway Specification (`v1`)

Base path: `/api/v1`  
Protocol: **HTTPS only** in production (`Strict-Transport-Security` enforced).  
Content-Type: `application/json; charset=utf-8`

---

## 1. Access Tiers

| Tier | Endpoints | Auth Required | CORS Policy |
|---|---|---|---|
| **Public Time** | `GET /api/v1/time`, `GET /api/v1/timezone`, `GET /api/v1/health` | None | `GET` allowed (`*`) |
| **Authenticated License** | `POST /api/v1/subscription/validate`, `GET /api/v1/subscription/status` | Bearer API Key or License Token | Restricted to `ALLOWED_ORIGINS` (server-to-server / desktop apps without `Origin` allowed) |
| **Administrative** | None over HTTP | Wrangler D1 CLI (`scripts/admin-cli.ts`) | N/A (not exposed publicly) |

---

## 2. Standard Headers & Error Envelope

### Response Headers (All `/api/v1/*` Responses)
- `Cache-Control: no-store, no-cache, must-revalidate` (time and validation responses are never cached)
- `X-Request-Id: <uuid>`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: no-referrer`
- `X-RateLimit-Limit`, `X-RateLimit-Remaining` (when available)

### Uniform Error Envelope
```json
{
  "success": false,
  "error": {
    "code": "INVALID_TIMEZONE",
    "message": "The requested timezone identifier is not a valid IANA timezone.",
    "request_id": "8a4f2c1b-9c3d-4e5a-8b2f-1a2b3c4d5e6f"
  }
}
```

| HTTP Status | Error Code | Meaning |
|---|---|---|
| `400` | `INVALID_REQUEST` | Malformed JSON body or missing required fields |
| `400` | `INVALID_TIMEZONE` | `tz` query parameter is missing or not a supported IANA timezone |
| `401` | `UNAUTHORIZED` | Missing, malformed, or invalid Bearer token / API key |
| `401` | `REQUEST_EXPIRED` | `X-Request-Timestamp` outside `±300s` replay window |
| `403` | `CLIENT_REVOKED` | API client key has been revoked |
| `404` | `NOT_FOUND` | Unknown API route |
| `429` | `RATE_LIMITED` | Too many requests; retry after backoff |
| `500` | `INTERNAL_ERROR` | Unexpected server error (no stack traces or secrets leaked) |

---

## 3. Endpoints

### 3.1 `GET /api/v1/time` — Current Authoritative UTC Time
- **Auth**: Public
- **Response (`200 OK`)**:
```json
{
  "success": true,
  "timestamp": 1796820000000,
  "unix": 1796820000,
  "iso": "2026-12-09T12:00:00.000Z",
  "timezone": "UTC"
}
```

### 3.2 `GET /api/v1/timezone?tz=Asia/Kolkata` — Timezone Conversion
- **Auth**: Public
- **Query Params**: `tz` (required, canonical IANA timezone, e.g. `Asia/Kolkata`, `Europe/London`, `America/New_York`).
- **Response (`200 OK`)**:
```json
{
  "success": true,
  "utc_timestamp": 1796820000000,
  "timezone": "Asia/Kolkata",
  "local_date": "2026-12-09",
  "local_time": "17:30:00",
  "utc_offset": "+05:30",
  "utc_offset_minutes": 330,
  "abbreviation": "IST",
  "is_dst": false,
  "iso": "2026-12-09T17:30:00+05:30"
}
```

### 3.3 `POST /api/v1/subscription/validate` — Validate Subscription
- **Auth**: `Authorization: Bearer <license_token_or_api_key>`
- **Optional Replay-Protection Headers**:
  - `X-Request-Timestamp`: Unix epoch seconds or milliseconds (rejected if drift > 300 seconds from server UTC)
  - `X-Request-Nonce`: 8–128 char alphanumeric/UUID nonce (echoed inside the signed payload)
- **Request Body**:
```json
{
  "subscription_id": "sub_01J9XYZ...",
  "license_token": "lic_live_...",
  "nonce": "f47ac10b-58cc-4372-a567-0e02b2c3d479"
}
```
  - Note: If authenticating with a **license token** in `Authorization: Bearer lic_live_...`, `subscription_id` and `license_token` in body are optional. If authenticating with an **API key** (`Authorization: Bearer ak_live_...`), `subscription_id` (or `license_token`) must be supplied in the body.
- **Comparison Semantics (UTC)**:
  - Server reads `nowMs = Date.now()`.
  - Precedence: `not_found` → `revoked` → `suspended` → `nowMs >= expires_at_ms ? "expired" : "active"`.
  - `valid = (status === "active")`.
  - `remaining_seconds = valid ? Math.floor((expires_at_ms - nowMs) / 1000) : 0`.
- **Response (`200 OK`)**:
```json
{
  "success": true,
  "valid": false,
  "status": "expired",
  "subscription_id": "sub_01J9XYZ...",
  "plan": "pro-desktop",
  "server_time": "2026-12-09T12:00:00.000Z",
  "server_timestamp": 1796820000000,
  "expires_at": "2026-12-01T00:00:00.000Z",
  "remaining_seconds": 0,
  "offline_grace_seconds": 86400,
  "issued_at": "2026-12-09T12:00:00.000Z",
  "valid_until": "2026-12-09T12:05:00.000Z",
  "nonce": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "signature_algorithm": "Ed25519",
  "signature": "<base64-ed25519-signature>"
}
```
- **Signed Canonical String**:
  `v1|${subscription_id}|${status}|${valid}|${server_timestamp}|${expires_at}|${valid_until}|${nonce ?? ""}`
  Signed with Ed25519 private key (`SIGNING_PRIVATE_KEY`); clients verify using the pinned Ed25519 public key.

### 3.4 `GET /api/v1/subscription/status` — Retrieve Subscription Status
- **Auth**: `Authorization: Bearer <license_token_or_api_key>` (with `?subscription_id=...` if using an API key).
- **Response (`200 OK`)**:
```json
{
  "success": true,
  "subscription_id": "sub_01J9XYZ...",
  "status": "active",
  "plan": "pro-desktop",
  "server_time": "2026-12-09T12:00:00.000Z",
  "expires_at": "2027-01-01T00:00:00.000Z",
  "remaining_seconds": 1944000,
  "offline_grace_seconds": 86400
}
```

### 3.5 `GET /api/v1/health` — Service Health
- **Auth**: Public
- **Response (`200 OK`)**:
```json
{
  "success": true,
  "status": "ok",
  "timestamp": 1796820000000,
  "iso": "2026-12-09T12:00:00.000Z",
  "version": "1.0.0"
}
```

---

## 4. Security & Licensing Limitations (Honest Threat Model)

1. **Token Storage**: API keys and license tokens are hashed via `SHA-256(TOKEN_PEPPER + ":" + rawToken)` before storage or lookup. Plaintext tokens are never persisted or logged.
2. **Authoritative Time**: Expiry is evaluated strictly on the Cloudflare Worker using server UTC (`Date.now()`). Client timestamps are never trusted for expiry math.
3. **Why a Public Time Endpoint Alone Cannot Prevent Bypass**:
   - A local desktop client can disable network access, alter the OS clock, patch its own binary validation branch, or replay cached HTTP responses.
   - **Mitigations implemented**:
     - Signed, short-lived validation responses (`valid_until = now + 300s`) using asymmetric **Ed25519** so no signing secret lives in the client binary.
     - Request `nonce` echoed inside the signed string + `X-Request-Timestamp` skew check (`±300s`).
     - Configurable `offline_grace_seconds` policy: if offline, the client may honor a previously verified signed receipt only within `offline_grace_seconds`, and fail closed (`deny`) once grace expires or if clock rollback is detected.
     - Critical paid features should still be executed server-side whenever possible.

---

## 5. Integration Examples

### JavaScript (`fetch`)
```js
const nonce = crypto.randomUUID();
const res = await fetch("https://your-gateway.workers.dev/api/v1/subscription/validate", {
  method: "POST",
  headers: {
    "Authorization": `Bearer ${LICENSE_TOKEN}`,
    "Content-Type": "application/json",
    "X-Request-Timestamp": String(Date.now()),
    "X-Request-Nonce": nonce
  },
  body: JSON.stringify({ nonce })
});
const data = await res.json();
if (!data.success || !data.valid) {
  throw new Error(`License invalid: ${data.status ?? data.error?.code}`);
}
```

### Java 17+ (`HttpClient` + `Ed25519`)
```java
HttpClient client = HttpClient.newHttpClient();
String nonce = UUID.randomUUID().toString();
String body = "{\"nonce\":\"" + nonce + "\"}";

HttpRequest request = HttpRequest.newBuilder()
    .uri(URI.create("https://your-gateway.workers.dev/api/v1/subscription/validate"))
    .header("Authorization", "Bearer " + licenseToken)
    .header("Content-Type", "application/json")
    .header("X-Request-Timestamp", String.valueOf(System.currentTimeMillis()))
    .header("X-Request-Nonce", nonce)
    .POST(HttpRequest.BodyPublishers.ofString(body))
    .build();

HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
// Verify response.body() signature with KeyFactory.getInstance("Ed25519")
// and Signature.getInstance("Ed25519") against the pinned public key.
```
