import { ArchitectureShowcase } from "@/components/lobby/ArchitectureShowcase";
import { BroadcastStudio } from "@/components/lobby/BroadcastStudio";
import { ObsChecklist } from "@/components/lobby/ObsChecklist";
import { RoomLauncher } from "@/components/lobby/RoomLauncher";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[var(--bg-obsidian)] text-[var(--ink-primary)] studio-spotlight">
      {/* Glassy Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#080b10]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 h-16">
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
            <a href="#studio" className="transition hover:text-white">
              Studio Interaktif
            </a>
            <a href="#buat-room" className="transition hover:text-white">
              Buat Room
            </a>
            <a href="#cara-kerja" className="transition hover:text-white">
              Arsitektur
            </a>
            <a href="#obs-setup" className="transition hover:text-white">
              OBS Studio
            </a>
          </nav>

          <a
            href="#buat-room"
            className="rounded-lg bg-[var(--blue-team)] px-4 py-2 text-xs sm:text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            Buka Room
          </a>
        </div>

        {/* Mobile Quick Jump Bar */}
        <nav className="flex md:hidden items-center justify-around border-t border-white/[0.06] px-2 py-2 text-xs font-medium text-[var(--ink-secondary)]">
          <a href="#studio" className="px-2 py-1 hover:text-white">
            Studio
          </a>
          <a href="#buat-room" className="px-2 py-1 hover:text-white">
            Buat Room
          </a>
          <a href="#cara-kerja" className="px-2 py-1 hover:text-white">
            Arsitektur
          </a>
          <a href="#obs-setup" className="px-2 py-1 hover:text-white">
            OBS
          </a>
        </nav>
      </header>

      <main>
        {/* Asymmetric Opening: Headline + Studio */}
        <section id="studio" className="mx-auto max-w-7xl px-4 sm:px-6 pt-10 pb-16 sm:pt-14 sm:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end mb-8 sm:mb-10">
            <div className="lg:col-span-7">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold tracking-tight leading-[0.98] uppercase text-white">
                Kontrol Draft Pick &amp; Overlay OBS dalam Satu Studio.
              </h1>
            </div>
            <div className="lg:col-span-5 space-y-4">
              <p className="text-sm sm:text-base leading-relaxed text-[var(--ink-secondary)]">
                Ubah nama tim, ganti tema overlay, uji Ban/Pick dengan efek suara, hingga tukar posisi hero (Swap) langsung di studio interaktif di bawah sebelum membuka room siaran Anda.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="#buat-room"
                  className="rounded-xl bg-[var(--blue-team)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
                >
                  Buat Room Siaran
                </a>
                <a
                  href="#obs-setup"
                  className="rounded-xl border border-white/15 bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/[0.07]"
                >
                  Panduan OBS
                </a>
              </div>
            </div>
          </div>

          <BroadcastStudio />
        </section>

        {/* Room Launcher */}
        <section id="buat-room" className="border-t border-white/[0.08] bg-[#0a0e16]">
          <div className="mx-auto max-w-2xl px-4 sm:px-6 py-16 sm:py-24">
            <div className="text-center mb-8 sm:mb-10">
              <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-white mb-3">
                Mulai Sesi Draft Baru
              </h2>
              <p className="text-sm sm:text-base text-[var(--ink-secondary)]">
                Buat kode room, pilih game serta mode urutan draft, lalu buka Panel Operator atau salin tautan Overlay OBS.
              </p>
            </div>

            <RoomLauncher />
          </div>
        </section>

        {/* Interactive Architecture Showcase */}
        <section id="cara-kerja" className="border-t border-white/[0.08]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16 sm:py-24">
            <div className="max-w-xl mb-10">
              <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-white mb-3">
                Satu Sesi, Dua Layar Terpisah
              </h2>
              <p className="text-sm sm:text-base text-[var(--ink-secondary)] leading-relaxed">
                Pilih komponen di bawah untuk melihat cara kerja Panel Operator, Overlay OBS, dan jalur sinkronisasinya.
              </p>
            </div>

            <ArchitectureShowcase />
          </div>
        </section>

        {/* Interactive OBS Studio Checklist */}
        <section id="obs-setup" className="border-t border-white/[0.08] bg-[#0a0e16]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-5 space-y-4">
                <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-white">
                  Integrasi OBS Studio
                </h2>
                <p className="text-sm sm:text-base text-[var(--ink-secondary)] leading-relaxed">
                  Tidak memerlukan plugin tambahan. Klik setiap langkah di samping untuk menandai progres setup OBS Anda.
                </p>
              </div>

              <div className="lg:col-span-7">
                <ObsChecklist />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.08]">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 py-8 text-sm text-[var(--ink-secondary)]">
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
