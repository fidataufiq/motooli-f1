"use client";

import { motion } from "motion/react";

interface DriverAvatarProps {
  statusHex: string;
  size?: "sm" | "lg";
}

export function DriverAvatar({ statusHex, size = "sm" }: DriverAvatarProps) {
  const isLg = size === "lg";
  const dim = isLg ? "w-14 h-14" : "w-9 h-9";

  return (
    <div className={`relative ${dim} shrink-0 flex items-center justify-center`}>
      {/* Pulsing Status Halo */}
      <motion.span animate={{ scale: [1, 1.18, 1], opacity: [0.45, 0.12, 0.45] }} transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }} className="absolute inset-0 rounded-full" style={{ backgroundColor: statusHex }} />

      {/* Avatar Body */}
      <div className="relative w-full h-full rounded-full bg-[#111115] border border-white/15 flex items-center justify-center overflow-hidden">
        <svg viewBox="0 0 40 40" fill="none" className="w-[78%] h-[78%]" aria-hidden="true">
          {/* Helmet Shell */}
          <path d="M8 22C8 14.268 14.044 8 21.5 8C27.851 8 33 12.686 33 18.5C33 21.5 32 25.5 29 28H12C9.5 26.5 8 24.5 8 22Z" fill="#F4F4F6" />
          {/* Visor */}
          <path d="M17.5 16.5C17.5 15.119 18.619 14 20 14H31.8C32.4 15.4 32.8 17 32.8 18.8H20C18.619 18.8 17.5 17.681 17.5 16.5Z" fill="#0A0A0D" />
          {/* Racing Stripe */}
          <path d="M11 22.5H30.5L29.5 25.2H11.8L11 22.5Z" fill={statusHex} />
          {/* Visor Reflection */}
          <path d="M21 15.3H27.5L26 17.5H20L21 15.3Z" fill="white" fillOpacity="0.22" />
        </svg>
      </div>
    </div>
  );
}
