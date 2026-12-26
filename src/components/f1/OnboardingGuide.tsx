"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Bike, Calendar, Gauge, X } from "lucide-react";
import { PRESETS, toISODate } from "@/lib/oil-metrics";
import type { MotorcycleRecord, PresetKey } from "@/types/oil";

interface OnboardingGuideProps {
  motor: MotorcycleRecord;
  onComplete: (updated: MotorcycleRecord) => void;
  onClose?: () => void;
}

export function OnboardingGuide({ motor, onComplete, onClose }: OnboardingGuideProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [bikeName, setBikeName] = useState(motor.bike_name);
  const [preset, setPreset] = useState<PresetKey>(motor.preset);
  const [lastDate, setLastDate] = useState(motor.last_date || toISODate(new Date()));
  const [startOdo, setStartOdo] = useState(motor.start_odo);
  const [currentOdo, setCurrentOdo] = useState(motor.current_odo);

  const selectedPreset = PRESETS[preset];

  function handleFinish() {
    onComplete({
      ...motor,
      bike_name: bikeName.trim() || "Motor Saya",
      preset,
      target_km: preset === "custom" ? motor.target_km : selectedPreset.km,
      target_days: preset === "custom" ? motor.target_days : selectedPreset.days,
      last_date: lastDate,
      start_odo: startOdo,
      current_odo: Math.max(startOdo, currentOdo),
    });
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-lg bg-[#18181C] border border-[#27272E] rounded-t-2xl sm:rounded-2xl p-6 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#E10600]">Langkah {step} dari 3</p>
            <h2 className="text-xl font-bold mt-0.5">
              {step === 1 && "Motor apa yang kamu pakai?"}
              {step === 2 && "Kapan terakhir ganti oli?"}
              {step === 3 && "Angka kilometer sekarang?"}
            </h2>
          </div>
          {onClose && (
            <button type="button" onClick={onClose} aria-label="Tutup panduan" className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Step Indicator */}
        <div className="flex gap-2">
          {[1, 2, 3].map((n) => (
            <div key={n} className={`h-1.5 flex-1 rounded-full transition-colors ${n <= step ? "bg-[#E10600]" : "bg-[#27272E]"}`} />
          ))}
        </div>

        {/* Step Content */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#202026] text-xs text-zinc-300">
              <Bike className="w-4 h-4 text-[#E10600] shrink-0 mt-0.5" />
              <p>Pilih jenis motor/oli supaya batas kilometer & hari terisi otomatis.</p>
            </div>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-zinc-300">Nama motor & oli (bebas)</span>
              <input
                type="text"
                value={bikeName}
                onChange={(e) => setBikeName(e.target.value)}
                placeholder="Contoh: Vario 160 • SPX2"
                className="w-full px-4 py-3 rounded-xl bg-[#0F0F12] border border-[#27272E] text-sm focus:outline-none focus:border-zinc-400"
              />
            </label>
            <div className="space-y-2">
              <span className="text-xs font-semibold text-zinc-300">Pilih tipe pemakaian</span>
              <div className="grid grid-cols-1 gap-2">
                {(["matic", "bebek", "synthetic"] as PresetKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPreset(key)}
                    className={`w-full p-3.5 rounded-xl border text-left flex items-center justify-between transition cursor-pointer ${
                      preset === key ? "border-[#E10600] bg-[#E10600]/10 text-white" : "border-[#27272E] bg-[#0F0F12] text-zinc-300 hover:border-zinc-500"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold">{PRESETS[key].label}</p>
                      <p className="text-xs text-zinc-400">
                        Setiap {PRESETS[key].km.toLocaleString("id-ID")} km atau {PRESETS[key].days} hari
                      </p>
                    </div>
                    {preset === key && <Check className="w-4 h-4 text-[#E10600]" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#202026] text-xs text-zinc-300">
              <Calendar className="w-4 h-4 text-[#E10600] shrink-0 mt-0.5" />
              <p>Kalau lupa tanggal persisnya, boleh isi kira-kira saja. Bisa diubah lagi kapan saja.</p>
            </div>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-zinc-300">Tanggal terakhir ganti oli</span>
              <input type="date" value={lastDate} onChange={(e) => setLastDate(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-[#0F0F12] border border-[#27272E] text-sm focus:outline-none focus:border-zinc-400" />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-zinc-300">Angka odometer waktu ganti oli (km)</span>
              <input
                type="number"
                min={0}
                value={startOdo}
                onChange={(e) => setStartOdo(Number(e.target.value) || 0)}
                className="w-full px-4 py-3 rounded-xl bg-[#0F0F12] border border-[#27272E] text-sm tabular-nums focus:outline-none focus:border-zinc-400"
              />
              <p className="text-[11px] text-zinc-500">Contoh: 14500 (tanpa titik atau koma)</p>
            </label>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#202026] text-xs text-zinc-300">
              <Gauge className="w-4 h-4 text-[#E10600] shrink-0 mt-0.5" />
              <p>Lihat angka total kilometer di speedometer motor kamu hari ini. Aplikasi akan langsung menghitung kapan jadwal ganti berikutnya.</p>
            </div>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-zinc-300">Angka odometer sekarang (km)</span>
              <input
                type="number"
                min={startOdo}
                value={currentOdo}
                onChange={(e) => setCurrentOdo(Number(e.target.value) || 0)}
                className="w-full px-4 py-3 rounded-xl bg-[#0F0F12] border border-[#27272E] text-base font-semibold tabular-nums focus:outline-none focus:border-zinc-400"
              />
              <p className="text-[11px] text-zinc-500">
                Sudah terpakai: <strong className="text-zinc-200 tabular-nums">{Math.max(0, currentOdo - startOdo).toLocaleString("id-ID")} km</strong> sejak ganti oli terakhir.
              </p>
            </label>
          </div>
        )}

        {/* Footer Buttons */}
        <div className="flex items-center justify-between gap-3 pt-2">
          {step > 1 ? (
            <button type="button" onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)} className="px-4 py-3 rounded-xl border border-[#27272E] text-sm font-semibold text-zinc-300 hover:text-white flex items-center gap-1.5 cursor-pointer">
              <ArrowLeft className="w-4 h-4" /> Kembali
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button type="button" onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3)} className="px-5 py-3 rounded-xl bg-[#E10600] hover:bg-[#c80500] text-white text-sm font-semibold flex items-center gap-1.5 cursor-pointer">
              Lanjut <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button type="button" onClick={handleFinish} className="px-5 py-3 rounded-xl bg-[#E10600] hover:bg-[#c80500] text-white text-sm font-semibold flex items-center gap-1.5 cursor-pointer">
              <Check className="w-4 h-4" /> Simpan & Lihat Hasil
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
