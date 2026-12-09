import { Hono } from "hono";
import type { AppEnv } from "./env";
import {
  apiCorsMiddleware,
  jsonError,
  securityHeadersMiddleware,
} from "./middleware/security";
import { rateLimitMiddleware } from "./middleware/rateLimit";
import { timeRoutes } from "./routes/time";
import { healthRoutes } from "./routes/health";
import { docsRoutes } from "./routes/docs";

export function createApp() {
  const app = new Hono<AppEnv>();

  app.use("/api/*", securityHeadersMiddleware);
  app.use("/api/*", apiCorsMiddleware);
  app.use("/api/*", rateLimitMiddleware);

  app.route("/", docsRoutes);

  const v1 = new Hono<AppEnv>();
  v1.route("/", timeRoutes);
  v1.route("/", healthRoutes);

  app.route("/api/v1", v1);

  app.all("/api/*", (c) => {
    return jsonError(c, 404, "NOT_FOUND", "API endpoint not found.");
  });

  app.onError((err, c) => {
    console.error(
      JSON.stringify({
        request_id: c.get("requestId") || "unknown",
        error_name: err instanceof Error ? err.name : "UnknownError",
      })
    );
    if (c.req.path.startsWith("/api/")) {
      return jsonError(c, 500, "INTERNAL_ERROR", "An unexpected internal error occurred.");
    }
    return c.text("Internal Server Error", 500);
  });

  app.all("*", async (c) => {
    if (c.env.ASSETS) {
      return c.env.ASSETS.fetch(c.req.raw);
    }
    return c.text("Not Found", 404);
  });

  return app;
}

const app = createApp();

export default app;
