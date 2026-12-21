import Link from "next/link";
import { ArrowRight, Layers, Monitor, Wifi } from "lucide-react";
import { ObsGuideCopy } from "@/components/lobby/ObsGuideCopy";
import { ProductShowcase } from "@/components/lobby/ProductShowcase";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#09090b] text-[var(--ink-primary)]">
      {/* Minimalist Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#09090b]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 h-16">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="Logo Drafter"
              width={32}
              height={32}
              className="h-8 w-8 rounded-md object-cover border border-white/10"
            />
            <span className="font-display text-xl font-extrabold tracking-wide uppercase text-white">
              Drafter
            </span>
          </Link>

          <nav className="flex items-center gap-4 sm:gap-8 text-xs sm:text-sm font-medium text-[var(--ink-secondary)]">
            <a href="#fitur" className="py-2 transition hover:text-white">
              Fitur
            </a>
            <a href="#obs-setup" className="py-2 transition hover:text-white">
              Cara Kerja OBS
            </a>
          </nav>

          <Link
            href="/studio"
            className="inline-flex min-h-[38px] items-center rounded-md bg-white px-3.5 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
          >
            Buka Studio
          </Link>
        </div>
      </header>

      <main>
        {/* Hero Section (Focused & Spacious) */}
        <section className="mx-auto max-w-4xl px-4 sm:px-6 pt-20 pb-14 sm:pt-28 sm:pb-20 text-center">
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.03] uppercase text-white mb-6">
            Draft Pick Overlay Turnamen MOBA untuk OBS Studio.
          </h1>
          <p className="mx-auto max-w-[56ch] text-base sm:text-lg leading-relaxed text-[var(--ink-secondary)] mb-10">
            Pisahkan panel kendali operator dan layar siaran 1920×1080 transparan. Setiap ban, pick, skor, dan timer tersinkronisasi instan tanpa bocor klik ke live stream.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              href="/studio"
              className="w-full sm:w-auto inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[var(--blue-team)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
            >
              Mulai Buat Room
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#showcase"
              className="w-full sm:w-auto inline-flex min-h-[44px] items-center justify-center rounded-md border border-white/10 bg-[#111113] px-6 py-3 text-sm font-medium text-white transition hover:border-white/20 hover:bg-white/[0.04]"
            >
              Lihat Demo Interaktif
            </a>
          </div>
        </section>

        {/* Interactive Product Showcase */}
        <section id="showcase" className="mx-auto max-w-6xl px-4 sm:px-6 pb-24 sm:pb-32">
          <ProductShowcase />
        </section>

        {/* 3 Core Advantages */}
        <section id="fitur" className="border-t border-white/10">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 py-20 sm:py-24">
            <div className="max-w-xl mb-12">
              <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-white mb-3">
                Dirancang untuk Produksi Siaran Bersih
              </h2>
              <p className="text-sm sm:text-base text-[var(--ink-secondary)]">
                Ringan di OBS Studio, cepat dikendalikan operator, dan fleksibel untuk berbagai skala turnamen.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-lg border border-white/10 bg-[#111113] p-6 space-y-3">
                <Layers className="h-5 w-5 text-[var(--blue-bright)]" />
                <h3 className="text-base font-semibold text-white">
                  Pemisahan Dua Layar Tanpa Bocor Klik
                </h3>
                <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Operator mencari hero, melakukan Undo, dan Swap posisi dari halaman kontrol, sementara penonton hanya melihat hasil overlay yang bersih.
                </p>
              </div>

              <div className="rounded-lg border border-white/10 bg-[#111113] p-6 space-y-3">
                <Wifi className="h-5 w-5 text-[var(--signal-green)]" />
                <h3 className="text-base font-semibold text-white">
                  Mode 1-PC Offline &amp; Multi-Perangkat Realtime
                </h3>
                <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Berjalan tanpa internet di satu PC via BroadcastChannel atau antar perangkat jarak jauh menggunakan Supabase Realtime.
                </p>
              </div>

              <div className="rounded-lg border border-white/10 bg-[#111113] p-6 space-y-3">
                <Monitor className="h-5 w-5 text-[var(--tally-amber)]" />
                <h3 className="text-base font-semibold text-white">
                  Siap Pakai di OBS Browser Source (1920×1080)
                </h3>
                <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Kanvas terkunci presisi dengan latar belakang transparan murni dan dukungan MLBB serta Honor of Kings.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3-Step OBS Integration Guide */}
        <section id="obs-setup" className="border-t border-white/10 bg-[#111113]/50">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 py-20 sm:py-24">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-white mb-2">
                  Pasang di OBS dalam 3 Langkah
                </h2>
                <p className="text-sm sm:text-base text-[var(--ink-secondary)]">
                  Tidak perlu plugin tambahan atau capture jendela manual.
                </p>
              </div>
              <ObsGuideCopy />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-white/10 pt-8">
              <div className="space-y-2">
                <div className="font-mono-data text-xs font-semibold text-[var(--blue-bright)]">
                  01
                </div>
                <h3 className="text-base font-semibold text-white">
                  Buat Room di Studio
                </h3>
                <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Masuk ke halaman Studio, tentukan kode room, pilih game, lalu salin URL Overlay OBS.
                </p>
              </div>

              <div className="space-y-2">
                <div className="font-mono-data text-xs font-semibold text-[var(--blue-bright)]">
                  02
                </div>
                <h3 className="text-base font-semibold text-white">
                  Tambahkan Browser Source
                </h3>
                <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Tempel URL ke Browser Source OBS dengan ukuran 1920×1080 dan kosongkan Custom CSS agar latar tetap transparan.
                </p>
              </div>

              <div className="space-y-2">
                <div className="font-mono-data text-xs font-semibold text-[var(--blue-bright)]">
                  03
                </div>
                <h3 className="text-base font-semibold text-white">
                  Kendalikan dari Panel Operator
                </h3>
                <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Buka halaman kontrol di laptop atau HP untuk memulai ban, pick, skor, dan timer secara real-time.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="border-t border-white/10">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 py-20 sm:py-24 text-center space-y-6">
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-white">
              Siap Menjalankan Draft Pertandingan Berikutnya?
            </h2>
            <p className="mx-auto max-w-[50ch] text-sm sm:text-base text-[var(--ink-secondary)]">
              Buat room baru dalam hitungan detik dan hubungkan langsung ke scene OBS Studio Anda.
            </p>
            <div>
              <Link
                href="/studio"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[var(--blue-team)] px-7 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                Buka Studio &amp; Buat Room
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Minimalist Footer */}
      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 py-8 text-xs text-[var(--ink-secondary)]">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="Logo Drafter"
              width={24}
              height={24}
              className="h-6 w-6 rounded object-cover border border-white/10"
            />
            <span className="font-display text-base font-bold tracking-wide uppercase text-white">
              Drafter
            </span>
          </div>
          <span>MOBA Draft Pick Overlay &amp; Control System</span>
        </div>
      </footer>
    </div>
  );
}
