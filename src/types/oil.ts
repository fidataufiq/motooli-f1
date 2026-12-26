export type PresetKey = "matic" | "bebek" | "synthetic" | "custom";

export interface MotorcycleRecord {
  id: string;
  user_id: string;
  bike_name: string;
  preset: PresetKey;
  last_date: string;
  start_odo: number;
  current_odo: number;
  target_km: number;
  target_days: number;
  daily_km: number;
  updated_at?: string;
}

export interface OilLogRecord {
  id: string;
  motorcycle_id: string;
  user_id: string;
  service_date: string;
  odo_km: number;
  used_km: number;
  note: string;
  created_at?: string;
}

export interface OilMetrics {
  kmUsed: number;
  targetKm: number;
  daysUsed: number;
  targetDays: number;
  kmPct: number;
  daysPct: number;
  overallPct: number;
  kmRemaining: number;
  daysRemainingByTime: number;
  daysRemainingByKm: number;
  limitingFactor: "jarak" | "waktu";
  estDaysLeft: number;
  estDate: Date;
  maxTimeDate: Date;
  dailyKm: number;
  autoDailyKm: number;
}
