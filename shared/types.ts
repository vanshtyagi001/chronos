export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    request_id: string;
  };
}

export interface TimeResponse {
  success: true;
  timestamp: number;
  unix: number;
  iso: string;
  timezone: "UTC";
}

export interface TimezoneResponse {
  success: true;
  utc_timestamp: number;
  timezone: string;
  local_date: string;
  local_time: string;
  utc_offset: string;
  utc_offset_minutes: number;
  abbreviation: string;
  is_dst: boolean;
  iso: string;
}

export interface HealthResponse {
  success: true;
  status: "ok" | "degraded";
  timestamp: number;
  iso: string;
  version: string;
}

export interface LocationResponse {
  success: true;
  detected: boolean;
  source: "cloudflare-edge" | "unavailable";
  city: string | null;
  country: string | null;
  country_code: string | null;
  timezone: string | null;
  time: TimezoneResponse | null;
}
