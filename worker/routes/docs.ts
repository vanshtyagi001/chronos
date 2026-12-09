import { Hono } from "hono";
import type { AppEnv } from "../env";

export const docsRoutes = new Hono<AppEnv>();

const LLMS_TXT = `# Chronos — World Clock & Time API Gateway

> Authoritative server-side UTC time, IANA timezone conversion, and edge geolocation API running on Cloudflare Workers.

## Documentation
- [HTML Documentation](/docs)
- [Markdown API Reference](/docs.md)
- [OpenAPI 3.1 Specification](/openapi.json)

## Public API Endpoints (v1)
- GET /api/v1/time — Returns authoritative server UTC (timestamp in ms, unix seconds, ISO-8601 UTC, timezone).
- GET /api/v1/timezone?tz=<IANA> — Converts server UTC into any valid IANA timezone with DST flag and UTC offset.
- GET /api/v1/location — Detects caller country, city, and IANA timezone from Cloudflare edge metadata and returns local time.
- GET /api/v1/health — Returns operational status, UTC timestamp, and API version.

## Behavior & Guarantees
- Authentication: None required (all v1 endpoints are public, read-only GET endpoints).
- Caching: All /api/v1/* responses include Cache-Control: no-store, no-cache, must-revalidate.
- Rate Limiting: Enforced at the Cloudflare edge (HTTP 429 RATE_LIMITED when exceeded).
- Time Source: Cloudflare Workers runtime Date.now() synchronized by Cloudflare host infrastructure at millisecond resolution (not atomic stratum-1 NTP).
`;

const DOCS_MD = `# Chronos — Time API Gateway (v1)

Authoritative server-side UTC time, IANA timezone conversion, and edge geolocation API hosted on Cloudflare Workers.

- **Authentication**: None required (public read-only \`GET\` endpoints).
- **CORS**: \`Access-Control-Allow-Origin: *\` for \`GET, OPTIONS\`.
- **Caching**: \`Cache-Control: no-store, no-cache, must-revalidate\`.
- **Rate Limiting**: Edge rate limit enforced (\`60 requests / 60s\` per IP). Exceeding returns \`429 RATE_LIMITED\`.

---

## Endpoints

### \`GET /api/v1/time\`

Returns authoritative server UTC time in milliseconds, Unix seconds, and ISO-8601.

**Example Response (\`200 OK\`)**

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

### \`GET /api/v1/timezone?tz=Asia/Kolkata\`

Converts current server UTC into any supported IANA timezone, including DST state and numeric UTC offset.

**Query Parameters**
- \`tz\` (required): Canonical IANA timezone identifier (e.g. \`Asia/Kolkata\`, \`Europe/London\`, \`America/New_York\`).

**Example Response (\`200 OK\`)**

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

### \`GET /api/v1/location\`

Detects the caller's country, city, and IANA timezone from Cloudflare edge metadata (\`request.cf\`) and returns current local time in that country.

**Example Response (\`200 OK\`)**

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

### \`GET /api/v1/health\`

Returns service operational status, current UTC timestamp, and API version.

**Example Response (\`200 OK\`)**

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
- Client applications should always call \`/api/v1/time\` over HTTPS and compare expiry timestamps in UTC rather than trusting local OS clocks.
`;

function buildOpenApiSpec(version: string) {
  return {
    openapi: "3.1.0",
    info: {
      title: "Chronos Time API Gateway",
      version,
      description:
        "Authoritative server-side UTC time, IANA timezone conversion, and edge geolocation API on Cloudflare Workers.",
    },
    paths: {
      "/api/v1/time": {
        get: {
          summary: "Get current server UTC time",
          responses: {
            "200": {
              description: "Current UTC timestamp",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      success: { type: "boolean" },
                      timestamp: { type: "integer" },
                      unix: { type: "integer" },
                      iso: { type: "string", format: "date-time" },
                      timezone: { type: "string", enum: ["UTC"] },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/v1/timezone": {
        get: {
          summary: "Get current local time for an IANA timezone",
          parameters: [
            {
              name: "tz",
              in: "query",
              required: true,
              schema: { type: "string", example: "Asia/Kolkata" },
            },
          ],
          responses: {
            "200": { description: "Converted timezone snapshot" },
            "400": { description: "Invalid IANA timezone identifier" },
          },
        },
      },
      "/api/v1/location": {
        get: {
          summary: "Detect caller location and local time via Cloudflare edge metadata",
          responses: {
            "200": { description: "Detected location and local time (or detected: false)" },
          },
        },
      },
      "/api/v1/health": {
        get: {
          summary: "Service health check",
          responses: {
            "200": { description: "Service operational status and API version" },
          },
        },
      },
    },
  };
}

docsRoutes.get("/llms.txt", (c) => {
  return c.text(LLMS_TXT, 200, {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "public, max-age=300",
  });
});

docsRoutes.get("/docs.md", (c) => {
  return c.text(DOCS_MD, 200, {
    "Content-Type": "text/markdown; charset=utf-8",
    "Cache-Control": "public, max-age=300",
  });
});

docsRoutes.get("/openapi.json", (c) => {
  return c.json(buildOpenApiSpec(c.env.API_VERSION || "1.0.0"), 200, {
    "Cache-Control": "public, max-age=300",
  });
});
