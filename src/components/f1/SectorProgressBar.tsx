"use client";

interface SectorProgressBarProps {
  label: string;
  currentText: string;
  percent: number;
  barClass: string;
  leftMeta: string;
  rightMeta: string;
}

export function SectorProgressBar({ label, currentText, percent, barClass, leftMeta, rightMeta }: SectorProgressBarProps) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs sm:text-sm mb-1.5">
        <span className="font-bold uppercase tracking-wider text-slate-200">{label}</span>
        <span className="font-[family-name:var(--font-mono)] tabular-nums font-bold">
          {currentText} <span className="ml-1.5 px-1.5 py-0.5 text-[11px] bg-white/10 text-white">{Math.round(percent)}%</span>
        </span>
      </div>
      <div className="w-full h-3.5 bg-[#15151E] border border-[#2E2E3E] overflow-hidden">
        <div className={`h-full ${barClass} f1-stripes transition-all duration-500`} style={{ width: `${Math.min(100, Math.max(0, percent))}%` }} />
      </div>
      <div className="flex justify-between text-[11px] text-slate-400 mt-1 tabular-nums">
        <span>{leftMeta}</span>
        <span>{rightMeta}</span>
      </div>
    </div>
  );
}
