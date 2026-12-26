"use client";

import { motion, AnimatePresence } from "motion/react";
import { X, ArrowUpRight, Globe, Flag, TrendingUp, Droplet } from "lucide-react";
import { MotoOliLogo } from "./MotoOliLogo";

interface AboutModalProps {
  open: boolean;
  onClose: () => void;
}

const PROJECTS = [
  {
    name: "TAQ Portfolio",
    desc: "Website utama & karya pengembangan web.",
    href: "https://github.com", // Ganti dengan URL taq-portfolio kamu
    icon: Globe,
    tag: "Website Utama",
  },
  {
    name: "TAQLINE",
    desc: "Konten & branding bertema Formula 1 & motorsport.",
    href: "https://instagram.com", // Ganti dengan URL TAQLINE kamu
    icon: Flag,
    tag: "Motorsport",
  },
  {
    name: "IDX Heatmap",
    desc: "Dashboard analisis & proyeksi saham Indonesia.",
    href: "https://idx-heatmap.vercel.app/", // Ganti dengan URL project saham kamu
    icon: TrendingUp,
    tag: "Web App",
  },
  {
    name: "MotoOli Telemetry",
    desc: "Pelacak jadwal ganti oli motor real-time (aktif).",
    href: "#",
    icon: Droplet,
    tag: "Current",
  },
];

export function AboutModal({ open, onClose }: AboutModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-lg bg-[#0E0E12] rounded-t-2xl sm:rounded-2xl p-6 sm:p-7 space-y-6 border border-white/[0.08]"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <MotoOliLogo className="w-11 h-11" />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold tracking-tight text-white uppercase">MotoOli</h2>
                    <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest bg-[#DC0700]/20 text-[#FF5A52] rounded">v2.0</span>
                  </div>
                  <p className="text-xs text-zinc-400">Oil Telemetry &amp; Service Tracker</p>
                </div>
              </div>
              <button type="button" onClick={onClose} aria-label="Tutup info" className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* About */}
            <div className="space-y-2 text-sm text-zinc-300 leading-relaxed">
              <p>
                <strong className="text-white">MotoOli</strong> membantu pengendara motor mengetahui kapan waktu terbaik mengganti oli berdasarkan kombinasi jarak tempuh dan waktu pemakaian — tersimpan otomatis di cloud per akun.
              </p>
              <p className="text-xs text-zinc-400">
                Dibuat oleh <strong className="text-white">Taufiq</strong> · Dibangun dengan Next.js, Supabase, Recharts &amp; Motion.
              </p>
            </div>

            {/* Projects Links */}
            <div className="space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-500">Proyek &amp; Website Lainnya</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {PROJECTS.map(({ name, desc, href, icon: Icon, tag }) => {
                  const isCurrent = href === "#";
                  return (
                    <a
                      key={name}
                      href={href}
                      target={isCurrent ? undefined : "_blank"}
                      rel={isCurrent ? undefined : "noopener noreferrer"}
                      onClick={
                        isCurrent
                          ? (e) => {
                              e.preventDefault();
                              onClose();
                            }
                          : undefined
                      }
                      className="group p-3.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] transition flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-center justify-between">
                        <Icon className="w-4 h-4 text-[#DC0700]" />
                        {isCurrent ? (
                          <span className="text-[10px] font-semibold text-zinc-500">{tag}</span>
                        ) : (
                          <ArrowUpRight className="w-4 h-4 text-zinc-500 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">{name}</p>
                        <p className="text-[11px] text-zinc-400 leading-snug mt-0.5">{desc}</p>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
