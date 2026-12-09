import { useEffect, useRef, useState } from "react";
import type { TimeResponse } from "@shared/types";
import type { ClockDisplayMode } from "./usePreferences";

export interface ClockEngineState {
  nowMs: number;
  syncedWithServer: boolean;
  prefersReducedMotion: boolean;
}

export function useClockEngine(
  mode: ClockDisplayMode,
  showSeconds: boolean
): ClockEngineState {
  const offsetRef = useRef<number>(0);
  const [syncedWithServer, setSyncedWithServer] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === "undefined" || !window.matchMedia) {
      return false;
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  // Track reduced-motion preference dynamically
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) {
      return;
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Calibrate local clock against authoritative server UTC (/api/v1/time)
  useEffect(() => {
    let cancelled = false;
    async function syncServerTime() {
      try {
        const t0 = Date.now();
        const res = await fetch("/api/v1/time", { cache: "no-store" });
        if (!res.ok) {
          return;
        }
        const t1 = Date.now();
        const data = (await res.json()) as TimeResponse;
        if (cancelled || !data.success || typeof data.timestamp !== "number") {
          return;
        }
        const rtt = t1 - t0;
        const estimatedServerNow = data.timestamp + Math.round(rtt / 2);
        offsetRef.current = estimatedServerNow - t1;
        setSyncedWithServer(true);
        setNowMs(Date.now() + offsetRef.current);
      } catch {
        // Offline or dev server without worker: keep 0ms offset gracefully
      }
    }
    syncServerTime();
    return () => {
      cancelled = true;
    };
  }, []);

  // Single shared ticker driving all six clocks in lockstep
  useEffect(() => {
    const smoothAnalog = mode === "analog" && showSeconds && !prefersReducedMotion;

    if (smoothAnalog) {
      let rafId = 0;
      const tickRaf = () => {
        setNowMs(Date.now() + offsetRef.current);
        rafId = window.requestAnimationFrame(tickRaf);
      };
      rafId = window.requestAnimationFrame(tickRaf);
      return () => window.cancelAnimationFrame(rafId);
    }

    let timerId = 0;
    const scheduleNextSecond = () => {
      const current = Date.now() + offsetRef.current;
      setNowMs(current);
      const msToNextSecond = 1000 - (((current % 1000) + 1000) % 1000) + 6;
      timerId = window.setTimeout(scheduleNextSecond, msToNextSecond);
    };
    scheduleNextSecond();
    return () => window.clearTimeout(timerId);
  }, [mode, showSeconds, prefersReducedMotion]);

  return {
    nowMs,
    syncedWithServer,
    prefersReducedMotion,
  };
}
