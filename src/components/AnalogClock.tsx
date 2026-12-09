import { getAnalogHandAngles } from "../utils/formatTime";

interface AnalogClockProps {
  hours24: number;
  minutes: number;
  seconds: number;
  milliseconds: number;
  showSeconds: boolean;
  smooth: boolean;
  isPrimary?: boolean;
  ariaLabel: string;
}

const HOUR_TICKS = Array.from({ length: 12 }, (_, idx) => idx);

export function AnalogClock({
  hours24,
  minutes,
  seconds,
  milliseconds,
  showSeconds,
  smooth,
  isPrimary = false,
  ariaLabel,
}: AnalogClockProps) {
  const { hourAngle, minuteAngle, secondAngle } = getAnalogHandAngles({
    hours24,
    minutes,
    seconds,
    milliseconds,
    smooth,
  });

  return (
    <div className="flex items-center justify-center py-1">
      <svg
        width="156"
        height="156"
        viewBox="0 0 160 160"
        role="img"
        aria-label={ariaLabel}
        className="h-[104px] w-[104px] select-none sm:h-[148px] sm:w-[148px]"
      >
        {/* Outer minimal ring */}
        <circle
          cx="80"
          cy="80"
          r="75"
          fill="#ffffff"
          stroke={isPrimary ? "#17171c" : "#d9d9dd"}
          strokeWidth="1.25"
        />

        {/* 12 hour markers */}
        {HOUR_TICKS.map((tick) => {
          const isQuarter = tick % 3 === 0;
          return (
            <line
              key={tick}
              x1="80"
              y1={isQuarter ? "10" : "12"}
              x2="80"
              y2={isQuarter ? "18" : "16"}
              stroke={isQuarter ? "#212121" : "#93939f"}
              strokeWidth={isQuarter ? "1.5" : "1"}
              strokeLinecap="round"
              transform={`rotate(${tick * 30} 80 80)`}
            />
          );
        })}

        {/* Hour hand */}
        <line
          x1="80"
          y1="80"
          x2="80"
          y2="42"
          stroke="#17171c"
          strokeWidth="2.25"
          strokeLinecap="round"
          transform={`rotate(${hourAngle} 80 80)`}
        />

        {/* Minute hand */}
        <line
          x1="80"
          y1="80"
          x2="80"
          y2="25"
          stroke="#212121"
          strokeWidth="1.5"
          strokeLinecap="round"
          transform={`rotate(${minuteAngle} 80 80)`}
        />

        {/* Second hand (smoothly fades in/out when toggled) */}
        <g
          transform={`rotate(${secondAngle} 80 80)`}
          className={`transition-opacity duration-200 ${
            showSeconds ? "opacity-100" : "opacity-0"
          }`}
        >
          <line
            x1="80"
            y1="92"
            x2="80"
            y2="19"
            stroke="#ff7759"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </g>

        {/* Center pivot */}
        <circle cx="80" cy="80" r="2.75" fill="#17171c" />
        <circle
          cx="80"
          cy="80"
          r="1.25"
          fill="#ff7759"
          className={`transition-opacity duration-200 ${
            showSeconds ? "opacity-100" : "opacity-0"
          }`}
        />
      </svg>
    </div>
  );
}
