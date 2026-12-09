import { Hono } from "hono";
import type { LocationResponse, TimeResponse } from "@shared/types";
import type { AppEnv } from "../env";
import { getTimezoneSnapshot, isValidIanaTimezone } from "../services/timezone";
import { jsonError } from "../middleware/security";

export const timeRoutes = new Hono<AppEnv>();

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

function resolveCountryName(code: string | undefined): string | null {
  if (!code || code.length !== 2) {
    return null;
  }
  try {
    return regionNames.of(code.toUpperCase()) ?? code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
}

timeRoutes.get("/time", (c) => {
  const nowMs = Date.now();
  const payload: TimeResponse = {
    success: true,
    timestamp: nowMs,
    unix: Math.floor(nowMs / 1000),
    iso: new Date(nowMs).toISOString(),
    timezone: "UTC",
  };
  return c.json(payload, 200);
});

timeRoutes.get("/timezone", (c) => {
  const tz = c.req.query("tz")?.trim() ?? "";
  if (!isValidIanaTimezone(tz)) {
    return jsonError(
      c,
      400,
      "INVALID_TIMEZONE",
      "Query parameter 'tz' must be a valid canonical IANA timezone identifier (e.g. Asia/Kolkata)."
    );
  }
  const nowMs = Date.now();
  const snapshot = getTimezoneSnapshot(tz, nowMs);
  return c.json(snapshot, 200);
});

timeRoutes.get("/location", (c) => {
  const cf = (c.req.raw as Request & { cf?: IncomingRequestCfProperties }).cf;
  const tz = typeof cf?.timezone === "string" ? cf.timezone : "";
  const countryCode = typeof cf?.country === "string" ? cf.country : null;
  const city = typeof cf?.city === "string" ? cf.city : null;

  if (tz && isValidIanaTimezone(tz)) {
    const nowMs = Date.now();
    const payload: LocationResponse = {
      success: true,
      detected: true,
      source: "cloudflare-edge",
      city,
      country: resolveCountryName(countryCode ?? undefined),
      country_code: countryCode,
      timezone: tz,
      time: getTimezoneSnapshot(tz, nowMs),
    };
    return c.json(payload, 200);
  }

  const unavailable: LocationResponse = {
    success: true,
    detected: false,
    source: "unavailable",
    city: null,
    country: null,
    country_code: null,
    timezone: null,
    time: null,
  };
  return c.json(unavailable, 200);
});
