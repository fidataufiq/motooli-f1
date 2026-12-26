"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine } from "recharts";
import { addDays, formatDateID, formatNumberID } from "@/lib/oil-metrics";
import type { MotorcycleRecord, OilMetrics } from "@/types/oil";

interface OilChartsProps {
  motor: MotorcycleRecord;
  metrics: OilMetrics;
}

type ChartUnit = "percent" | "km";

interface ChartPoint {
  label: string;
  isCurrent: boolean;
  aktual: number | null;
  proyeksi: number | null;
  aktualKm: number | null;
  proyeksiKm: number | null;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    dataKey?: string;
    value?: number;
  }>;
  label?: string;
  unit: ChartUnit;
  accentHex: string;
}

function TelemetryTooltip({ active, payload, label, unit, accentHex }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const actualItem = payload.find((p) => p.value != null && String(p.dataKey).startsWith("aktual"));
  const projItem = payload.find((p) => p.value != null && String(p.dataKey).startsWith("proyeksi"));
  const mainItem = actualItem ?? projItem;

  if (!mainItem || mainItem.value == null) return null;

  const isActual = Boolean(actualItem);
  const formatted = unit === "percent" ? `${Math.round(mainItem.value)}%` : `${formatNumberID(mainItem.value)} km`;

  return (
    <div className="bg-black/95 px-3 py-2 rounded border border-white/15 shadow-2xl">
      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-500">{label}</p>
      <div className="flex items-center gap-2 mt-0.5">
        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: isActual ? accentHex : "#FFFFFF" }} />
        <span className="font-[family-name:var(--font-mono)] text-sm font-bold text-white tabular-nums">{formatted}</span>
      </div>
    </div>
  );
}

function ShiftLightBar({ percent, segments = 20 }: { percent: number; segments?: number }) {
  const activeCount = Math.round((Math.min(100, Math.max(0, percent)) / 100) * segments);

  return (
    <div className="flex items-center gap-1" role="progressbar" aria-valuenow={Math.round(percent)} aria-valuemin={0} aria-valuemax={100}>
      {Array.from({ length: segments }).map((_, idx) => {
        const isOn = idx < activeCount;
        const ratio = (idx + 1) / segments;
        const segColor = ratio >= 0.85 ? "#DC0700" : ratio >= 0.65 ? "#F59E0B" : "#22C55E";

        return (
          <motion.span
            key={idx}
            initial={{ opacity: 0.12, scaleY: 0.7 }}
            animate={{ opacity: isOn ? 1 : 0.14, scaleY: isOn ? 1 : 0.85 }}
            transition={{ duration: 0.22, delay: isOn ? idx * 0.02 : 0 }}
            className="h-4 flex-1 rounded-[1px]"
            style={{ backgroundColor: isOn ? segColor : "#FFFFFF" }}
          />
        );
      })}
    </div>
  );
}

