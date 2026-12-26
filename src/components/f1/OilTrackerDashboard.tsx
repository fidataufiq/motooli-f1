"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { Home, LineChart, History, Settings, Plus, RefreshCw, LogOut, HelpCircle, X, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { computeOilMetrics, formatDateID, formatNumberID, toISODate } from "@/lib/oil-metrics";
import type { MotorcycleRecord, OilLogRecord } from "@/types/oil";
import { MotoOliLogo } from "./MotoOliLogo";
import { DriverAvatar } from "./DriverAvatar";
import { AboutModal } from "./AboutModal";
import { OilCharts } from "./OilCharts";
import { OnboardingGuide } from "./OnboardingGuide";
import { SettingsTab } from "./SettingsTab";

interface OilTrackerDashboardProps {
  userEmail: string;
  initialMotor: MotorcycleRecord;
  initialLogs: OilLogRecord[];
}

type TabKey = "overview" | "charts" | "history" | "settings";

export function OilTrackerDashboard({ userEmail, initialMotor, initialLogs }: OilTrackerDashboardProps) {
  const router = useRouter();
  const supabase = createClient();
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [motor, setMotor] = useState<MotorcycleRecord>(initialMotor);
  const [logs, setLogs] = useState<OilLogRecord[]>(initialLogs);
  const [isSaving, setIsSaving] = useState(false);

  const isLikelyNewUser = initialLogs.length === 0 && initialMotor.start_odo === initialMotor.current_odo;
  const [showGuide, setShowGuide] = useState(isLikelyNewUser);
  const [showAbout, setShowAbout] = useState(false);

  const [showResetModal, setShowResetModal] = useState(false);
  const [modalDate, setModalDate] = useState(toISODate(new Date()));
  const [modalOdo, setModalOdo] = useState(initialMotor.current_odo);
  const [modalNote, setModalNote] = useState("");

  const [showOdoModal, setShowOdoModal] = useState(false);
  const [odoInput, setOdoInput] = useState(initialMotor.current_odo);

  const metrics = computeOilMetrics(motor);

  const status =
    metrics.overallPct >= 90
      ? { hex: "#DC0700", pill: "bg-[#DC0700]/20 text-[#FF5A52]", label: "Waktunya ganti oli" }
      : metrics.overallPct >= 70
        ? { hex: "#F59E0B", pill: "bg-amber-500/20 text-amber-400", label: "Persiapan ganti" }
        : { hex: "#22C55E", pill: "bg-emerald-500/18 text-emerald-400", label: "Kondisi optimal" };

  const ringCircumference = 2 * Math.PI * 52;
  const clampedPct = Math.min(100, Math.max(0, metrics.overallPct));
  const ringOffset = ringCircumference - (clampedPct / 100) * ringCircumference;

  function persistMotor(next: MotorcycleRecord, immediate = false) {
    setMotor(next);
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);

    const runSave = async () => {
      setIsSaving(true);
      await supabase
        .from("motorcycles")
        .update({
          bike_name: next.bike_name,
          preset: next.preset,
          last_date: next.last_date,
          start_odo: next.start_odo,
          current_odo: next.current_odo,
          target_km: next.target_km,
          target_days: next.target_days,
          daily_km: next.daily_km,
          updated_at: new Date().toISOString(),
        })
        .eq("id", next.id);
      setIsSaving(false);
    };

    if (immediate) void runSave();
    else saveTimerRef.current = setTimeout(() => void runSave(), 450);
  }

  async function handleConfirmReset() {
    setIsSaving(true);
    const usedKm = Math.max(0, modalOdo - motor.start_odo);
    const note = modalNote.trim() || "Ganti Oli Rutin";

    const { data: newLog } = await supabase
      .from("oil_logs")
      .insert({
        motorcycle_id: motor.id,
        user_id: motor.user_id,
        service_date: modalDate,
        odo_km: modalOdo,
        used_km: usedKm,
        note,
      })
      .select()
      .single();

    if (newLog) setLogs((prev) => [newLog as OilLogRecord, ...prev]);

    persistMotor({ ...motor, last_date: modalDate, start_odo: modalOdo, current_odo: modalOdo }, true);
    setShowResetModal(false);
    setIsSaving(false);
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const navItems: { key: TabKey; label: string; icon: typeof Home }[] = [
    { key: "overview", label: "Ringkasan", icon: Home },
    { key: "charts", label: "Grafik", icon: LineChart },
    { key: "history", label: "Riwayat", icon: History },
    { key: "settings", label: "Pengaturan", icon: Settings },
  ];

  return (
    <div className="min-h-screen pb-24 md:pb-12">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#060608]/85 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <MotoOliLogo className="w-8 h-8" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-[0.06em] uppercase italic">
                  Moto<span className="text-[#DC0700]">Oli</span>
                </span>
                <AnimatePresence>
                  {isSaving && (
                    <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-[10px] uppercase tracking-widest text-zinc-400">
                      Syncing
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
              <p className="text-[11px] text-zinc-400 truncate max-w-[140px] sm:max-w-xs">{motor.bike_name}</p>
            </div>
          </div>

          {/* Desktop Tabs */}
          <nav className="hidden md:flex items-center gap-0.5 p-1 rounded-full bg-white/[0.04]">
            {navItems.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`relative z-10 px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer ${
                  activeTab === key ? "text-white" : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {activeTab === key && <motion.span layoutId="desktop-nav-pill" transition={{ type: "spring", stiffness: 400, damping: 34 }} className="absolute inset-0 -z-10 rounded-full bg-[#DC0700]" />}
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </nav>

          {/* Header Actions incl. ! Info Button */}
          <div className="flex items-center gap-1.5 shrink-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => setShowAbout(true)}
              aria-label="Tentang & Proyek Lainnya"
              title="Tentang & Proyek Lainnya"
              className="w-8 h-8 rounded-full bg-white/[0.07] hover:bg-[#DC0700] text-white text-sm font-black flex items-center justify-center transition cursor-pointer"
            >
              !
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => setShowGuide(true)}
              aria-label="Panduan"
              className="w-8 h-8 rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.07] flex items-center justify-center transition cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={handleSignOut}
              aria-label="Keluar"
              className="w-8 h-8 rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.07] flex items-center justify-center transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <AnimatePresence mode="wait">
          <motion.div key={activeTab} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }} className="space-y-6">
            {activeTab === "overview" && (
              <>
                {/* Porsche Motorsport Hero */}
                <section className="lux-card sport-sweep p-6 sm:p-9 space-y-8 relative overflow-hidden">
                  <div className="pointer-events-none absolute -top-28 -right-20 w-80 h-80 rounded-full blur-3xl opacity-[0.18]" style={{ backgroundColor: status.hex }} />

                  <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-7">
                    <div className="space-y-4">
                      {/* Rider Avatar + Live Status */}
                      <div className="flex items-center gap-3.5">
                        <DriverAvatar statusHex={status.hex} size="lg" />
                        <div>
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${status.pill}`}>
                            <motion.span animate={{ opacity: [1, 0.35, 1] }} transition={{ duration: 1.8, repeat: Infinity }} className="w-1.5 h-1.5 rounded-full bg-current" />
                            {status.label}
                          </span>
                          <p className="text-xs text-zinc-400 mt-1">{userEmail}</p>
                        </div>
                      </div>

                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-500">Next Service Window</p>
                        <h1 className="text-4xl sm:text-6xl font-bold tracking-tight uppercase tabular-nums mt-1 leading-none">{metrics.estDaysLeft === 0 ? "Hari ini" : formatDateID(metrics.estDate)}</h1>
                        <p className="text-sm text-zinc-400 mt-2 tabular-nums">{metrics.estDaysLeft === 0 ? "Sudah melewati batas pemakaian." : `± ${metrics.estDaysLeft} hari lagi · tersisa ${formatNumberID(metrics.kmRemaining)} km`}</p>
                      </div>
                    </div>

                    {/* Tachometer Ring */}
                    <div className="relative w-36 h-36 sm:w-40 sm:h-40 shrink-0 flex items-center justify-center self-start sm:self-center">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                        <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="7" strokeDasharray="4 4" />
                        <motion.circle
                          cx="60"
                          cy="60"
                          r="52"
                          fill="none"
                          stroke={status.hex}
                          strokeWidth="7"
                          strokeLinecap="round"
                          strokeDasharray={ringCircumference}
                          initial={{ strokeDashoffset: ringCircumference }}
                          animate={{ strokeDashoffset: ringOffset }}
                          transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-4xl font-bold tabular-nums tracking-tight">{Math.round(metrics.overallPct)}%</span>
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.18em]">Wear</span>
                      </div>
                    </div>
                  </div>

                  {/* Sleek Dual Progress Bars */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2.5">
                      <div className="flex justify-between text-xs sm:text-sm">
                        <span className="text-zinc-300 font-semibold uppercase tracking-wider">Jarak tempuh</span>
                        <span className="tabular-nums text-zinc-400">
                          <strong className="text-white">{formatNumberID(metrics.kmUsed)}</strong> / {formatNumberID(metrics.targetKm)} km
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, metrics.kmPct)}%` }}
                          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: status.hex }}
                        />
                      </div>
                      <p className="text-[11px] text-zinc-500 tabular-nums">
                        {formatNumberID(motor.start_odo)} → {formatNumberID(motor.start_odo + metrics.targetKm)} km
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      <div className="flex justify-between text-xs sm:text-sm">
                        <span className="text-zinc-300 font-semibold uppercase tracking-wider">Waktu pakai</span>
                        <span className="tabular-nums text-zinc-400">
                          <strong className="text-white">{metrics.daysUsed}</strong> / {metrics.targetDays} hari
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, metrics.daysPct)}%` }} transition={{ duration: 0.85, delay: 0.1, ease: [0.22, 1, 0.36, 1] }} className="h-full rounded-full bg-zinc-200" />
                      </div>
                      <p className="text-[11px] text-zinc-500">
                        {formatDateID(motor.last_date)} → {formatDateID(metrics.maxTimeDate)}
                      </p>
                    </div>
                  </div>

                  {/* Primary Sport Actions */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        setOdoInput(motor.current_odo);
                        setShowOdoModal(true);
                      }}
                      className="w-full py-3.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <Plus className="w-4 h-4" /> Update KM
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        setModalDate(toISODate(new Date()));
                        setModalOdo(motor.current_odo);
                        setModalNote("");
                        setShowResetModal(true);
                      }}
                      className="w-full py-3.5 rounded-xl bg-[#DC0700] hover:bg-[#f00a00] text-white text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-red-950/50 transition cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4" /> Catat Ganti Oli
                    </motion.button>
                  </div>
                </section>

                {/* Open Telemetry Strip */}
                <section className="lux-card p-5 sm:p-6 grid grid-cols-2 sm:grid-cols-3 gap-6 items-center">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-500">Odometer</p>
                    <p className="text-2xl sm:text-3xl font-bold tabular-nums mt-0.5">
                      {formatNumberID(motor.current_odo)}
                      <span className="text-xs font-normal text-zinc-500 ml-1">km</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-500">Avg Daily</p>
                    <p className="text-2xl sm:text-3xl font-bold tabular-nums mt-0.5">
                      {metrics.dailyKm}
                      <span className="text-xs font-normal text-zinc-500 ml-1">km/hr</span>
                    </p>
                  </div>
                  <div className="col-span-2 sm:col-span-1 space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-500">Quick Add</p>
                    <div className="flex gap-2">
                      {[15, 50, 100].map((add) => (
                        <motion.button
                          key={add}
                          type="button"
                          whileTap={{ scale: 0.9 }}
                          onClick={() => persistMotor({ ...motor, current_odo: motor.current_odo + add }, true)}
                          className="flex-1 py-2 rounded-lg text-xs font-bold bg-white/[0.06] hover:bg-[#DC0700] transition cursor-pointer tabular-nums"
                        >
                          +{add}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </section>

                <OilCharts motor={motor} metrics={metrics} />
              </>
            )}

            {activeTab === "charts" && (
              <section className="space-y-5">
                <div>
                  <h2 className="text-2xl font-bold uppercase tracking-tight">Grafik &amp; Proyeksi</h2>
                  <p className="text-sm text-zinc-400 mt-1">Simulasikan jarak tempuh harianmu untuk melihat perubahan tanggal ganti oli.</p>
                </div>
                <div className="lux-card p-6 space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-zinc-300">Asumsi jarak per hari</span>
                    <span className="text-lg font-bold text-white tabular-nums">{motor.daily_km} km/hari</span>
                  </div>
                  <input type="range" min={5} max={150} value={motor.daily_km} onChange={(e) => persistMotor({ ...motor, daily_km: Number(e.target.value) })} className="w-full accent-[#DC0700]" />
                  <div className="flex justify-between text-xs text-zinc-500">
                    <span>5 km (Santai)</span>
                    <button type="button" onClick={() => persistMotor({ ...motor, daily_km: metrics.autoDailyKm }, true)} className="text-zinc-300 hover:text-white underline cursor-pointer">
                      Otomatis ({metrics.autoDailyKm} km/hr)
                    </button>
                    <span>150 km (Intensif)</span>
                  </div>
                </div>
                <OilCharts motor={motor} metrics={metrics} />
              </section>
            )}

            {activeTab === "history" && (
              <section className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-bold uppercase tracking-tight">Riwayat Servis</h2>
                    <p className="text-sm text-zinc-400 mt-1">{userEmail}</p>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      setModalDate(toISODate(new Date()));
                      setModalOdo(motor.current_odo);
                      setModalNote("");
                      setShowResetModal(true);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#DC0700] hover:bg-[#ef0a00] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" /> Catat Baru
                  </motion.button>
                </div>

                <div className="lux-card overflow-hidden">
                  {logs.length === 0 ? (
                    <div className="p-10 text-center space-y-2">
                      <p className="text-sm font-semibold text-zinc-200">Belum ada riwayat tersimpan</p>
                      <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                        Setelah kamu ganti oli nanti, tekan tombol <strong>Catat Baru</strong> agar siklus berikutnya tercatat rapi di sini.
                      </p>
                    </div>
                  ) : (
                    logs.map((log, i) => (
                      <motion.div key={log.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} className="p-5 flex items-center justify-between gap-4 hover:bg-white/[0.03] transition">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold">{formatDateID(log.service_date)}</p>
                            {i === 0 && <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-bold uppercase">Latest</span>}
                          </div>
                          <p className="text-xs text-zinc-400 truncate mt-0.5">{log.note}</p>
                        </div>
                        <div className="text-right shrink-0 tabular-nums flex items-center gap-2">
                          <div>
                            <p className="text-sm font-bold">{formatNumberID(log.odo_km)} km</p>
                            <p className="text-[11px] text-zinc-500">+{formatNumberID(log.used_km)} km</p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-zinc-600" />
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </section>
            )}

            {activeTab === "settings" && <SettingsTab motor={motor} metrics={metrics} logs={logs} onChangeMotor={persistMotor} />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#060608]/92 backdrop-blur-xl">
        <div className="grid grid-cols-4 h-16 px-2">
          {navItems.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`relative flex flex-col items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-colors ${activeTab === key ? "text-white" : "text-zinc-500"}`}
            >
              {activeTab === key && <motion.span layoutId="mobile-nav-indicator" transition={{ type: "spring", stiffness: 420, damping: 34 }} className="absolute top-0 w-10 h-[2px] rounded-full bg-[#DC0700]" />}
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Modals */}
      <AboutModal open={showAbout} onClose={() => setShowAbout(false)} />

      <AnimatePresence>
        {showGuide && (
          <OnboardingGuide
            motor={motor}
            onComplete={(updated) => {
              persistMotor(updated, true);
              setShowGuide(false);
            }}
            onClose={isLikelyNewUser ? undefined : () => setShowGuide(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showOdoModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 360, damping: 32 }}
              className="w-full sm:max-w-sm lux-card rounded-b-none sm:rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold uppercase tracking-wider">Update KM</h3>
                <button type="button" onClick={() => setShowOdoModal(false)} className="p-1 text-zinc-400 hover:text-white cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <label className="block space-y-1.5">
                <span className="text-xs text-zinc-400">Lihat angka odometer di speedometer motormu</span>
                <input type="number" min={motor.start_odo} value={odoInput} onChange={(e) => setOdoInput(Number(e.target.value) || 0)} className="w-full px-4 py-3 text-lg font-bold tabular-nums lux-input" />
              </label>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowOdoModal(false)} className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/[0.06] cursor-pointer">
                  Batal
                </button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    persistMotor({ ...motor, current_odo: Math.max(motor.start_odo, odoInput) }, true);
                    setShowOdoModal(false);
                  }}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase bg-[#DC0700] text-white cursor-pointer"
                >
                  Simpan
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showResetModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 360, damping: 32 }}
              className="w-full sm:max-w-md lux-card rounded-b-none sm:rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold uppercase tracking-wider">Catat Ganti Oli Baru</h3>
                <button type="button" onClick={() => setShowResetModal(false)} className="p-1 text-zinc-400 hover:text-white cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-zinc-400">
                Siklus sebelumnya otomatis disimpan ke tab <strong>Riwayat</strong>, dan hitungan kembali ke 0%.
              </p>
              <div className="space-y-3">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-zinc-300">Tanggal ganti oli</span>
                  <input type="date" value={modalDate} onChange={(e) => setModalDate(e.target.value)} className="w-full px-3.5 py-2.5 text-sm lux-input" />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-zinc-300">Angka odometer saat ganti (km)</span>
                  <input type="number" value={modalOdo} onChange={(e) => setModalOdo(Number(e.target.value) || 0)} className="w-full px-3.5 py-2.5 text-sm tabular-nums lux-input" />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-zinc-300">Catatan (opsional)</span>
                  <input type="text" placeholder="Contoh: Ganti oli SPX2 + cek busi" value={modalNote} onChange={(e) => setModalNote(e.target.value)} className="w-full px-3.5 py-2.5 text-sm lux-input" />
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowResetModal(false)} className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/[0.06] cursor-pointer">
                  Batal
                </button>
                <motion.button type="button" whileTap={{ scale: 0.96 }} onClick={handleConfirmReset} className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase bg-[#DC0700] text-white cursor-pointer">
                  Simpan &amp; Reset 0%
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
