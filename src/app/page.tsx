import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { OilTrackerDashboard } from "@/components/f1/OilTrackerDashboard";
import type { MotorcycleRecord, OilLogRecord } from "@/types/oil";

function DashboardSkeleton() {
  return (
    <main className="min-h-screen bg-[#15151E] text-white flex items-center justify-center p-6">
      <div className="f1-card f1-card-accent p-6 w-full max-w-md text-center space-y-2">
        <p className="text-xs font-bold uppercase tracking-widest text-[#E10600]">Telemetry Sync</p>
        <p className="text-sm text-slate-300">Memuat data MotoOli F1...</p>
      </div>
    </main>
  );
}

async function HomeContent() {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: motors, error: selectError } = await supabase.from("motorcycles").select("*").eq("user_id", user.id).limit(1);

  if (selectError) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6 bg-[#15151E] text-white">
        <div className="max-w-lg w-full f1-card f1-card-accent p-6 space-y-3">
          <h1 className="text-lg font-bold uppercase tracking-wider text-[#E10600]">Database Belum Siap</h1>
          <p className="text-sm text-slate-300">{selectError.message}</p>
        </div>
      </main>
    );
  }

  let motor = motors?.[0] as MotorcycleRecord | undefined;

  if (!motor) {
    const { data: created, error: insertError } = await supabase
      .from("motorcycles")
      .insert({
        user_id: user.id,
        bike_name: "Honda Vario 160 • SPX2",
        preset: "matic",
        start_odo: 14500,
        current_odo: 14500,
        target_km: 2000,
        target_days: 60,
        daily_km: 40,
      })
      .select()
      .single();

    if (insertError || !created) {
      return (
        <main className="min-h-screen flex items-center justify-center p-6 bg-[#15151E] text-white">
          <div className="max-w-lg w-full f1-card f1-card-accent p-6 space-y-3">
            <h1 className="text-lg font-bold uppercase tracking-wider text-[#E10600]">Gagal Membuat Data Motor</h1>
            <p className="text-sm text-slate-300">{insertError?.message ?? "Tabel motorcycles mengembalikan data kosong."}</p>
          </div>
        </main>
      );
    }

    motor = created as MotorcycleRecord;
  }

  const { data: logs } = await supabase.from("oil_logs").select("*").eq("motorcycle_id", motor.id).order("service_date", { ascending: false });

  return <OilTrackerDashboard userEmail={user.email ?? "Rider"} initialMotor={motor} initialLogs={(logs ?? []) as OilLogRecord[]} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}
