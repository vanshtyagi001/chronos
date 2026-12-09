import { describe, expect, it } from "vitest";
import { createApp } from "../worker/index";
import type { Bindings } from "../worker/env";
import { InMemoryRateLimiter } from "../worker/middleware/rateLimit";

describe("Time API Gateway Integration", () => {
  const app = createApp();
  const baseEnv: Bindings = {
    RATE_LIMITER: new InMemoryRateLimiter(100, 60_000),
    API_VERSION: "1.0.0",
  };

  it("GET /api/v1/time returns dynamic UTC time and no-store cache headers", async () => {
    const res = await app.request("/api/v1/time", { method: "GET" }, baseEnv);
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toContain("no-store");
    expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");

    const body = (await res.json()) as {
      success: boolean;
      timestamp: number;
      unix: number;
      iso: string;
      timezone: string;
    };
    expect(body.success).toBe(true);
    expect(body.timezone).toBe("UTC");
    expect(body.unix).toBe(Math.floor(body.timestamp / 1000));
    expect(body.iso.endsWith("Z")).toBe(true);
  });

  it("GET /api/v1/timezone validates IANA zones and rejects invalid ones", async () => {
    const okRes = await app.request("/api/v1/timezone?tz=Asia/Kolkata", { method: "GET" }, baseEnv);
    expect(okRes.status).toBe(200);
    const okJson = (await okRes.json()) as { timezone: string; utc_offset: string };
    expect(okJson.timezone).toBe("Asia/Kolkata");
    expect(okJson.utc_offset).toBe("+05:30");

    const badRes = await app.request("/api/v1/timezone?tz=Invalid/Zone", { method: "GET" }, baseEnv);
    expect(badRes.status).toBe(400);
    const badJson = (await badRes.json()) as { success: boolean; error: { code: string } };
    expect(badJson.success).toBe(false);
    expect(badJson.error.code).toBe("INVALID_TIMEZONE");
  });

  it("GET /api/v1/location returns edge geo time when cf metadata is present and graceful fallback when absent", async () => {
    const noCfRes = await app.request("/api/v1/location", { method: "GET" }, baseEnv);
    expect(noCfRes.status).toBe(200);
    const noCfJson = (await noCfRes.json()) as { detected: boolean; source: string };
    expect(noCfJson.detected).toBe(false);
    expect(noCfJson.source).toBe("unavailable");

    const req = new Request("http://localhost/api/v1/location", { method: "GET" });
    Object.defineProperty(req, "cf", {
      value: {
        country: "JP",
        city: "Tokyo",
        timezone: "Asia/Tokyo",
      },
    });
    const cfRes = await app.fetch(req, baseEnv);
    expect(cfRes.status).toBe(200);
    const cfJson = (await cfRes.json()) as {
      detected: boolean;
      country: string;
      city: string;
      timezone: string;
      time: { utc_offset: string };
    };
    expect(cfJson.detected).toBe(true);
    expect(cfJson.country).toBe("Japan");
    expect(cfJson.city).toBe("Tokyo");
    expect(cfJson.timezone).toBe("Asia/Tokyo");
    expect(cfJson.time.utc_offset).toBe("+09:00");
  });

  it("GET /api/v1/health returns ok and version", async () => {
    const res = await app.request("/api/v1/health", { method: "GET" }, baseEnv);
    expect(res.status).toBe(200);
    const json = (await res.json()) as { success: boolean; status: string; version: string };
    expect(json.success).toBe(true);
    expect(json.status).toBe("ok");
    expect(json.version).toBe("1.0.0");
  });

  it("returns 404 JSON envelope for unknown /api routes", async () => {
    const res = await app.request("/api/v1/unknown", { method: "GET" }, baseEnv);
    expect(res.status).toBe(404);
    const json = (await res.json()) as { success: boolean; error: { code: string } };
    expect(json.success).toBe(false);
    expect(json.error.code).toBe("NOT_FOUND");
  });

  it("enforces rate limiting with 429 RATE_LIMITED", async () => {
    const tightEnv: Bindings = {
      ...baseEnv,
      RATE_LIMITER: new InMemoryRateLimiter(2, 60_000),
    };
    await app.request("/api/v1/time", { method: "GET" }, tightEnv);
    await app.request("/api/v1/time", { method: "GET" }, tightEnv);
    const limited = await app.request("/api/v1/time", { method: "GET" }, tightEnv);
    expect(limited.status).toBe(429);
    const err = (await limited.json()) as { error: { code: string } };
    expect(err.error.code).toBe("RATE_LIMITED");
  });

  it("serves machine-readable /llms.txt, /docs.md, and /openapi.json", async () => {
    const llmsRes = await app.request("/llms.txt", { method: "GET" }, baseEnv);
    expect(llmsRes.status).toBe(200);
    expect(await llmsRes.text()).toContain("/api/v1/time");

    const mdRes = await app.request("/docs.md", { method: "GET" }, baseEnv);
    expect(mdRes.status).toBe(200);
    expect(mdRes.headers.get("Content-Type")).toContain("text/markdown");
    expect(await mdRes.text()).toContain("GET /api/v1/timezone");

    const oaRes = await app.request("/openapi.json", { method: "GET" }, baseEnv);
    expect(oaRes.status).toBe(200);
    const oaJson = (await oaRes.json()) as { openapi: string; paths: Record<string, unknown> };
    expect(oaJson.openapi).toBe("3.1.0");
    expect(oaJson.paths).toHaveProperty("/api/v1/time");
  });
});
