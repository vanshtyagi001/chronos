import type { TimezoneResponse } from "@shared/types";

const SUPPORTED_ZONES_SET: Set<string> = (() => {
  const zones = new Set<string>(["UTC", "Etc/UTC"]);
  if (typeof Intl.supportedValuesOf === "function") {
    for (const tz of Intl.supportedValuesOf("timeZone")) {
      zones.add(tz);
    }
  }
  return zones;
})();

export function isValidIanaTimezone(tz: string): boolean {
  if (!tz || typeof tz !== "string" || tz.length > 64) {
    return false;
  }
  if (SUPPORTED_ZONES_SET.has(tz)) {
    return true;
  }
  // Fallback check for canonical/alias IANA zones not listed in supportedValuesOf
  try {
    const resolved = new Intl.DateTimeFormat("en-US", { timeZone: tz }).resolvedOptions().timeZone;
    return Boolean(resolved);
  } catch {
    return false;
  }
}

function getNumericOffsetMinutes(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== "literal") {
      map[p.type] = p.value;
    }
  }

  const hour = map.hour === "24" ? 0 : Number(map.hour);
  const asUtc = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    hour,
    Number(map.minute),
    Number(map.second)
  );
  // Compare against truncated-to-second UTC instant
  const truncatedUtc = Math.floor(date.getTime() / 1000) * 1000;
  return Math.round((asUtc - truncatedUtc) / 60_000);
}

export function formatOffsetString(offsetMinutes: number): string {
  if (offsetMinutes === 0) {
    return "+00:00";
  }
  const sign = offsetMinutes > 0 ? "+" : "-";
  const abs = Math.abs(offsetMinutes);
  const hours = String(Math.floor(abs / 60)).padStart(2, "0");
  const mins = String(abs % 60).padStart(2, "0");
  return `${sign}${hours}:${mins}`;
}

export function getTimezoneSnapshot(tz: string, nowMs: number = Date.now()): TimezoneResponse {
  const date = new Date(nowMs);

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== "literal") {
      map[p.type] = p.value;
    }
  }

  const hourStr = map.hour === "24" ? "00" : map.hour;
  const localDate = `${map.year}-${map.month}-${map.day}`;
  const localTime = `${hourStr}:${map.minute}:${map.second}`;

  const offsetMinutes = getNumericOffsetMinutes(date, tz);
  const utcOffset = formatOffsetString(offsetMinutes);

  // Determine DST by comparing Jan 1 and Jul 1 standard vs daylight offsets
  const year = Number(map.year);
  const janOffset = getNumericOffsetMinutes(new Date(Date.UTC(year, 0, 1, 12, 0, 0)), tz);
  const julOffset = getNumericOffsetMinutes(new Date(Date.UTC(year, 6, 1, 12, 0, 0)), tz);
  const standardOffset = Math.min(janOffset, julOffset);
  const isDst = janOffset !== julOffset && offsetMinutes > standardOffset;

  // Short timezone abbreviation (e.g., IST, BST, EDT, UTC)
  const tzNameParts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    timeZoneName: "short",
  }).formatToParts(date);
  const abbreviation =
    tzNameParts.find((p) => p.type === "timeZoneName")?.value ?? `UTC${utcOffset}`;

  const iso = `${localDate}T${localTime}${utcOffset === "+00:00" ? "Z" : utcOffset}`;

  return {
    success: true,
    utc_timestamp: nowMs,
    timezone: tz,
    local_date: localDate,
    local_time: localTime,
    utc_offset: utcOffset,
    utc_offset_minutes: offsetMinutes,
    abbreviation,
    is_dst: isDst,
    iso,
  };
}
