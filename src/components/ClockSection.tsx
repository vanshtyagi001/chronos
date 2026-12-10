import { WORLD_LOCATIONS } from "../data/locations";
import type { ClockDisplayMode, ClockPreferences } from "../hooks/usePreferences";
import { useUserLocation } from "../hooks/useUserLocation";
import { formatLocationTime } from "../utils/formatTime";
import { AnalogClock } from "./AnalogClock";
import { ClockCard } from "./ClockCard";

interface ClockSectionProps {
  nowMs: number;
  syncedWithServer: boolean;
  prefersReducedMotion: boolean;
  preferences: ClockPreferences;
  onModeChange: (mode: ClockDisplayMode) => void;
  onHour12Change: (hour12: boolean) => void;
  onShowSecondsChange: (showSeconds: boolean) => void;
}

export function ClockSection({
  nowMs,
  syncedWithServer,
  prefersReducedMotion,
  preferences,
  onModeChange,
  onHour12Change,
  onShowSecondsChange,
}: ClockSectionProps) {
  const { location: userLoc } = useUserLocation();
  const userTime = formatLocationTime(nowMs, userLoc.timeZone, {
    hour12: preferences.hour12,
    showSeconds: preferences.showSeconds,
  });

  return (
    <section id="world-clock" className="mx-auto max-w-[1440px] px-4 pt-8 pb-14 sm:px-6 sm:pt-14 sm:pb-20">
      {/* Editorial Hero Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-[#e5e7eb] pb-8 sm:gap-8 sm:pb-10 lg:flex-row lg:items-end dark:border-[#2a2a32]">
        <div className="max-w-[640px]">
          <p className="font-mono-tech mb-3 text-[11px] uppercase tracking-[0.28px] text-[#75758a] sm:mb-4 sm:text-[12px] dark:text-[#a1a1aa]">
            {syncedWithServer ? "Synchronized · Server UTC" : "Synchronized · Local Clock"}
          </p>

          <h1 className="font-display text-[36px] font-normal leading-[1.04] tracking-[-0.02em] text-[#212121] sm:text-[52px] lg:text-[64px] dark:text-[#f5f5f4]">
            Time, everywhere.
          </h1>
          <p className="mt-3 text-[16px] leading-[1.5] text-[#616161] sm:mt-4 sm:text-[18px] dark:text-[#a1a1aa]">
            One reliable reference for the world&apos;s time zones.
          </p>
        </div>

        {/* Unobtrusive Controls */}
        <div
          className="flex flex-wrap items-center gap-2.5"
          role="region"
          aria-label="Clock display preferences"
        >
          {/* Digital / Analog */}
          <div
            role="radiogroup"
            aria-label="Clock display mode"
            className="relative grid grid-cols-2 rounded-[32px] border border-[#d9d9dd] bg-[#eeece7]/60 p-1 dark:border-[#2a2a32] dark:bg-[#17171c]"
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-[32px] bg-[#17171c] transition-transform duration-200 ease-out dark:bg-[#f5f5f4] ${
                preferences.mode === "analog" ? "translate-x-full" : "translate-x-0"
              }`}
            />
            <button
              type="button"
              role="radio"
              aria-checked={preferences.mode === "digital"}
              onClick={() => onModeChange("digital")}
              className={`relative z-10 rounded-[32px] px-4 py-1.5 text-center text-[13px] font-medium transition-colors duration-200 ${
                preferences.mode === "digital"
                  ? "text-white dark:text-[#17171c]"
                  : "text-[#616161] hover:text-[#212121] dark:text-[#a1a1aa] dark:hover:text-[#f5f5f4]"
              }`}
            >
              Digital
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={preferences.mode === "analog"}
              onClick={() => onModeChange("analog")}
              className={`relative z-10 rounded-[32px] px-4 py-1.5 text-center text-[13px] font-medium transition-colors duration-200 ${
                preferences.mode === "analog"
                  ? "text-white dark:text-[#17171c]"
                  : "text-[#616161] hover:text-[#212121] dark:text-[#a1a1aa] dark:hover:text-[#f5f5f4]"
              }`}
            >
              Analog
            </button>
          </div>

          {/* 12h / 24h */}
          <div
            role="radiogroup"
            aria-label="Time format"
            className="relative grid grid-cols-2 rounded-[32px] border border-[#d9d9dd] bg-[#eeece7]/60 p-1 dark:border-[#2a2a32] dark:bg-[#17171c]"
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-[32px] bg-[#17171c] transition-transform duration-200 ease-out dark:bg-[#f5f5f4] ${
                preferences.hour12 ? "translate-x-full" : "translate-x-0"
              }`}
            />
            <button
              type="button"
              role="radio"
              aria-checked={!preferences.hour12}
              onClick={() => onHour12Change(false)}
              className={`relative z-10 rounded-[32px] px-3.5 py-1.5 text-center text-[13px] font-medium transition-colors duration-200 ${
                !preferences.hour12
                  ? "text-white dark:text-[#17171c]"
                  : "text-[#616161] hover:text-[#212121] dark:text-[#a1a1aa] dark:hover:text-[#f5f5f4]"
              }`}
            >
              24h
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={preferences.hour12}
              onClick={() => onHour12Change(true)}
              className={`relative z-10 rounded-[32px] px-3.5 py-1.5 text-center text-[13px] font-medium transition-colors duration-200 ${
                preferences.hour12
                  ? "text-white dark:text-[#17171c]"
                  : "text-[#616161] hover:text-[#212121] dark:text-[#a1a1aa] dark:hover:text-[#f5f5f4]"
              }`}
            >
              12h
            </button>
          </div>

          {/* Seconds toggle */}
          <button
            type="button"
            aria-pressed={preferences.showSeconds}
            onClick={() => onShowSecondsChange(!preferences.showSeconds)}
            className={`rounded-[32px] border px-3.5 py-2 text-[13px] font-medium transition-colors duration-200 ${
              preferences.showSeconds
                ? "border-[#17171c] bg-[#17171c] text-white dark:border-[#f5f5f4] dark:bg-[#f5f5f4] dark:text-[#17171c]"
                : "border-[#d9d9dd] bg-white text-[#75758a] hover:border-[#93939f] hover:text-[#212121] dark:border-[#2a2a32] dark:bg-[#17171c] dark:text-[#a1a1aa] dark:hover:border-[#3f3f4a] dark:hover:text-[#f5f5f4]"
            }`}
          >
            Seconds: {preferences.showSeconds ? "On" : "Off"}
          </button>
        </div>
      </div>

      {/* Detected Local Location */}
      <div
        className={`mt-6 flex justify-between gap-4 rounded-[8px] border border-[#d9d9dd] bg-white px-4 py-4 transition-colors sm:mt-8 sm:flex-row sm:items-center sm:gap-6 sm:px-6 sm:py-5 dark:border-[#2a2a32] dark:bg-[#17171c] ${
          preferences.mode === "analog" ? "flex-row items-center" : "flex-col"
        }`}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.28px] text-[#75758a] dark:text-[#a1a1aa]">
              Your Location
            </span>
            {userTime.isDst && (
              <span className="font-mono-tech rounded-[4px] border border-[#003c33]/20 bg-[#edfce9] px-1.5 py-0.5 text-[10px] uppercase tracking-[0.28px] text-[#003c33] dark:border-[#10b981]/30 dark:bg-[#003c33]/60 dark:text-[#a7f3d0]">
                DST
              </span>
            )}
          </div>

          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h2 className="text-[20px] font-medium tracking-[-0.01em] text-[#212121] dark:text-[#f5f5f4]">
              {userLoc.country}
            </h2>
            <span className="text-[14px] text-[#75758a] dark:text-[#a1a1aa]">{userLoc.city}</span>
          </div>

          <p suppressHydrationWarning className="mt-1.5 font-mono-tech text-[12px] tracking-[0.28px] text-[#75758a] dark:text-[#a1a1aa]">
            {userTime.dateLabel} · {userTime.abbreviation} · {userTime.utcOffsetLabel}
          </p>
        </div>

        <div
          className={`shrink-0 ${
            preferences.mode === "analog" ? "self-center" : "self-start sm:self-auto"
          }`}
        >
          {preferences.mode === "digital" ? (
            <div
              key={`loc-digital-${preferences.hour12 ? "12" : "24"}-${preferences.showSeconds ? "s" : "ns"}`}
              className="animate-chronos-enter flex items-baseline gap-2"
            >
              <time
                suppressHydrationWarning
                dateTime={userTime.timeMain}
                className="font-display text-[34px] font-normal leading-none tracking-[-0.02em] text-[#212121] tabular-nums sm:text-[40px] dark:text-[#f5f5f4]"
              >
                {userTime.timeMain}
              </time>
              {userTime.dayPeriod && (
                <span suppressHydrationWarning className="font-mono-tech text-[13px] font-medium tracking-[0.28px] text-[#75758a] dark:text-[#a1a1aa]">
                  {userTime.dayPeriod}
                </span>
              )}
            </div>
          ) : (
            <div key="loc-analog" className="animate-chronos-enter flex justify-center sm:block">
              <AnalogClock
                hours24={userTime.hours24}
                minutes={userTime.minutes}
                seconds={userTime.seconds}
                milliseconds={userTime.milliseconds}
                showSeconds={preferences.showSeconds}
                smooth={!prefersReducedMotion}
                ariaLabel={`Your location (${userLoc.country}) local time ${userTime.timeMain}${userTime.dayPeriod ? ` ${userTime.dayPeriod}` : ""}`}
              />
            </div>
          )}
        </div>
      </div>

      {/* Six-Location Grid */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:mt-6 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6">
        {WORLD_LOCATIONS.map((loc) => (
          <ClockCard
            key={loc.id}
            location={loc}
            nowMs={nowMs}
            mode={preferences.mode}
            hour12={preferences.hour12}
            showSeconds={preferences.showSeconds}
            prefersReducedMotion={prefersReducedMotion}
          />
        ))}
      </div>
    </section>
  );
}
