import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Skripsi AI - Asisten Akademik Penulisan Skripsi Indonesia",
  description: "Asisten Akademik Cerdas Pembuatan Draft, Analisis Data, dan Simulasi Sidang Skripsi",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased bg-slate-50 text-slate-900 min-h-screen">
        {children}
      </body>
    </html>
  );
}