export function OilCharts({ motor, metrics }: OilChartsProps) {
  const [unit, setUnit] = useState<ChartUnit>("percent");

  const accentHex = metrics.overallPct >= 90 ? "#DC0700" : metrics.overallPct >= 70 ? "#F59E0B" : "#22C55E";

  const totalDays = Math.max(7, metrics.daysUsed + metrics.estDaysLeft);
  const daySet = new Set<number>([0, metrics.daysUsed, totalDays]);
  for (let i = 1; i < 6; i++) {
    daySet.add(Math.round((totalDays / 6) * i));
  }
  const sortedDays = Array.from(daySet).sort((a, b) => a - b);
  const currentPct = Number(Math.min(115, metrics.overallPct).toFixed(1));

  const lineData: ChartPoint[] = sortedDays.map((dayOffset) => {
    const isCurrent = dayOffset === metrics.daysUsed;
    const label = dayOffset === 0 ? "START" : isCurrent ? "NOW" : formatDateID(addDays(motor.last_date, dayOffset));

    if (dayOffset <= metrics.daysUsed) {
      const ratio = metrics.daysUsed > 0 ? dayOffset / metrics.daysUsed : 0;
      const pctVal = isCurrent ? currentPct : Number((currentPct * ratio).toFixed(1));
      const kmVal = Math.round(motor.start_odo + metrics.kmUsed * ratio);
      return {
        label,
        isCurrent,
        aktual: pctVal,
        proyeksi: isCurrent ? pctVal : null,
        aktualKm: kmVal,
        proyeksiKm: isCurrent ? kmVal : null,
      };
    }

    const extraDays = dayOffset - metrics.daysUsed;
    const futureKmUsed = metrics.kmUsed + extraDays * metrics.dailyKm;
    const futureKmPct = (futureKmUsed / metrics.targetKm) * 100;
    const futureTimePct = ((metrics.daysUsed + extraDays) / metrics.targetDays) * 100;
    const projPct = Number(Math.min(115, Math.max(futureKmPct, futureTimePct)).toFixed(1));
    const projKm = Math.round(Math.min(motor.start_odo + metrics.targetKm * 1.1, motor.start_odo + futureKmUsed));

    return {
      label,
      isCurrent: false,
      aktual: null,
      proyeksi: projPct,
      aktualKm: null,
      proyeksiKm: projKm,
    };
  });

  const targetOdo = motor.start_odo + metrics.targetKm;
  const actualKey = unit === "percent" ? "aktual" : "aktualKm";
  const projKey = unit === "percent" ? "proyeksi" : "proyeksiKm";

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pt-4">
      {/* Open Pitch-Black Telemetry Chart (no card wrapper, no nested boxes) */}
      <div className="lg:col-span-7 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#DC0700]">Telemetry Trace</p>
            <h3 className="text-xl font-bold uppercase tracking-tight text-white mt-0.5">Degradasi &amp; Proyeksi Oli</h3>
          </div>

          <div className="flex items-center gap-4 text-[11px] font-bold uppercase tracking-[0.16em]">
            {(
              [
                { key: "percent", label: "% Wear" },
                { key: "km", label: "Odo KM" },
              ] as const
            ).map((item) => (
              <button key={item.key} type="button" onClick={() => setUnit(item.key)} className={`relative pb-1 transition-colors cursor-pointer ${unit === item.key ? "text-white" : "text-zinc-500 hover:text-zinc-300"}`}>
                {item.label}
                {unit === item.key && <motion.span layoutId="chart-unit-underline" transition={{ type: "spring", stiffness: 420, damping: 32 }} className="absolute inset-x-0 -bottom-[13px] h-[2px] bg-[#DC0700]" />}
              </button>
            ))}
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={lineData} margin={{ top: 14, right: 8, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="actualGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={accentHex} stopOpacity={0.32} />
                  <stop offset="100%" stopColor={accentHex} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="projGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.08} />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="label" tick={{ fill: "#71717A", fontSize: 10, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} dy={8} />
              <YAxis
                domain={unit === "percent" ? [0, 114] : [motor.start_odo, Math.round(targetOdo * 1.05)]}
                tickFormatter={(v) => (unit === "percent" ? `${v}%` : `${(v / 1000).toFixed(1)}k`)}
                tick={{ fill: "#71717A", fontSize: 10, fontFamily: "var(--font-mono)" }}
                axisLine={false}
                tickLine={false}
                width={46}
              />
              <Tooltip cursor={{ stroke: "rgba(220,7,0,0.55)", strokeWidth: 1 }} content={<TelemetryTooltip unit={unit} accentHex={accentHex} />} />
              <ReferenceLine
                y={unit === "percent" ? 100 : targetOdo}
                stroke="#DC0700"
                strokeWidth={1.25}
                strokeDasharray="4 4"
                label={{
                  value: "REDLINE",
                  fill: "#DC0700",
                  fontSize: 9,
                  fontWeight: 700,
                  position: "insideTopRight",
                }}
              />
              <Area
                type="linear"
                dataKey={actualKey}
                stroke={accentHex}
                strokeWidth={2.5}
                fill="url(#actualGradient)"
                animationDuration={700}
                dot={(props: { cx?: number; cy?: number; payload?: ChartPoint; index?: number }) => {
                  if (!props.payload?.isCurrent || props.cx == null || props.cy == null) {
                    return <g key={`empty-${props.index}`} />;
                  }
                  return (
                    <g key={`halo-${props.index}`}>
                      <circle cx={props.cx} cy={props.cy} r={10} fill={accentHex} fillOpacity={0.22} />
                      <circle cx={props.cx} cy={props.cy} r={4} fill={accentHex} stroke="#060608" strokeWidth={2} />
                    </g>
                  );
                }}
                activeDot={{ r: 5, fill: accentHex, stroke: "#060608", strokeWidth: 2 }}
              />
              <Area
                type="linear"
                dataKey={projKey}
                stroke="#FFFFFF"
                strokeOpacity={0.65}
                strokeWidth={1.5}
                strokeDasharray="5 4"
                fill="url(#projGradient)"
                connectNulls
                animationDuration={850}
                dot={false}
                activeDot={{ r: 4, fill: "#FFFFFF", stroke: "#060608", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="flex items-center gap-5 text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-500">
          <span className="flex items-center gap-2">
            <span className="w-3 h-[2px]" style={{ backgroundColor: accentHex }} />
            Aktual
          </span>
          <span className="flex items-center gap-2">
            <span className="w-3 h-[2px] border-t border-dashed border-zinc-400" />
            Proyeksi
          </span>
        </div>
      </div>

      {/* Open Shift-Light Gauges (no boxes, pure black) */}
      <div className="lg:col-span-5 space-y-8">
        <div className="border-b border-white/[0.08] pb-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#DC0700]">Wear Cluster</p>
          <h3 className="text-xl font-bold uppercase tracking-tight text-white mt-0.5">Kapasitas Oli</h3>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-zinc-300">Jarak Tempuh</span>
            <span className="font-[family-name:var(--font-mono)] text-3xl font-bold tabular-nums" style={{ color: accentHex }}>
              {Math.round(metrics.kmPct)}%
            </span>
          </div>
          <ShiftLightBar percent={metrics.kmPct} />
          <div className="flex justify-between text-[11px] font-[family-name:var(--font-mono)] text-zinc-500 tabular-nums">
            <span>
              {formatNumberID(metrics.kmUsed)} / {formatNumberID(metrics.targetKm)} km
            </span>
            <span>Sisa {formatNumberID(metrics.kmRemaining)} km</span>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-zinc-300">Durasi Pakai</span>
            <span className="font-[family-name:var(--font-mono)] text-3xl font-bold tabular-nums text-white">{Math.round(metrics.daysPct)}%</span>
          </div>
          <ShiftLightBar percent={metrics.daysPct} />
          <div className="flex justify-between text-[11px] font-[family-name:var(--font-mono)] text-zinc-500 tabular-nums">
            <span>
              {metrics.daysUsed} / {metrics.targetDays} hari
            </span>
            <span>Sisa {metrics.daysRemainingByTime} hari</span>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-zinc-500">
          <span>Penentu tercepat</span>
          <span className="font-[family-name:var(--font-mono)] font-bold text-white">{metrics.limitingFactor}</span>
        </div>
      </div>
    </section>
  );
}
