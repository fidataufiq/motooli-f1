"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Copy, Check, Download, Save, RotateCcw } from "lucide-react";
import { PRESETS, formatDateID, formatNumberID, toISODate } from "@/lib/oil-metrics";
import type { MotorcycleRecord, OilLogRecord, OilMetrics, PresetKey } from "@/types/oil";

interface SettingsTabProps {
  motor: MotorcycleRecord;
  metrics: OilMetrics;
  logs: OilLogRecord[];
  onChangeMotor: (next: MotorcycleRecord, immediate?: boolean) => void;
}

export function SettingsTab({ motor, metrics, logs, onChangeMotor }: SettingsTabProps) {
  const [draft, setDraft] = useState<MotorcycleRecord>(motor);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmResetOdo, setConfirmResetOdo] = useState(false);

  const hasChanges =
    draft.bike_name !== motor.bike_name ||
    draft.preset !== motor.preset ||
    draft.last_date !== motor.last_date ||
    draft.start_odo !== motor.start_odo ||
    draft.current_odo !== motor.current_odo ||
    draft.target_km !== motor.target_km ||
    draft.target_days !== motor.target_days ||
    draft.daily_km !== motor.daily_km;

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const cleaned: MotorcycleRecord = {
      ...draft,
      bike_name: draft.bike_name.trim() || "Motor Saya",
      target_km: Math.max(500, Number(draft.target_km) || 2000),
      target_days: Math.max(14, Number(draft.target_days) || 60),
      start_odo: Math.max(0, Number(draft.start_odo) || 0),
      current_odo: Math.max(Number(draft.start_odo) || 0, Number(draft.current_odo) || 0),
      daily_km: Math.max(1, Number(draft.daily_km) || 30),
    };
    onChangeMotor(cleaned, true);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2200);
  }

  function handlePresetSelect(key: PresetKey) {
    setDraft((prev) => ({
      ...prev,
      preset: key,
      target_km: key === "custom" ? prev.target_km : PRESETS[key].km,
      target_days: key === "custom" ? prev.target_days : PRESETS[key].days,
    }));
  }

  function handleResetCycleOnly() {
    const today = toISODate(new Date());
    const next: MotorcycleRecord = {
      ...draft,
      last_date: today,
      start_odo: draft.current_odo,
    };
    setDraft(next);
    onChangeMotor(next, true);
    setConfirmResetOdo(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2200);
  }

  async function handleCopySummary() {
    const estText = metrics.estDaysLeft === 0 ? "Hari ini" : formatDateID(metrics.estDate);
    const summary = `${motor.bike_name} | Odo: ${formatNumberID(motor.current_odo)} km | Terpakai: ${Math.round(metrics.overallPct)}% | Estimasi ganti oli: ${estText} (sisa ${formatNumberID(metrics.kmRemaining)} km)`;

    try {
      await navigator.clipboard.writeText(summary);
    } catch {
      const el = document.createElement("textarea");
      el.value = summary;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleExportCSV() {
    const header = ["Tanggal", "Odometer (km)", "Jarak Siklus (km)", "Catatan"];
    const rows = logs.map((l) => [l.service_date, String(l.odo_km), String(l.used_km), `"${(l.note || "").replace(/"/g, '""')}"`]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `riwayat-oli-${motor.bike_name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="space-y-8">
      <div className="border-b border-white/[0.08] pb-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#DC0700]">Vehicle Setup</p>
        <h2 className="text-2xl font-bold uppercase tracking-tight mt-0.5">Pengaturan</h2>
        <p className="text-sm text-zinc-400 mt-1">Semua perubahan di bawah langsung tersimpan ke akun &amp; database kamu.</p>
      </div>

      {/* Form Profil Motor & Interval */}
      <form onSubmit={handleSave} className="space-y-6">
        <div className="space-y-3">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-400">Preset Tipe Motor / Oli</span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {(Object.keys(PRESETS) as PresetKey[]).map((key) => {
              const active = draft.preset === key;
              return (
                <motion.button
                  key={key}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handlePresetSelect(key)}
                  className={`p-3.5 rounded-xl text-left transition cursor-pointer ${active ? "bg-[#DC0700] text-white" : "bg-white/[0.04] text-zinc-400 hover:bg-white/[0.08] hover:text-white"}`}
                >
                  <span className="block text-xs font-bold uppercase tracking-wider">{key}</span>
                  <span className="block text-[11px] opacity-80 mt-0.5 tabular-nums">{key === "custom" ? "Atur manual" : `${formatNumberID(PRESETS[key].km)} km · ${PRESETS[key].days} hr`}</span>
                </motion.button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-400">Nama motor &amp; merek oli</span>
            <input type="text" value={draft.bike_name} onChange={(e) => setDraft({ ...draft, bike_name: e.target.value })} placeholder="Contoh: Vario 160 • SPX2" className="w-full px-4 py-3 text-sm text-white lux-input" />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-400">Tanggal ganti oli terakhir</span>
            <input type="date" value={draft.last_date} onChange={(e) => setDraft({ ...draft, last_date: e.target.value })} className="w-full px-4 py-3 text-sm text-white lux-input" />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-400">Odometer saat ganti (km)</span>
            <input type="number" min={0} value={draft.start_odo} onChange={(e) => setDraft({ ...draft, start_odo: Number(e.target.value) || 0 })} className="w-full px-4 py-3 text-sm text-white tabular-nums lux-input" />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-400">Odometer sekarang (km)</span>
            <input type="number" min={0} value={draft.current_odo} onChange={(e) => setDraft({ ...draft, current_odo: Number(e.target.value) || 0 })} className="w-full px-4 py-3 text-sm text-white tabular-nums lux-input" />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-400">Target ganti tiap (km)</span>
            <input
              type="number"
              min={500}
              step={100}
              value={draft.target_km}
              onChange={(e) => setDraft({ ...draft, preset: "custom", target_km: Number(e.target.value) || 500 })}
              className="w-full px-4 py-3 text-sm text-white tabular-nums lux-input"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-400">Target maksimal (hari)</span>
            <input
              type="number"
              min={14}
              step={1}
              value={draft.target_days}
              onChange={(e) => setDraft({ ...draft, preset: "custom", target_days: Number(e.target.value) || 14 })}
              className="w-full px-4 py-3 text-sm text-white tabular-nums lux-input"
            />
          </label>
        </div>

        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-zinc-400">Asumsi pemakaian harian (untuk proyeksi)</span>
            <span className="font-[family-name:var(--font-mono)] font-bold text-white tabular-nums">{draft.daily_km} km/hari</span>
          </div>
          <input type="range" min={5} max={150} value={draft.daily_km} onChange={(e) => setDraft({ ...draft, daily_km: Number(e.target.value) })} className="w-full accent-[#DC0700]" />
          <div className="flex justify-between text-[11px] text-zinc-500">
            <span>5 km (Santai)</span>
            <button type="button" onClick={() => setDraft({ ...draft, daily_km: metrics.autoDailyKm })} className="text-zinc-300 hover:text-white underline cursor-pointer">
              Hitung otomatis ({metrics.autoDailyKm} km/hr)
            </button>
            <span>150 km (Intensif)</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <span className="text-xs text-zinc-400">
            {savedNotice ? (
              <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
                <Check className="w-4 h-4" /> Perubahan tersimpan ke database
              </span>
            ) : hasChanges ? (
              "Ada perubahan yang belum disimpan"
            ) : (
              "Data sudah sinkron dengan database"
            )}
          </span>
          <motion.button
            type="submit"
            whileTap={{ scale: 0.96 }}
            disabled={!hasChanges && !savedNotice}
            className="px-5 py-3 rounded-xl bg-[#DC0700] hover:bg-[#ef0a00] disabled:opacity-40 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition cursor-pointer"
          >
            <Save className="w-4 h-4" /> Simpan Perubahan
          </motion.button>
        </div>
      </form>

      {/* Utilitas Data */}
      <div className="border-t border-white/[0.08] pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">Backup &amp; Bagikan</h3>
          <p className="text-xs text-zinc-400 mt-0.5">Salin ringkasan jadwal ke WhatsApp atau unduh {logs.length} catatan riwayat ke CSV.</p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <motion.button type="button" whileTap={{ scale: 0.96 }} onClick={handleCopySummary} className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/[0.06] hover:bg-white/[0.11] flex items-center gap-1.5 cursor-pointer">
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            {copied ? "Tersalin" : "Salin Ringkasan"}
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={handleExportCSV}
            disabled={logs.length === 0}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/[0.06] hover:bg-white/[0.11] disabled:opacity-35 flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export CSV
          </motion.button>
        </div>
      </div>

      {/* Reset Siklus Tanpa Menambah Riwayat */}
      <div className="border-t border-white/[0.08] pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-200">Mulai Ulang Hitungan (0%)</h3>
          <p className="text-xs text-zinc-400 mt-0.5">Gunakan jika salah input tanggal/odo awal dan ingin mulai dari 0% tanpa mencatat ke Riwayat.</p>
        </div>
        {confirmResetOdo ? (
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={() => setConfirmResetOdo(false)} className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/[0.06] cursor-pointer">
              Batal
            </button>
            <motion.button type="button" whileTap={{ scale: 0.96 }} onClick={handleResetCycleOnly} className="px-4 py-2 rounded-xl text-xs font-bold uppercase bg-[#DC0700] text-white cursor-pointer">
              Ya, Reset 0%
            </motion.button>
          </div>
        ) : (
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => setConfirmResetOdo(true)}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/[0.06] hover:bg-[#DC0700]/20 hover:text-[#FF6961] flex items-center gap-1.5 cursor-pointer shrink-0 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset ke 0%
          </motion.button>
        )}
      </div>
    </section>
  );
}
