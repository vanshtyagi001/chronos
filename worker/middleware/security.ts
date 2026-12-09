import type { Context, MiddlewareHandler } from "hono";
import type { ApiErrorResponse } from "@shared/types";
import type { AppEnv } from "../env";

export function jsonError(
  c: Context<AppEnv>,
  status: 400 | 404 | 429 | 500,
  code: string,
  message: string
) {
  const requestId = c.get("requestId") || crypto.randomUUID();
  const body: ApiErrorResponse = {
    success: false,
    error: {
      code,
      message,
      request_id: requestId,
    },
  };
  return c.json(body, status);
}

export const securityHeadersMiddleware: MiddlewareHandler<AppEnv> = async (c, next) => {
  const requestId = c.req.header("X-Request-Id") || crypto.randomUUID();
  c.set("requestId", requestId);

  const start = Date.now();
  await next();
  const durationMs = Date.now() - start;

  c.header("X-Request-Id", requestId);
  c.header("X-Content-Type-Options", "nosniff");
  c.header("X-Frame-Options", "DENY");
  c.header("Referrer-Policy", "no-referrer");
  c.header("Cache-Control", "no-store, no-cache, must-revalidate");
  c.header("Strict-Transport-Security", "max-age=31536000; includeSubDomains");

  console.log(
    JSON.stringify({
      request_id: requestId,
      method: c.req.method,
      path: c.req.path,
      status: c.res.status,
      duration_ms: durationMs,
    })
  );
};

export const apiCorsMiddleware: MiddlewareHandler<AppEnv> = async (c, next) => {
  const origin = c.req.header("Origin");
  if (origin) {
    c.header("Access-Control-Allow-Origin", "*");
    c.header("Access-Control-Allow-Methods", "GET, OPTIONS");
    c.header("Access-Control-Allow-Headers", "Content-Type, X-Request-Id");
  }
  if (c.req.method === "OPTIONS") {
    return c.body(null, 204);
  }
  return next();
};
