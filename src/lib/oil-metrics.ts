import type { MotorcycleRecord, OilMetrics, PresetKey } from "@/types/oil";

export const PRESETS: Record<PresetKey, { label: string; km: number; days: number }> = {
  matic: { label: "Matic Harian • Semi-Sintetik", km: 2000, days: 60 },
  bebek: { label: "Bebek / Sport • Semi-Sintetik", km: 2500, days: 90 },
  synthetic: { label: "Full Sintetik • Performa", km: 4000, days: 120 },
  custom: { label: "Pengaturan Kustom", km: 2000, days: 60 },
};

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatDateID(dateInput: Date | string): string {
  const dateObj = typeof dateInput === "string" ? new Date(`${dateInput}T00:00:00`) : dateInput;
  return dateObj.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatNumberID(num: number): string {
  return Math.round(num).toLocaleString("id-ID");
}

export function addDays(dateStr: string, days: number): Date {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d;
}

export function diffDays(startStr: string, endDateObj: Date): number {
  const start = new Date(`${startStr}T00:00:00`);
  const end = new Date(`${toISODate(endDateObj)}T00:00:00`);
  return Math.max(0, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
}

export function computeOilMetrics(motor: MotorcycleRecord): OilMetrics {
  const today = new Date();
  const kmUsed = Math.max(0, motor.current_odo - motor.start_odo);
  const targetKm = Math.max(100, motor.target_km);
  const targetDays = Math.max(1, motor.target_days);
  const daysUsed = diffDays(motor.last_date, today);

  const kmPct = (kmUsed / targetKm) * 100;
  const daysPct = (daysUsed / targetDays) * 100;
  const overallPct = Math.max(kmPct, daysPct);

  const kmRemaining = Math.max(0, targetKm - kmUsed);
  const daysRemainingByTime = Math.max(0, targetDays - daysUsed);

  const dailyKm = Math.max(1, motor.daily_km);
  const daysRemainingByKm = Math.ceil(kmRemaining / dailyKm);

  const limitingFactor: "jarak" | "waktu" = daysRemainingByKm <= daysRemainingByTime ? "jarak" : "waktu";
  const estDaysLeft = Math.min(daysRemainingByKm, daysRemainingByTime);
  const estDate = addDays(toISODate(today), estDaysLeft);
  const maxTimeDate = addDays(motor.last_date, targetDays);
  const autoDailyKm = daysUsed > 0 ? Math.max(5, Math.min(150, Math.round(kmUsed / daysUsed))) : dailyKm;

  return {
    kmUsed,
    targetKm,
    daysUsed,
    targetDays,
    kmPct,
    daysPct,
    overallPct,
    kmRemaining,
    daysRemainingByTime,
    daysRemainingByKm,
    limitingFactor,
    estDaysLeft,
    estDate,
    maxTimeDate,
    dailyKm,
    autoDailyKm,
  };
}

export function getF1StatusTheme(pct: number) {
  if (pct >= 90) {
    return {
      code: pct >= 100 ? "BOX NOW" : "PIT WINDOW",
      label: pct >= 100 ? "Melewati Batas" : "Waktunya Ganti Oli",
      headline: pct >= 100 ? "Segera masuk pit & ganti oli sekarang!" : "Oli mendekati batas degradasi maksimal",
      sub: "Viskositas mulai turun. Jadwalkan servis secepatnya untuk menjaga mesin.",
      colorHex: "#E10600",
      badgeClass: "bg-[#E10600]/15 text-[#FF3B30] border-[#E10600]/40",
      barClass: "bg-[#E10600]",
      tipTitle: "Prioritas Tinggi: Box This Lap",
      tipBody: "Pemakaian berada di zona merah (≥90%). Segera ganti oli untuk mencegah keausan berlebih.",
    };
  }
  if (pct >= 70) {
    return {
      code: "YELLOW FLAG",
      label: "Persiapan Ganti",
      headline: "Memasuki fase akhir stint oli",
      sub: "Mulai siapkan oli baru atau jadwalkan kunjungan ke bengkel.",
      colorHex: "#FFC000",
      badgeClass: "bg-[#FFC000]/15 text-[#FFC000] border-[#FFC000]/40",
      barClass: "bg-[#FFC000]",
      tipTitle: "Pantau Telemetri: Cek Dipstick",
      tipBody: "Pemakaian 70%–89%. Pastikan volume oli tetap berada di garis aman.",
    };
  }
  return {
    code: "GREEN FLAG",
    label: "Kondisi Prima",
    headline: "Mesin optimal & aman digunakan",
    sub: "Performa pelumasan berada di rentang ideal sesuai jadwal servis.",
    colorHex: "#00B050",
    badgeClass: "bg-[#00B050]/15 text-[#00D26A] border-[#00B050]/40",
    barClass: "bg-[#00B050]",
    tipTitle: "Strategi Perawatan Optimal",
    tipBody: "Ganti oli mengikuti batas mana yang tercapai lebih dulu (jarak atau waktu). Motor matic disarankan cek oli gardan tiap 2x ganti oli mesin.",
  };
}
