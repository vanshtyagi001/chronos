import { describe, expect, it } from "vitest";
import { formatLocationTime, getAnalogHandAngles } from "../src/utils/formatTime";

describe("Frontend Clock Formatting & Analog Angles", () => {
  it("formats 24h and 12h digital times accurately", () => {
    const instant = Date.UTC(2026, 11, 9, 14, 5, 9); // 19:35:09 IST

    const f24 = formatLocationTime(instant, "Asia/Kolkata", {
      hour12: false,
      showSeconds: true,
    });
    expect(f24.timeMain).toBe("19:35:09");
    expect(f24.dayPeriod).toBeNull();
    expect(f24.isDay).toBe(false);

    const f12 = formatLocationTime(instant, "Asia/Kolkata", {
      hour12: true,
      showSeconds: false,
    });
    expect(f12.timeMain).toBe("07:35");
    expect(f12.dayPeriod).toBe("PM");
  });

  it("calculates analog hand angles cleanly", () => {
    const angles = getAnalogHandAngles({
      hours24: 15, // 3 PM -> 90 deg
      minutes: 0,
      seconds: 30, // 180 deg
      milliseconds: 0,
      smooth: false,
    });
    expect(angles.secondAngle).toBe(180);
    expect(angles.minuteAngle).toBe(3);
    expect(angles.hourAngle).toBeCloseTo(90.25, 2);
  });
});
