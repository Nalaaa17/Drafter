import { LiveDraftPreview } from "@/components/lobby/LiveDraftPreview";
import { ObsSpecBento } from "@/components/lobby/ObsSpecBento";
import { RecentRooms } from "@/components/lobby/RecentRooms";
import { RoomLauncher } from "@/components/lobby/RoomLauncher";

export default function HomePage() {
  return (
    <div className="min-h-screen studio-surface text-[var(--ink-primary)]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-rack)] bg-[#090b10]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 h-16">
          <a href="#" className="flex items-center gap-3">
            <img
              src="/logo.jpg"
              alt="Logo Drafter"
              width={36}
              height={36}
              className="h-9 w-9 rounded-md object-cover border border-[var(--border-bright)]"
            />
            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-2xl font-extrabold tracking-wide uppercase text-white">
                Drafter
              </span>
              <span className="hidden md:inline font-mono-data text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                PRO BROADCAST DECK
              </span>
            </div>
          </a>

          <nav className="flex items-center gap-4 sm:gap-7 text-xs sm:text-sm font-medium text-[var(--ink-secondary)]">
            <a href="#workspace" className="py-2 transition hover:text-white">
              Control Deck
            </a>
            <a href="#panduan" className="py-2 transition hover:text-white">
              Spesifikasi OBS
            </a>
          </nav>

          <a
            href="#room-code-input"
            className="hidden sm:inline-flex min-h-[38px] items-center rounded-md bg-[var(--blue-team)] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-blue-500"
          >
            Masuk Room
          </a>
        </div>
      </header>

      <main>
        {/* Primary Broadcast Control Deck: 5-col Launcher + 7-col Broadcast Monitor */}
        <section
          id="workspace"
          className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-12"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left 5 Columns: Headline + Operator Deck + Recent Rooms */}
            <div className="lg:col-span-5 space-y-5">
              <div className="space-y-3">
                <div className="font-mono-data text-[11px] font-semibold uppercase tracking-wider text-[var(--blue-bright)]">
                  TOURNAMENT DRAFT &amp; OVERLAY SYSTEM
                </div>
                <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight leading-[0.98] uppercase text-white">
                  Overlay Draft Pick Presisi untuk OBS Studio.
                </h1>
                <p className="text-sm sm:text-base leading-relaxed text-[var(--ink-secondary)]">
                  Kendalikan ban dan pick dari{" "}
                  <span className="font-mono-data text-xs text-white">/control/[room]</span>, lalu tampilkan hasilnya secara real-time di kanvas transparan{" "}
                  <span className="font-mono-data text-xs text-white">/overlay/[room]</span>{" "}
                  1920×1080 tanpa membocorkan klik operator.
                </p>
              </div>

              <RoomLauncher />
              <RecentRooms />
            </div>

            {/* Right 7 Columns: OBS Broadcast Monitor */}
            <div className="lg:col-span-7">
              <LiveDraftPreview />
            </div>
          </div>
        </section>

        {/* Bottom Visual Bento / Spec Cards */}
        <section
          id="panduan"
          className="border-t border-[var(--border-rack)] bg-[#0b0e15]/80"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="font-mono-data text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-1.5">
                  ARSITEKTUR &amp; KONFIGURASI SIARAN
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-white">
                  Siap Pakai di Ruang Produksi OBS
                </h2>
              </div>
              <p className="text-sm text-[var(--ink-secondary)] max-w-md">
                Dirancang ringan untuk komputer streaming dengan pemisahan total antara panel kendali dan layar output.
              </p>
            </div>

            <ObsSpecBento />
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border-rack)] bg-[#090b10]">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 py-6 text-xs text-[var(--ink-secondary)]">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="Logo Drafter"
              width={24}
              height={24}
              className="h-6 w-6 rounded object-cover border border-[var(--border-rack)]"
            />
            <span className="font-display text-base font-bold tracking-wider uppercase text-white">
              Drafter
            </span>
          </div>
          <span className="font-mono-data text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            MOBA DRAFT PICK OVERLAY &amp; CONTROL SYSTEM
          </span>
        </div>
      </footer>
    </div>
  );
}
