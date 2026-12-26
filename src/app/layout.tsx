import type { Metadata } from "next";
import { Titillium_Web, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const titillium = Titillium_Web({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-titillium",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "MotoOli F1 — Telemetry & Oil Tracker",
  description: "Pelacak jadwal ganti oli motor bergaya telemetri Formula 1 dengan database & login.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${titillium.variable} ${jetbrainsMono.variable}`}>
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
