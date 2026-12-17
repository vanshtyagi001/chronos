export const DEFAULT_CHRONOS_BASE_URL = "https://chronos.cocsher127.workers.dev";

export function buildDocsMarkdown(baseUrl: string = DEFAULT_CHRONOS_BASE_URL): string {
  const origin = baseUrl.replace(/\/+$/, "");

  return `# Chronos — Time API Gateway (v1)

> Authoritative server-side UTC time, IANA timezone conversion, and edge geolocation API hosted on Cloudflare Workers. Use this reference when integrating external applications or AI-generated clients with Chronos.

- **Base URL**: \`${origin}\`
- **Authentication**: None required (all v1 endpoints are public read-only \`GET\` endpoints).
- **CORS**: \`Access-Control-Allow-Origin: *\` for \`GET, OPTIONS\`.
- **Caching**: \`Cache-Control: no-store, no-cache, must-revalidate\` on all \`/api/v1/*\` responses.
- **Rate Limiting**: \`60 requests / 60s\` per IP at the Cloudflare edge. Exceeding returns HTTP \`429 RATE_LIMITED\`.

---

## Endpoints

### 1. \`GET /api/v1/time\`

Returns authoritative server UTC time in milliseconds, Unix seconds, and ISO-8601.

**Request**
\`\`\`http
GET ${origin}/api/v1/time
Accept: application/json
\`\`\`

**Response (\`200 OK\`)**
\`\`\`json
{
  "success": true,
  "timestamp": 1796820000000,
  "unix": 1796820000,
  "iso": "2026-12-09T12:00:00.000Z",
  "timezone": "UTC"
}
\`\`\`

---

### 2. \`GET /api/v1/timezone?tz=Asia/Kolkata\`

Converts current server UTC into any supported IANA timezone, including DST state and numeric UTC offset.

**Query Parameters**
- \`tz\` (required): Canonical IANA timezone identifier (e.g. \`Asia/Kolkata\`, \`Europe/London\`, \`America/New_York\`, \`America/Los_Angeles\`, \`Asia/Dubai\`, \`Asia/Tokyo\`).

**Response (\`200 OK\`)**
\`\`\`json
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
\`\`\`

**Error Response (\`400 Bad Request\`)**
\`\`\`json
{
  "success": false,
  "error": {
    "code": "INVALID_TIMEZONE",
    "message": "Query parameter 'tz' must be a valid canonical IANA timezone identifier (e.g. Asia/Kolkata).",
    "request_id": "..."
  }
}
\`\`\`

---

### 3. \`GET /api/v1/location\`

Detects the caller's country, city, and IANA timezone from Cloudflare edge metadata (\`request.cf\`) and returns current local time in that country.

**Response (\`200 OK\`)**
\`\`\`json
{
  "success": true,
  "detected": true,
  "source": "cloudflare-edge",
  "city": "New Delhi",
  "country": "India",
  "country_code": "IN",
  "timezone": "Asia/Kolkata",
  "time": {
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
}
\`\`\`

---

### 4. \`GET /api/v1/health\`

Returns service operational status, current UTC timestamp, and API version.

**Response (\`200 OK\`)**
\`\`\`json
{
  "success": true,
  "status": "ok",
  "timestamp": 1796820000000,
  "iso": "2026-12-09T12:00:00.000Z",
  "version": "1.0.0"
}
\`\`\`

---

## Security & Accuracy Notes

- Server UTC is generated dynamically via \`Date.now()\` inside the Cloudflare Worker runtime, synchronized by Cloudflare host infrastructure at millisecond resolution (not an atomic stratum-1 NTP service).
- Client applications checking time-based expiry should call \`GET /api/v1/time\` over HTTPS and compare timestamps in UTC rather than trusting local OS clocks.

---

## Client Integration Examples

### JavaScript
\`\`\`js
const res = await fetch("${origin}/api/v1/time", { cache: "no-store" });
if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
const { timestamp: serverUtcMs } = await res.json();
\`\`\`

### Python
\`\`\`python
import json, urllib.request
from datetime import datetime

with urllib.request.urlopen("${origin}/api/v1/time", timeout=5) as res:
    data = json.loads(res.read().decode("utf-8"))
server_utc = datetime.fromisoformat(data["iso"].replace("Z", "+00:00"))
\`\`\`

### Java 17+
\`\`\`java
HttpRequest req = HttpRequest.newBuilder()
    .uri(URI.create("${origin}/api/v1/time"))
    .GET()
    .build();
HttpResponse<String> res = HttpClient.newHttpClient()
    .send(req, HttpResponse.BodyHandlers.ofString());
\`\`\`

### Go
\`\`\`go
resp, err := http.Get("${origin}/api/v1/time")
\`\`\`

### cURL
\`\`\`bash
curl -sS -H "Accept: application/json" "${origin}/api/v1/time"
\`\`\`
`;
}
