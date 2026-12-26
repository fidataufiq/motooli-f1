"use client";

import { RefreshCw, LogOut, Droplet } from "lucide-react";

interface PitHeaderProps {
  userEmail: string;
  onOpenReset: () => void;
  onSignOut: () => void;
  isSaving: boolean;
}

export function PitHeader({ userEmail, onOpenReset, onSignOut, isSaving }: PitHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#15151E]/95 backdrop-blur border-b border-[#2E2E3E]">
      <div className="h-1 w-full bg-[#E10600]" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 bg-[#E10600] flex items-center justify-center skew-x-[-10deg] shrink-0">
            <Droplet className="w-5 h-5 text-white skew-x-[10deg]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-wider uppercase italic">
                MOTO<span className="text-[#E10600]">OLI</span>
              </span>
              <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold tracking-widest uppercase bg-white/10 text-white">{isSaving ? "SYNCING..." : "LIVE DB"}</span>
            </div>
            <p className="text-[11px] text-slate-400 truncate max-w-[160px] sm:max-w-xs">{userEmail}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button type="button" onClick={onOpenReset} className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold uppercase tracking-wide bg-[#E10600] hover:bg-[#ff1801] text-white transition cursor-pointer">
            <RefreshCw className="w-4 h-4" />
            <span className="hidden xs:inline">Pit Stop</span>
            <span className="sm:inline hidden">/ Ganti Oli</span>
          </button>
          <button type="button" onClick={onSignOut} aria-label="Keluar" className="p-2 border border-[#2E2E3E] hover:border-white/40 text-slate-300 hover:text-white transition cursor-pointer">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
