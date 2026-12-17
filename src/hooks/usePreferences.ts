import { useCallback, useEffect, useRef, useState } from "react";

export type ClockDisplayMode = "digital" | "analog";

export interface ClockPreferences {
  mode: ClockDisplayMode;
  hour12: boolean;
  showSeconds: boolean;
}

const STORAGE_KEY = "chronos.preferences.v1";

const DEFAULT_PREFERENCES: ClockPreferences = {
  mode: "digital",
  hour12: false,
  showSeconds: false,
};

function readStoredPreferences(): ClockPreferences {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_PREFERENCES;
    }
    const parsed = JSON.parse(raw) as Partial<ClockPreferences>;
    return {
      mode: parsed.mode === "analog" ? "analog" : "digital",
      hour12: typeof parsed.hour12 === "boolean" ? parsed.hour12 : false,
      showSeconds: typeof parsed.showSeconds === "boolean" ? parsed.showSeconds : false,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function usePreferences() {
  const [preferences, setPreferences] = useState<ClockPreferences>(DEFAULT_PREFERENCES);
  const hydratedRef = useRef(false);

  useEffect(() => {
    setPreferences(readStoredPreferences());
    hydratedRef.current = true;
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) {
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [preferences]);

  const setMode = useCallback((mode: ClockDisplayMode) => {
    setPreferences((prev) => ({ ...prev, mode }));
  }, []);

  const setHour12 = useCallback((hour12: boolean) => {
    setPreferences((prev) => ({ ...prev, hour12 }));
  }, []);

  const setShowSeconds = useCallback((showSeconds: boolean) => {
    setPreferences((prev) => ({ ...prev, showSeconds }));
  }, []);

  return {
    preferences,
    setMode,
    setHour12,
    setShowSeconds,
  };
}
