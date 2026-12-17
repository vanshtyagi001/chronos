import { Hono } from "hono";
import { buildDocsMarkdown, DEFAULT_CHRONOS_BASE_URL } from "@shared/docsMarkdown";
import type { AppEnv } from "../env";

export const docsRoutes = new Hono<AppEnv>();

const LLMS_TXT = `# Chronos — World Clock & Time API Gateway

> Authoritative server-side UTC time, IANA timezone conversion, and edge geolocation API running on Cloudflare Workers.

## Live Base URL
- ${DEFAULT_CHRONOS_BASE_URL}

## Documentation
- [HTML Documentation](${DEFAULT_CHRONOS_BASE_URL}/docs)
- [Markdown API Reference](${DEFAULT_CHRONOS_BASE_URL}/docs.md)
- [OpenAPI 3.1 Specification](${DEFAULT_CHRONOS_BASE_URL}/openapi.json)

## Public API Endpoints (v1)
- GET ${DEFAULT_CHRONOS_BASE_URL}/api/v1/time — Returns authoritative server UTC (timestamp in ms, unix seconds, ISO-8601 UTC, timezone).
- GET ${DEFAULT_CHRONOS_BASE_URL}/api/v1/timezone?tz=<IANA> — Converts server UTC into any valid IANA timezone with DST flag and UTC offset.
- GET ${DEFAULT_CHRONOS_BASE_URL}/api/v1/location — Detects caller country, city, and IANA timezone from Cloudflare edge metadata and returns local time.
- GET ${DEFAULT_CHRONOS_BASE_URL}/api/v1/health — Returns operational status, UTC timestamp, and API version.

## Behavior & Guarantees
- Authentication: None required (all v1 endpoints are public, read-only GET endpoints).
- Caching: All /api/v1/* responses include Cache-Control: no-store, no-cache, must-revalidate.
- Rate Limiting: Enforced at the Cloudflare edge (HTTP 429 RATE_LIMITED when exceeded).
- Time Source: Cloudflare Workers runtime Date.now() synchronized by Cloudflare host infrastructure at millisecond resolution (not atomic stratum-1 NTP).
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
    servers: [
      {
        url: DEFAULT_CHRONOS_BASE_URL,
        description: "Cloudflare Workers Production",
      },
    ],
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
  const origin = new URL(c.req.url).origin;
  return c.text(buildDocsMarkdown(origin), 200, {
    "Content-Type": "text/markdown; charset=utf-8",
    "Content-Disposition": 'inline; filename="chronos-api-docs.md"',
    "Cache-Control": "public, max-age=300",
  });
});

docsRoutes.get("/openapi.json", (c) => {
  return c.json(buildOpenApiSpec(c.env.API_VERSION || "1.0.0"), 200, {
    "Cache-Control": "public, max-age=300",
  });
});
