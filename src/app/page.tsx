import { LiveDraftPreview } from "@/components/lobby/LiveDraftPreview";
import { RecentRooms } from "@/components/lobby/RecentRooms";
import { RoomLauncher } from "@/components/lobby/RoomLauncher";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[var(--bg-obsidian)] text-[var(--ink-primary)]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-rack)] bg-[#0a0d12]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 h-16">
          <a href="#" className="flex items-center gap-3">
            <img
              src="/logo.jpg"
              alt="Logo Drafter"
              width={36}
              height={36}
              className="h-9 w-9 rounded-lg object-cover border border-[var(--border-rack)]"
            />
            <span className="font-display text-2xl font-extrabold tracking-wide uppercase text-white">
              Drafter
            </span>
          </a>

          <nav className="flex items-center gap-4 sm:gap-7 text-xs sm:text-sm font-medium text-[var(--ink-secondary)]">
            <a href="#workspace" className="py-2 transition hover:text-white">
              Buat Room
            </a>
            <a href="#panduan" className="py-2 transition hover:text-white">
              Cara Kerja &amp; OBS
            </a>
          </nav>

          <a
            href="#room-code-input"
            className="hidden sm:inline-flex min-h-[40px] items-center rounded-lg bg-[var(--blue-team)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            Masuk Room
          </a>
        </div>
      </header>

      <main>
        {/* First Viewport: Split Workspace (Product Offer + Room Form on Left, Live Overlay Demo on Right) */}
        <section
          id="workspace"
          className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14 lg:py-16"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.02] uppercase text-white">
                  Overlay Draft Pick Siap Siaran untuk OBS Studio.
                </h1>
                <p className="text-sm sm:text-base leading-relaxed text-[var(--ink-secondary)]">
                  Kendalikan ban dan pick turnamen MOBA dari halaman operator{" "}
                  <span className="font-mono-data text-xs text-white">/control/[room]</span>, lalu tampilkan hasilnya secara real-time di layar overlay{" "}
                  <span className="font-mono-data text-xs text-white">/overlay/[room]</span>{" "}
                  berukuran 1920×1080 transparan.
                </p>
              </div>

              <RoomLauncher />
              <RecentRooms />
            </div>

            <div className="lg:col-span-7">
              <LiveDraftPreview />
            </div>
          </div>
        </section>

        {/* Below Fold: 2-Column Asymmetric Explanation & OBS Setup (No Nested Cards, No Template Steps) */}
        <section
          id="panduan"
          className="border-t border-[var(--border-rack)] bg-[#0c1017]"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14 sm:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
              <div className="lg:col-span-6 space-y-4">
                <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-white">
                  Pemisahan Dua Layar Tanpa Bocor Klik
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-[var(--ink-secondary)] max-w-[60ch]">
                  Penonton live stream tidak pernah melihat interaksi pencarian hero, tombol Undo, atau pengaturan skor. Operator bekerja dari laptop atau HP, sedangkan OBS Studio hanya merender kanvas siaran yang ringan.
                </p>
                <p className="text-sm sm:text-base leading-relaxed text-[var(--ink-secondary)] max-w-[60ch]">
                  Mendukung sinkronisasi antar perangkat via Supabase Realtime maupun Mode 1 PC offline melalui BroadcastChannel bawaan browser.
                </p>
              </div>

              <div className="lg:col-span-6 space-y-4">
                <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-white">
                  Pengaturan Browser Source di OBS
                </h2>
                <dl className="divide-y divide-[var(--border-rack)] border-t border-b border-[var(--border-rack)] text-sm">
                  <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="font-medium text-[var(--ink-secondary)]">URL Source</dt>
                    <dd className="font-mono-data text-white">
                      https://domain-anda/overlay/&lt;room_code&gt;
                    </dd>
                  </div>
                  <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="font-medium text-[var(--ink-secondary)]">Dimensi Kanvas</dt>
                    <dd className="font-mono-data text-white">Width 1920 × Height 1080</dd>
                  </div>
                  <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="font-medium text-[var(--ink-secondary)]">Custom CSS</dt>
                    <dd className="text-white">Kosongkan agar latar tetap transparan</dd>
                  </div>
                  <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="font-medium text-[var(--ink-secondary)]">Audio SFX</dt>
                    <dd className="text-white">Centang Control audio via OBS</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border-rack)]">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 py-7 text-xs sm:text-sm text-[var(--ink-secondary)]">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="Logo Drafter"
              width={28}
              height={28}
              className="h-7 w-7 rounded-md object-cover border border-[var(--border-rack)]"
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
