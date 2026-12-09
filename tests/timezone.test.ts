import { describe, expect, it } from "vitest";
import {
  getTimezoneSnapshot,
  isValidIanaTimezone,
} from "../worker/services/timezone";

describe("IANA Timezone Service", () => {
  it("validates all six configured locations and rejects invalid zones", () => {
    const validZones = [
      "Asia/Kolkata",
      "Europe/London",
      "America/New_York",
      "America/Los_Angeles",
      "Asia/Dubai",
      "Asia/Tokyo",
      "UTC",
    ];
    for (const tz of validZones) {
      expect(isValidIanaTimezone(tz)).toBe(true);
    }

    expect(isValidIanaTimezone("")).toBe(false);
    expect(isValidIanaTimezone("Mars/Olympus")).toBe(false);
    expect(isValidIanaTimezone("Asia/Kolkata; DROP TABLE")).toBe(false);
  });

  it("computes India (Asia/Kolkata) as UTC+05:30 with no DST year-round", () => {
    const winterMs = Date.UTC(2026, 0, 15, 12, 0, 0);
    const summerMs = Date.UTC(2026, 6, 15, 12, 0, 0);

    const winter = getTimezoneSnapshot("Asia/Kolkata", winterMs);
    const summer = getTimezoneSnapshot("Asia/Kolkata", summerMs);

    expect(winter.utc_offset).toBe("+05:30");
    expect(winter.utc_offset_minutes).toBe(330);
    expect(winter.is_dst).toBe(false);
    expect(winter.local_time).toBe("17:30:00");

    expect(summer.utc_offset).toBe("+05:30");
    expect(summer.is_dst).toBe(false);
  });

  it("handles US Daylight Saving transitions accurately (America/New_York)", () => {
    // Before 2026 US spring-forward (2026-03-08 07:00Z): EST (UTC-05:00)
    const beforeDst = getTimezoneSnapshot("America/New_York", Date.UTC(2026, 2, 8, 6, 30, 0));
    expect(beforeDst.utc_offset).toBe("-05:00");
    expect(beforeDst.is_dst).toBe(false);

    // After 2026 US spring-forward: EDT (UTC-04:00)
    const duringDst = getTimezoneSnapshot("America/New_York", Date.UTC(2026, 2, 8, 8, 30, 0));
    expect(duringDst.utc_offset).toBe("-04:00");
    expect(duringDst.is_dst).toBe(true);

    // After 2026 US fall-back (2026-11-01 06:00Z): EST (UTC-05:00)
    const afterDst = getTimezoneSnapshot("America/New_York", Date.UTC(2026, 10, 1, 7, 30, 0));
    expect(afterDst.utc_offset).toBe("-05:00");
    expect(afterDst.is_dst).toBe(false);
  });

  it("handles UK BST transitions accurately (Europe/London)", () => {
    const winter = getTimezoneSnapshot("Europe/London", Date.UTC(2026, 0, 15, 12, 0, 0));
    expect(winter.utc_offset).toBe("+00:00");
    expect(winter.is_dst).toBe(false);

    const summer = getTimezoneSnapshot("Europe/London", Date.UTC(2026, 6, 15, 12, 0, 0));
    expect(summer.utc_offset).toBe("+01:00");
    expect(summer.is_dst).toBe(true);
  });
});
