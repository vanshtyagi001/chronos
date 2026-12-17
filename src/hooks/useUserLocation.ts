import { useCallback, useEffect, useState } from "react";
import type { LocationResponse } from "@shared/types";

export interface DetectedLocation {
  city: string;
  country: string;
  timeZone: string;
  source: "cloudflare-edge" | "browser-timezone";
}

const KNOWN_COUNTRIES: Record<string, string> = {
  "Asia/Kolkata": "India",
  "Asia/Calcutta": "India",
  "Europe/London": "United Kingdom",
  "America/New_York": "United States",
  "America/Chicago": "United States",
  "America/Denver": "United States",
  "America/Los_Angeles": "United States",
  "Asia/Dubai": "United Arab Emirates",
  "Asia/Tokyo": "Japan",
  "Asia/Singapore": "Singapore",
  "Australia/Sydney": "Australia",
  "Europe/Berlin": "Germany",
  "Europe/Paris": "France",
  "America/Toronto": "Canada",
};

const SSR_DEFAULT_LOCATION: DetectedLocation = {
  city: "UTC",
  country: "Coordinated Universal Time",
  timeZone: "UTC",
  source: "browser-timezone",
};

function getBrowserFallbackLocation(): DetectedLocation {
  let timeZone = "UTC";
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    timeZone = "UTC";
  }
  const citySegment = timeZone.split("/").pop()?.replace(/_/g, " ") || "Local";
  const city = citySegment === "Calcutta" ? "Kolkata" : citySegment;
  const country = KNOWN_COUNTRIES[timeZone] || timeZone;
  return {
    city,
    country,
    timeZone,
    source: "browser-timezone",
  };
}

export function useUserLocation() {
  const [location, setLocation] = useState<DetectedLocation>(SSR_DEFAULT_LOCATION);
  const [refreshing, setRefreshing] = useState(false);

  const fetchLocation = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/v1/location", { cache: "no-store" });
      if (!res.ok) {
        return;
      }
      const data = (await res.json()) as LocationResponse;
      if (data.success && data.detected && data.timezone) {
        const fallback = getBrowserFallbackLocation();
        setLocation({
          city: data.city || data.timezone.split("/").pop()?.replace(/_/g, " ") || fallback.city,
          country: data.country || KNOWN_COUNTRIES[data.timezone] || data.timezone,
          timeZone: data.timezone,
          source: "cloudflare-edge",
        });
      }
    } catch {
      // Keep browser timezone fallback cleanly
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    setLocation(getBrowserFallbackLocation());
    fetchLocation();
  }, [fetchLocation]);

  return {
    location,
    refreshing,
    refreshLocation: fetchLocation,
  };
}
