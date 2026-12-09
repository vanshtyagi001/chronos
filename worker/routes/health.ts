import { Hono } from "hono";
import type { HealthResponse } from "@shared/types";
import type { AppEnv } from "../env";

export const healthRoutes = new Hono<AppEnv>();

healthRoutes.get("/health", (c) => {
  const nowMs = Date.now();
  const payload: HealthResponse = {
    success: true,
    status: "ok",
    timestamp: nowMs,
    iso: new Date(nowMs).toISOString(),
    version: c.env.API_VERSION || "1.0.0",
  };

  return c.json(payload, 200);
});
