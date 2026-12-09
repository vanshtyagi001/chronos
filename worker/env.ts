export interface RateLimitOutcome {
  success: boolean;
}

export interface RateLimiterBinding {
  limit(options: { key: string }): Promise<RateLimitOutcome>;
}

export interface Bindings {
  CONFIG_KV?: KVNamespace;
  ASSETS?: Fetcher;
  RATE_LIMITER?: RateLimiterBinding;
  API_VERSION: string;
}

export interface Variables {
  requestId: string;
}

export type AppEnv = {
  Bindings: Bindings;
  Variables: Variables;
};
