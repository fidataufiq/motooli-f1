"use client";

interface TelemetryGaugeProps {
  percent: number;
  colorHex: string;
}

export function TelemetryGauge({ percent, colorHex }: TelemetryGaugeProps) {
  const clamped = Math.min(100, Math.max(0, percent));
  const circumference = 314.16;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative w-28 h-28 sm:w-32 sm:h-32 shrink-0 flex items-center justify-center">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="50" fill="none" stroke="#2E2E3E" strokeWidth="10" />
        <circle cx="60" cy="60" r="50" fill="none" stroke={colorHex} strokeWidth="10" strokeDasharray={circumference} strokeDashoffset={offset.toFixed(2)} className="transition-all duration-500" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-[family-name:var(--font-mono)] text-2xl sm:text-3xl font-bold tabular-nums tracking-tight">{Math.round(percent)}%</span>
        <span className="text-[10px] uppercase tracking-widest font-bold text-slate-400">USED</span>
      </div>
    </div>
  );
}
