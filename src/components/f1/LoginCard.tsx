"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { MotoOliLogo } from "./MotoOliLogo";

export function LoginCard() {
  const router = useRouter();
  const supabase = createClient();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "ok"; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setMessage({
          type: "error",
          text: error.message === "Invalid login credentials" ? "Email atau password salah. Pastikan akun sudah terdaftar." : error.message,
        });
      } else {
        router.push("/");
        router.refresh();
      }
    } else {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setMessage({ type: "error", text: error.message });
      } else {
        setMessage({ type: "ok", text: "Akun berhasil dibuat! Silakan masuk sekarang." });
        setMode("login");
      }
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#060608] text-white">
      {/* Left Motorsport Editorial Panel (Desktop) */}
      <div className="hidden lg:flex lg:col-span-7 flex-col justify-between p-12 xl:p-16 relative overflow-hidden border-r border-white/[0.06]">
        <div className="pointer-events-none absolute -top-32 -left-24 w-[520px] h-[520px] rounded-full bg-[#DC0700]/14 blur-[120px]" />

        <div className="relative flex items-center gap-3">
          <MotoOliLogo className="w-10 h-10" />
          <span className="text-lg font-bold tracking-[0.08em] uppercase italic">
            Moto<span className="text-[#DC0700]">Oli</span>
          </span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }} className="relative max-w-xl space-y-6">
          <div className="w-12 h-[2px] bg-[#DC0700]" />
          <h1 className="text-5xl xl:text-6xl font-bold uppercase tracking-tight leading-[1.02]">
            Precision Oil
            <br />
            <span className="text-zinc-500">Tracking.</span>
          </h1>
          <p className="text-base text-zinc-400 leading-relaxed max-w-md">Catat odometer, pantau kurva degradasi oli, dan ketahui tanggal terbaik ganti oli berikutnya — tersinkron otomatis per akun.</p>
        </motion.div>

        <div className="relative flex items-center gap-10 font-[family-name:var(--font-mono)] text-xs text-zinc-500 uppercase tracking-widest">
          <div>
            <span className="block text-white text-sm font-bold">KM &amp; DAYS</span>
            Dual Trigger
          </div>
          <div>
            <span className="block text-white text-sm font-bold">CLOUD DB</span>
            Supabase Sync
          </div>
          <div>
            <span className="block text-white text-sm font-bold">CSV</span>
            Export Backup
          </div>
        </div>
      </div>

      {/* Right Clean Auth Form */}
      <div className="lg:col-span-5 flex items-center justify-center p-6 sm:p-10 lg:p-12">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="w-full max-w-[380px] space-y-8">
          {/* Mobile Brand Header */}
          <div className="flex lg:hidden items-center gap-3">
            <MotoOliLogo className="w-9 h-9" />
            <span className="text-lg font-bold tracking-[0.08em] uppercase italic">
              Moto<span className="text-[#DC0700]">Oli</span>
            </span>
          </div>

          <div className="space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#DC0700]">{mode === "login" ? "Driver Access" : "New Account"}</p>
            <h2 className="text-3xl font-bold tracking-tight uppercase">{mode === "login" ? "Masuk" : "Daftar Akun"}</h2>
            <p className="text-sm text-zinc-400">{mode === "login" ? "Akses data motor dan riwayat ganti olimu." : "Mulai pantau jadwal servis motormu dalam 1 menit."}</p>
          </div>

          {/* Underline Mode Switcher */}
          <div className="flex gap-6 border-b border-white/[0.08] text-xs font-bold uppercase tracking-[0.16em]">
            {(["login", "register"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setMode(tab);
                  setMessage(null);
                }}
                className={`relative pb-3 transition-colors cursor-pointer ${mode === tab ? "text-white" : "text-zinc-500 hover:text-zinc-300"}`}
              >
                {tab === "login" ? "Masuk" : "Daftar Baru"}
                {mode === tab && <motion.span layoutId="auth-underline" transition={{ type: "spring", stiffness: 420, damping: 34 }} className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-[#DC0700]" />}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <label className="block space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-400">Email</span>
              <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" className="w-full px-4 py-3.5 text-sm text-white placeholder:text-zinc-600 lux-input" />
            </label>

            <label className="block space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-400">Password</span>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full px-4 py-3.5 pr-11 text-sm text-white placeholder:text-zinc-600 lux-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            <AnimatePresence mode="wait">
              {message && (
                <motion.p
                  key={message.text}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className={`text-xs px-3.5 py-2.5 rounded-lg ${message.type === "error" ? "text-[#FF6961] bg-[#DC0700]/14" : "text-emerald-400 bg-emerald-500/14"}`}
                >
                  {message.text}
                </motion.p>
              )}
            </AnimatePresence>

            <motion.button
              type="submit"
              disabled={loading}
              whileTap={{ scale: 0.98 }}
              className="w-full py-3.5 rounded-xl bg-[#DC0700] hover:bg-[#ef0a00] disabled:opacity-60 text-white text-xs font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <span>{loading ? "Memproses..." : mode === "login" ? "Masuk" : "Buat Akun"}</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
