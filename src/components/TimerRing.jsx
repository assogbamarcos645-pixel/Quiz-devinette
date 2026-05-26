/**
 * TimerRing.jsx — Timer circulaire SVG animé
 */
export function TimerRing({ timeLeft, maxTime }) {
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const progress = timeLeft / maxTime;
  const offset = circumference * (1 - progress);

  const color =
    progress > 0.5 ? "#22c55e"
    : progress > 0.25 ? "#f59e0b"
    : "#ef4444";

  return (
    <div className="relative flex items-center justify-center w-20 h-20">
      <svg className="absolute inset-0 -rotate-90" width="80" height="80" viewBox="0 0 80 80">
        {/* Track */}
        <circle
          cx="40" cy="40" r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.15)"
          strokeWidth="6"
        />
        {/* Progress */}
        <circle
          cx="40" cy="40" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.5s linear, stroke 0.5s" }}
        />
      </svg>
      {/* Number */}
      <span
        className="font-display text-2xl z-10"
        style={{ color, transition: "color 0.5s" }}
      >
        {timeLeft}
      </span>
    </div>
  );
}
