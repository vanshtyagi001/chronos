import type { MiddlewareHandler } from "hono";
import type { AppEnv, RateLimiterBinding } from "../env";
import { jsonError } from "./security";

export class InMemoryRateLimiter implements RateLimiterBinding {
  private readonly hits = new Map<string, number[]>();

  constructor(
    private readonly maxRequests: number = 60,
    private readonly windowMs: number = 60_000
  ) {}

  async limit({ key }: { key: string }): Promise<{ success: boolean }> {
    const now = Date.now();
    const cutoff = now - this.windowMs;
    const timestamps = (this.hits.get(key) || []).filter((t) => t > cutoff);
    if (timestamps.length >= this.maxRequests) {
      this.hits.set(key, timestamps);
      return { success: false };
    }
    timestamps.push(now);
    this.hits.set(key, timestamps);
    return { success: true };
  }
}

const defaultFallbackLimiter = new InMemoryRateLimiter(60, 60_000);

export const rateLimitMiddleware: MiddlewareHandler<AppEnv> = async (c, next) => {
  const limiter = c.env.RATE_LIMITER || defaultFallbackLimiter;
  const clientIp =
    c.req.header("CF-Connecting-IP") ||
    c.req.header("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "local";

  const outcome = await limiter.limit({ key: `time:${clientIp}` });

  if (!outcome.success) {
    c.header("Retry-After", "60");
    return jsonError(
      c,
      429,
      "RATE_LIMITED",
      "Rate limit exceeded. Please retry after a short interval."
    );
  }

  return next();
};
