export interface FormattedClockData {
  timeMain: string;
  dayPeriod: string | null;
  dateLabel: string;
  abbreviation: string;
  utcOffsetLabel: string;
  isDst: boolean;
  isDay: boolean;
  hours24: number;
  minutes: number;
  seconds: number;
  milliseconds: number;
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
  const truncatedUtc = Math.floor(date.getTime() / 1000) * 1000;
  return Math.round((asUtc - truncatedUtc) / 60_000);
}

function formatUtcOffset(offsetMinutes: number): string {
  if (offsetMinutes === 0) {
    return "UTC+00:00";
  }
  const sign = offsetMinutes > 0 ? "+" : "-";
  const abs = Math.abs(offsetMinutes);
  const hh = String(Math.floor(abs / 60)).padStart(2, "0");
  const mm = String(abs % 60).padStart(2, "0");
  return `UTC${sign}${hh}:${mm}`;
}

export function formatLocationTime(
  nowMs: number,
  timeZone: string,
  options: { hour12: boolean; showSeconds: boolean }
): FormattedClockData {
  const date = new Date(nowMs);

  const parts24 = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const map24: Record<string, string> = {};
  for (const p of parts24) {
    if (p.type !== "literal") {
      map24[p.type] = p.value;
    }
  }

  const hours24 = map24.hour === "24" ? 0 : Number(map24.hour);
  const minutes = Number(map24.minute);
  const seconds = Number(map24.second);
  const milliseconds = ((nowMs % 1000) + 1000) % 1000;
  const year = Number(map24.year);

  let displayHour = hours24;
  let dayPeriod: string | null = null;
  if (options.hour12) {
    dayPeriod = hours24 >= 12 ? "PM" : "AM";
    displayHour = hours24 % 12 || 12;
  }

  const hh = String(displayHour).padStart(2, "0");
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  const timeMain = options.showSeconds ? `${hh}:${mm}:${ss}` : `${hh}:${mm}`;

  const dateLabel = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);

  const offsetMinutes = getNumericOffsetMinutes(date, timeZone);
  const utcOffsetLabel = formatUtcOffset(offsetMinutes);

  const janOffset = getNumericOffsetMinutes(new Date(Date.UTC(year, 0, 1, 12, 0, 0)), timeZone);
  const julOffset = getNumericOffsetMinutes(new Date(Date.UTC(year, 6, 1, 12, 0, 0)), timeZone);
  const isDst = janOffset !== julOffset && offsetMinutes > Math.min(janOffset, julOffset);

  const tzParts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    timeZoneName: "short",
  }).formatToParts(date);
  const abbreviation =
    tzParts.find((p) => p.type === "timeZoneName")?.value ?? utcOffsetLabel;

  const isDay = hours24 >= 6 && hours24 < 18;

  return {
    timeMain,
    dayPeriod,
    dateLabel,
    abbreviation,
    utcOffsetLabel,
    isDst,
    isDay,
    hours24,
    minutes,
    seconds,
    milliseconds,
  };
}

export function getAnalogHandAngles(params: {
  hours24: number;
  minutes: number;
  seconds: number;
  milliseconds: number;
  smooth: boolean;
}) {
  const sec = params.smooth
    ? params.seconds + params.milliseconds / 1000
    : params.seconds;
  const min = params.minutes + sec / 60;
  const hr = (params.hours24 % 12) + min / 60;

  return {
    hourAngle: hr * 30,
    minuteAngle: min * 6,
    secondAngle: sec * 6,
  };
}
