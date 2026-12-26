# MotoOli F1

Aplikasi web pelacak jadwal ganti oli motor bergaya telemetri motorsport (dark UI, responsif mobile-first) dengan autentikasi pengguna dan penyimpanan database cloud.

## Fitur Utama

- **Estimasi Otomatis**: Menghitung perkiraan tanggal ganti oli berdasarkan batas jarak (km) dan waktu (hari).
- **Grafik Telemetri**: Kurva degradasi & proyeksi oli (`% Wear` / `Odo KM`) serta indikator _shift-light_ kapasitas.
- **Akun & Database**: Login/Daftar menggunakan Supabase Auth dengan data terpisah per akun (RLS).
- **Riwayat & Backup**: Catatan servis otomatis, salin ringkasan jadwal, dan export riwayat ke CSV.
- **Panduan Awal**: Wizard 3 langkah untuk pengguna baru.

## Tech Stack

- **Framework**: Next.js (App Router + TypeScript)
- **Styling & Animasi**: Tailwind CSS, Motion, Lucide React
- **Charts**: Recharts
- **Backend / Database**: Supabase (PostgreSQL & Auth)
- **Deployment**: Vercel
