import { LiveDraftPreview } from "@/components/lobby/LiveDraftPreview";
import { RoomLauncher } from "@/components/lobby/RoomLauncher";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[var(--bg-obsidian)] text-[var(--ink-primary)] studio-spotlight">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#080b10]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 h-16">
          <a href="#" className="flex items-center gap-3">
            <img
              src="/logo.jpg"
              alt="Logo Drafter"
              className="h-9 w-9 rounded-lg object-cover border border-white/10"
            />
            <span className="font-display text-2xl font-extrabold tracking-wide uppercase text-white">
              Drafter
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[var(--ink-secondary)]">
            <a href="#demo" className="transition hover:text-white">
              Demo Langsung
            </a>
            <a href="#buat-room" className="transition hover:text-white">
              Buat Room
            </a>
            <a href="#cara-pakai" className="transition hover:text-white">
              Cara Pakai
            </a>
          </nav>

          <a
            href="#buat-room"
            className="rounded-lg bg-[var(--blue-team)] px-4 py-2 text-xs sm:text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            Buat Room
          </a>
        </div>
      </header>

      <main>
        {/* Opening: Clear Explanation of What Drafter Does */}
        <section className="mx-auto max-w-4xl px-4 sm:px-6 pt-16 pb-12 sm:pt-24 sm:pb-16 text-center">
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.03] uppercase text-white mb-5">
            Overlay Draft Pick Turnamen MOBA untuk OBS Studio.
          </h1>
          <p className="mx-auto max-w-[60ch] text-base sm:text-lg leading-relaxed text-[var(--ink-secondary)] mb-8">
            Drafter membantu streamer dan panitia turnamen menampilkan grafis ban &amp; pick secara real-time di OBS Studio. Operator mengatur draft dari halaman kontrol, sementara penonton hanya melihat layar overlay 1920×1080 transparan.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="#buat-room"
              className="w-full sm:w-auto rounded-xl bg-[var(--blue-team)] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-500"
            >
              Mulai Buat Room
            </a>
            <a
              href="#demo"
              className="w-full sm:w-auto rounded-xl border border-white/15 bg-white/[0.03] px-7 py-3.5 text-sm font-medium text-white transition hover:bg-white/[0.07]"
            >
              Coba Demo Interaktif
            </a>
          </div>
        </section>

        {/* 1 Clear Interactive Demo */}
        <section id="demo" className="mx-auto max-w-5xl px-4 sm:px-6 pb-20 sm:pb-24">
          <LiveDraftPreview />
        </section>

        {/* Room Launcher */}
        <section id="buat-room" className="border-t border-white/[0.08] bg-[#0a0e16]">
          <div className="mx-auto max-w-2xl px-4 sm:px-6 py-16 sm:py-24">
            <div className="text-center mb-8 sm:mb-10">
              <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-white mb-3">
                Buat atau Masuk Room Draft
              </h2>
              <p className="text-sm sm:text-base text-[var(--ink-secondary)]">
                Tentukan kode room, pilih game dan mode draft, lalu buka Panel Operator atau salin URL Overlay untuk ditempel ke OBS Studio.
              </p>
            </div>

            <RoomLauncher />
          </div>
        </section>

        {/* Clear 3-Step Guide + Key Benefits (No Gimmicks, No Clutter) */}
        <section id="cara-pakai" className="border-t border-white/[0.08]">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 py-16 sm:py-24 space-y-16">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-white mb-3">
                Cara Menggunakan Drafter
              </h2>
              <p className="text-sm sm:text-base text-[var(--ink-secondary)] max-w-2xl mb-10">
                Cukup 3 langkah untuk menghubungkan kontrol operator dengan siaran live streaming Anda di OBS Studio.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-white/[0.08] pt-8">
                <div>
                  <div className="font-mono-data text-sm font-semibold text-[var(--blue-bright)] mb-2">
                    1. Buat Room
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Siapkan Tautan Kontrol &amp; Overlay
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Masukkan kode room di formulir atas untuk mendapatkan dua tautan terpisah: Panel Operator dan Layar Overlay OBS.
                  </p>
                </div>

                <div>
                  <div className="font-mono-data text-sm font-semibold text-[var(--blue-bright)] mb-2">
                    2. Pasang di OBS
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Tempel ke Browser Source
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Tambahkan Browser Source di OBS dengan ukuran 1920×1080, kosongkan Custom CSS agar latar tetap transparan, lalu centang Control audio via OBS.
                  </p>
                </div>

                <div>
                  <div className="font-mono-data text-sm font-semibold text-[var(--blue-bright)] mb-2">
                    3. Jalankan Draft
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Klik Hero di Panel Operator
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Setiap ban, pick, skor, dan timer yang Anda ubah di Panel Operator akan langsung tampil di siaran OBS tanpa perlu refresh halaman.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-white/[0.08] pt-10">
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  Layar Operator &amp; Siaran Terpisah
                </h3>
                <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Operator bisa mencari hero, melakukan Undo jika salah klik, menukar posisi hero (Swap), dan mengatur skor tim dari laptop atau HP tanpa terlihat oleh penonton.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  Bisa Online Multi-Perangkat atau 1 PC Offline
                </h3>
                <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Mendukung sinkronisasi jarak jauh via Supabase Realtime maupun Mode Offline 1 PC menggunakan BroadcastChannel saat tidak ada koneksi internet.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.08]">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 py-8 text-sm text-[var(--ink-secondary)]">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="Logo Drafter"
              className="h-7 w-7 rounded-md object-cover border border-white/10"
            />
            <span className="font-display text-lg font-bold tracking-wide uppercase text-white">
              Drafter
            </span>
          </div>
          <span>MOBA Draft Pick Overlay &amp; Control System</span>
        </div>
      </footer>
    </div>
  );
}
