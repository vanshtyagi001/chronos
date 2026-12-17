# Chronos

A minimal **World Clock** and **Authoritative Date & Time API Gateway** built for Cloudflare Workers and Workers Static Assets.

## Live Deployment

- **App**: https://chronos.cocsher127.workers.dev/
- **API Docs**: https://chronos.cocsher127.workers.dev/docs
- **Markdown Spec**: https://chronos.cocsher127.workers.dev/docs.md
- **OpenAPI 3.1**: https://chronos.cocsher127.workers.dev/openapi.json
- **LLM Index**: https://chronos.cocsher127.workers.dev/llms.txt

## Overview

Chronos provides two independent capabilities from a single Cloudflare Worker deployment:

1. **World Clock Interface**: A clean, responsive React interface displaying the user's detected local location alongside six synchronized IANA time zones (`Asia/Kolkata`, `Europe/London`, `America/New_York`, `America/Los_Angeles`, `Asia/Dubai`, and `Asia/Tokyo`) in both digital and analog modes, with light and dark themes.
2. **Time API Gateway**: Versioned REST endpoints (`GET /api/v1/time`, `GET /api/v1/timezone`, `GET /api/v1/location`, `GET /api/v1/health`) delivering dynamic server-side UTC time, IANA timezone conversions, and edge geolocation metadata without relying on client system clocks.

## Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS
- **Backend**: Hono on Cloudflare Workers
- **Infrastructure**: Cloudflare Workers, Workers Static Assets, Cloudflare Rate Limiting
- **Testing**: Vitest

## API Endpoints

Base URL: `https://chronos.cocsher127.workers.dev`

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/time` | Returns current server UTC (`timestamp`, `unix`, `iso`, `timezone`). |
| `GET` | `/api/v1/timezone?tz=<IANA>` | Converts server UTC into any valid IANA timezone with DST and UTC offset. |
| `GET` | `/api/v1/location` | Detects caller country, city, and IANA timezone from Cloudflare edge metadata. |
| `GET` | `/api/v1/health` | Returns operational status, UTC timestamp, and API version. |

All `/api/v1/*` responses include `Cache-Control: no-store, no-cache, must-revalidate` and standard security headers.

## Project Structure

```text
├── public/          # Static logo, vector favicon, robots.txt, sitemap.xml
├── scripts/         # Build-time pre-rendering for /, /docs, /documentation
├── shared/          # Shared TypeScript API contracts & Markdown docs builder
├── src/             # React + Vite + Tailwind frontend
├── worker/          # Hono API gateway, timezone services, and doc routes
├── tests/           # Unit and API integration tests
├── wrangler.toml    # Cloudflare Workers & Static Assets config
└── package.json
```

## Local Development

Install dependencies:

```powershell
npm install
```

Build the frontend and run the full Worker + Static Assets environment locally:

```powershell
npm run preview
```

Or run the frontend dev server and Worker separately:

```powershell
npm run dev:worker
npm run dev
```

## Verification

Run type-checking, automated tests, and the production build:

```powershell
npm run typecheck
npm test
npm run build
```

## Deployment

Deploy to Cloudflare Workers:

```powershell
npm run deploy
```

## Time Source Note

Server UTC time is read dynamically from the Cloudflare Workers runtime (`Date.now()`), synchronized by Cloudflare host infrastructure at millisecond resolution. It is intended for general time synchronization and timezone conversion, not sub-millisecond stratum-1 NTP or atomic-clock use cases.
