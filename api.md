# Time API Gateway Specification (`v1`)

Base URL: `https://chronos.cocsher127.workers.dev`  
Base path: `/api/v1`  
Protocol: **HTTPS** (`Strict-Transport-Security` enforced).  
Content-Type: `application/json; charset=utf-8`

---

## 1. Access & Caching

- All `/api/v1/*` endpoints are public, read-only `GET` endpoints.
- CORS: `Access-Control-Allow-Origin: *` for `GET, OPTIONS`.
- Rate Limiting: `60 requests / 60s` per IP via Cloudflare Rate Limiting (`429 RATE_LIMITED`).

### Standard Response Headers
- `Cache-Control: no-store, no-cache, must-revalidate`
- `X-Request-Id: <uuid>`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: no-referrer`

### Uniform Error Envelope
```json
{
  "success": false,
  "error": {
    "code": "INVALID_TIMEZONE",
    "message": "Query parameter 'tz' must be a valid canonical IANA timezone identifier (e.g. Asia/Kolkata).",
    "request_id": "8a4f2c1b-9c3d-4e5a-8b2f-1a2b3c4d5e6f"
  }
}
```

---

## 2. Endpoints

### 2.1 `GET https://chronos.cocsher127.workers.dev/api/v1/time`
Returns authoritative server UTC time in milliseconds, Unix seconds, and ISO-8601.

```json
{
  "success": true,
  "timestamp": 1796820000000,
  "unix": 1796820000,
  "iso": "2026-12-09T12:00:00.000Z",
  "timezone": "UTC"
}
```

### 2.2 `GET https://chronos.cocsher127.workers.dev/api/v1/timezone?tz=Asia/Kolkata`
Converts server UTC into any supported IANA timezone, including DST state and numeric UTC offset.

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

### 2.3 `GET https://chronos.cocsher127.workers.dev/api/v1/location`
Detects caller country, city, and IANA timezone from Cloudflare edge metadata (`request.cf`) and returns local time.

### 2.4 `GET https://chronos.cocsher127.workers.dev/api/v1/health`
Returns operational status (`ok`), UTC timestamp, and API version.

---

## 3. Machine-Readable Specs

- `GET https://chronos.cocsher127.workers.dev/docs` — Interactive HTML documentation
- `GET https://chronos.cocsher127.workers.dev/docs.md` — Markdown API reference
- `GET https://chronos.cocsher127.workers.dev/openapi.json` — OpenAPI 3.1.0 specification
- `GET https://chronos.cocsher127.workers.dev/llms.txt` — LLM-friendly index

---

## 4. Integration Examples

### JavaScript (`fetch`)
```js
const res = await fetch("https://chronos.cocsher127.workers.dev/api/v1/time", {
  cache: "no-store"
});
const { timestamp, iso } = await res.json();
```

### Java 17+ (`HttpClient`)
```java
HttpClient client = HttpClient.newHttpClient();
HttpRequest request = HttpRequest.newBuilder()
    .uri(URI.create("https://chronos.cocsher127.workers.dev/api/v1/time"))
    .GET()
    .build();

HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
```
