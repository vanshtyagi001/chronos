import type { ClockLocation } from "../data/locations";
import type { ClockDisplayMode } from "../hooks/usePreferences";
import { formatLocationTime } from "../utils/formatTime";
import { AnalogClock } from "./AnalogClock";

interface ClockCardProps {
  location: ClockLocation;
  nowMs: number;
  mode: ClockDisplayMode;
  hour12: boolean;
  showSeconds: boolean;
  prefersReducedMotion: boolean;
}

export function ClockCard({
  location,
  nowMs,
  mode,
  hour12,
  showSeconds,
  prefersReducedMotion,
}: ClockCardProps) {
  const data = formatLocationTime(nowMs, location.timeZone, {
    hour12,
    showSeconds,
  });

  if (mode === "analog") {
    return (
      <article className="flex min-w-0 flex-row items-center justify-between gap-4 rounded-[8px] border border-[#d9d9dd] bg-white p-4 transition-colors hover:border-[#93939f] sm:flex-col sm:items-stretch sm:justify-between sm:gap-0 sm:p-6">
        {/* Mobile left column / Desktop header */}
        <div className="min-w-0 flex-1 sm:flex-none">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-[18px] font-medium leading-[1.25] tracking-[-0.01em] text-[#212121] sm:text-[20px]">
                {location.city}
              </h2>
              <p className="mt-0.5 text-[13px] text-[#75758a]">{location.country}</p>
            </div>

            <div className="hidden shrink-0 flex-col items-end gap-1.5 sm:flex">
              <span
                className="font-mono-tech inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.28px] text-[#616161]"
                title={data.isDay ? "Daytime (06:00–17:59)" : "Nighttime (18:00–05:59)"}
              >
                {data.isDay ? (
                  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <circle cx="8" cy="8" r="3.2" stroke="#212121" strokeWidth="1.3" />
                    <path
                      d="M8 1.5V3M8 13V14.5M1.5 8H3M13 8H14.5M3.4 3.4L4.5 4.5M11.5 11.5L12.6 12.6M12.6 3.4L11.5 4.5M4.5 11.5L3.4 12.6"
                      stroke="#212121"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                  </svg>
                ) : (
                  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M12.8 10.2A5.2 5.2 0 0 1 5.8 3.2a5.2 5.2 0 1 0 7 7Z"
                      stroke="#616161"
                      strokeWidth="1.3"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
                <span>{data.isDay ? "Day" : "Night"}</span>
              </span>

              {data.isDst && (
                <span className="font-mono-tech rounded-[4px] border border-[#003c33]/20 bg-[#edfce9] px-1.5 py-0.5 text-[10px] uppercase tracking-[0.28px] text-[#003c33]">
                  DST
                </span>
              )}
            </div>
          </div>

          {/* Mobile inline metadata */}
          <div className="mt-3 space-y-1 text-[12px] text-[#616161] sm:hidden">
            <p>{data.dateLabel}</p>
            <p className="font-mono-tech text-[11px] tracking-[0.28px] text-[#75758a]">
              {data.abbreviation} · {data.utcOffsetLabel}
            </p>
            <div className="flex items-center gap-2 pt-0.5">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.28px] text-[#616161]">
                {data.isDay ? "Day" : "Night"}
              </span>
              {data.isDst && (
                <span className="font-mono-tech rounded-[4px] border border-[#003c33]/20 bg-[#edfce9] px-1.5 py-0.5 text-[10px] uppercase tracking-[0.28px] text-[#003c33]">
                  DST
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Analog Face */}
        <div key="analog" className="animate-chronos-enter shrink-0 sm:my-6">
          <AnalogClock
            hours24={data.hours24}
            minutes={data.minutes}
            seconds={data.seconds}
            milliseconds={data.milliseconds}
            showSeconds={showSeconds}
            smooth={!prefersReducedMotion}
            isPrimary={location.isPrimary}
            ariaLabel={`${location.city} local time ${data.timeMain}${data.dayPeriod ? ` ${data.dayPeriod}` : ""}`}
          />
        </div>

        {/* Desktop bottom metadata */}
        <div className="hidden flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-[#e5e7eb] pt-3.5 text-[13px] sm:flex">
          <span suppressHydrationWarning className="text-[#616161]">{data.dateLabel}</span>
          <span suppressHydrationWarning className="font-mono-tech text-[12px] tracking-[0.28px] text-[#75758a]">
            {data.abbreviation} · {data.utcOffsetLabel}
          </span>
        </div>
      </article>
    );
  }

  return (
    <article className="flex min-w-0 flex-col justify-between rounded-[8px] border border-[#d9d9dd] bg-white p-5 transition-colors hover:border-[#93939f] sm:p-6">
      {/* Card Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-medium leading-[1.25] tracking-[-0.01em] text-[#212121]">
            {location.city}
          </h2>
          <p className="mt-0.5 text-[13px] text-[#75758a]">{location.country}</p>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <span
            className="font-mono-tech inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.28px] text-[#616161]"
            title={data.isDay ? "Daytime (06:00–17:59)" : "Nighttime (18:00–05:59)"}
          >
            {data.isDay ? (
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <circle cx="8" cy="8" r="3.2" stroke="#212121" strokeWidth="1.3" />
                <path
                  d="M8 1.5V3M8 13V14.5M1.5 8H3M13 8H14.5M3.4 3.4L4.5 4.5M11.5 11.5L12.6 12.6M12.6 3.4L11.5 4.5M4.5 11.5L3.4 12.6"
                  stroke="#212121"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M12.8 10.2A5.2 5.2 0 0 1 5.8 3.2a5.2 5.2 0 1 0 7 7Z"
                  stroke="#616161"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
              </svg>
            )}
            <span>{data.isDay ? "Day" : "Night"}</span>
          </span>

          {data.isDst && (
            <span className="font-mono-tech rounded-[4px] border border-[#003c33]/20 bg-[#edfce9] px-1.5 py-0.5 text-[10px] uppercase tracking-[0.28px] text-[#003c33]">
              DST
            </span>
          )}
        </div>
      </div>

      {/* Main Clock Face */}
      <div className="my-5 sm:my-7">
        {mode === "digital" ? (
          <div
            key={`digital-${hour12 ? "12" : "24"}-${showSeconds ? "s" : "ns"}`}
            className="animate-chronos-enter flex items-baseline gap-2.5"
          >
            <time
              suppressHydrationWarning
              dateTime={data.timeMain}
              className="font-display text-[34px] font-normal leading-none tracking-[-0.02em] text-[#212121] tabular-nums sm:text-[40px]"
            >
              {data.timeMain}
            </time>
            {data.dayPeriod && (
              <span suppressHydrationWarning className="font-mono-tech text-[13px] font-medium tracking-[0.28px] text-[#75758a]">
                {data.dayPeriod}
              </span>
            )}
          </div>
        ) : (
          <div key="analog" className="animate-chronos-enter">
            <AnalogClock
              hours24={data.hours24}
              minutes={data.minutes}
              seconds={data.seconds}
              milliseconds={data.milliseconds}
              showSeconds={showSeconds}
              smooth={!prefersReducedMotion}
              isPrimary={location.isPrimary}
              ariaLabel={`${location.city} local time ${data.timeMain}${data.dayPeriod ? ` ${data.dayPeriod}` : ""}`}
            />
          </div>
        )}
      </div>

      {/* Bottom Metadata */}
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-[#e5e7eb] pt-3.5 text-[13px]">
        <span suppressHydrationWarning className="text-[#616161]">{data.dateLabel}</span>
        <span suppressHydrationWarning className="font-mono-tech text-[12px] tracking-[0.28px] text-[#75758a]">
          {data.abbreviation} · {data.utcOffsetLabel}
        </span>
      </div>
    </article>
  );
}
