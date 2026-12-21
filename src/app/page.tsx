import Link from "next/link";
import {
  ArrowRight,
  Check,
  Image as ImageIcon,
  LayoutPanelLeft,
  Monitor,
  RefreshCw,
} from "lucide-react";
import { ObsGuideCopy } from "@/components/lobby/ObsGuideCopy";

const OVERLAY_MODES = [
  {
    number: "01",
    title: "Draft Pick (Dengan Cam Caster)",
    tag: "BAN & PICK PENUH",
    accent: "text-[#3B82F6]",
    description:
      "Menampilkan header turnamen, bar tim, indikator seri BO3/BO5, timer, slot ban 1-5, dan kartu pick hero di bagian bawah layar.",
    preview: "draft" as const,
  },
  {
    number: "02",
    title: "Draft Pick (Tanpa Cam Caster)",
    tag: "PITA ATAS RINGKAS",
    accent: "text-emerald-400",
    description:
      "Pita atas simetris yang ringkas di tengah sehingga slot ban dan tampilan draft bawaan game tetap terlihat penuh tanpa tertutup.",
    preview: "nocam" as const,
  },
  {
    number: "03",
    title: "Overlay In-Game",
    tag: "LIVE GAMEPLAY",
    accent: "text-[#6366F1]",
    description:
      "Bingkai minimap MLBB, celah atas transparan untuk HUD bawaan game, pita skor seri BO3/BO5, serta panel logo sponsor di kanan atas.",
    preview: "ingame" as const,
  },
];

const FEATURES = [
  {
    icon: Monitor,
    title: "3 Kanvas 1920×1080 Transparan",
    description:
      "Langsung masukkan ke Browser Source OBS Studio tanpa green screen, mulai dari fase draft hingga siaran in-game.",
  },
  {
    icon: LayoutPanelLeft,
    title: "Panel Operator 2 Tab Terpisah",
    description:
      "Pisahkan tab operasional live (Kontrol Draft) dan setup (Overlay & Branding) agar operator cepat menekan Undo, Swap Hero, dan Timer.",
  },
  {
    icon: ImageIcon,
    title: "Branding Logo & Seri BO3/BO5",
    description:
      "Upload atau tempel URL logo Tim Biru, Tim Merah, Turnamen, dan 2 Sponsor dengan kompresi otomatis serta indikator strip BO3/BO5.",
  },
  {
    icon: RefreshCw,
    title: "Mode 1 PC & Realtime Cloud",
    description:
      "Berjalan instan di satu PC tanpa internet via BroadcastChannel, atau lintas perangkat turnamen lewat sinkronisasi Realtime Cloud.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Buat Room di Studio",
    description:
      "Tentukan kode room, pilih game (MLBB / HoK) dan format draft, lalu salin link overlay yang dibutuhkan.",
  },
  {
    step: "02",
    title: "Pasang di OBS Studio",
    description:
      "Tambahkan URL Draft Pick, Tanpa Cam, atau In-Game ke Browser Source 1920×1080 dengan latar transparan.",
  },
  {
    step: "03",
    title: "Kendalikan Siaran Live",
    description:
      "Atur ban, pick, swap hero, timer, skor seri, serta logo turnamen secara real-time dari Panel Operator.",
  },
];

function OverlayMiniPreview({ type }: { type: "draft" | "nocam" | "ingame" }) {
  if (type === "draft") {
    return (
      <div
        aria-hidden="true"
        className="relative aspect-video w-full overflow-hidden rounded-lg border border-white/10 bg-[#090B10] p-3 flex flex-col justify-end gap-1.5"
      >
        <div className="mx-auto h-2.5 w-20 rounded-t-sm border border-b-0 border-white/10 bg-[#11141B]" />
        <div className="grid grid-cols-[1fr_36px_1fr] items-center gap-1.5">
          <div className="h-3.5 rounded-sm border-b-2 border-[#3B82F6] bg-[#11141B]" />
          <div className="h-3.5 rounded-sm border border-white/15 bg-[#11141B]" />
          <div className="h-3.5 rounded-sm border-b-2 border-[#E11D48] bg-[#11141B]" />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <span
                key={`lp-b-${i}`}
                className={`h-2 w-2 rounded-[2px] border ${
                  i === 0 ? "border-[#3B82F6]" : "border-white/15"
                }`}
              />
            ))}
          </div>
          <div className="flex gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <span
                key={`lp-r-${i}`}
                className="h-2 w-2 rounded-[2px] border border-white/15"
              />
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <div className="grid grid-cols-5 gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <span
                key={`lpp-b-${i}`}
                className="h-6 rounded-[2px] border border-white/10 bg-[#10131A]"
              />
            ))}
          </div>
          <div className="grid grid-cols-5 gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <span
                key={`lpp-r-${i}`}
                className="h-6 rounded-[2px] border border-white/10 bg-[#10131A]"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (type === "nocam") {
    return (
      <div
        aria-hidden="true"
        className="relative aspect-video w-full overflow-hidden rounded-lg border border-white/10 bg-[#090B10] px-6"
      >
        <div className="mx-auto flex max-w-[170px] items-start justify-center">
          <div className="h-4 w-4 shrink-0 rounded-bl-sm border-b border-l border-white/15 bg-[#11151E]" />
          <div className="h-4 flex-1 border-b-2 border-b-[#3B82F6] border-l border-white/10 bg-[#0F131C]" />
          <div className="h-6 w-9 shrink-0 rounded-b-md border border-t-0 border-white/15 bg-[#11151E]" />
          <div className="h-4 flex-1 border-r border-b-2 border-white/10 border-b-[#E11D48] bg-[#0F131C]" />
          <div className="h-4 w-4 shrink-0 rounded-br-sm border-r border-b border-white/15 bg-[#11151E]" />
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="relative aspect-video w-full overflow-hidden rounded-lg border border-white/10 bg-[#090B10]"
    >
      <div className="flex items-start justify-between">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-br-md border-r border-b border-white/20">
          <span className="font-mono-data text-[6px] text-slate-400">
            MINIMAP
          </span>
        </div>
        <div className="flex min-w-0 flex-1 items-start">
          <div className="h-4 w-4 shrink-0 rounded-br-md border-r border-b border-white/15 bg-[#11151E]" />
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="h-2.5" />
            <div className="flex items-start">
              <div className="h-3 flex-1 rounded-bl-md border-t border-l border-white/10 border-b-2 border-b-[#3B82F6] bg-[#0F131C]" />
              <div className="h-4 w-4 shrink-0 rounded-b-md border border-t-0 border-white/15 bg-[#11151E]" />
              <div className="h-3 flex-1 rounded-br-md border-t border-r border-white/10 border-b-2 border-b-[#E11D48] bg-[#0F131C]" />
            </div>
          </div>
          <div className="h-4 w-4 shrink-0 rounded-bl-md border-b border-l border-white/15 bg-[#11151E]" />
        </div>
        <div className="flex h-6 w-12 shrink-0 items-center justify-center rounded-bl-md border-b border-l border-white/15 bg-[#0F131C]">
          <span className="font-mono-data text-[6px] text-slate-400">
            SPONSOR
          </span>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="font-jakarta min-h-screen bg-[#090B10] text-slate-50">
      {/* Minimalist Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090B10]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="Logo Drafter"
              width={32}
              height={32}
              className="h-8 w-8 rounded-md border border-white/10 object-cover"
            />
            <span className="text-base font-extrabold tracking-wide text-white uppercase sm:text-lg">
              Drafter
            </span>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="flex items-center gap-5 text-xs font-medium text-slate-400 sm:gap-8 sm:text-sm"
          >
            <a
              href="#overlay-modes"
              className="inline-flex min-h-[44px] items-center transition-colors hover:text-white"
            >
              3 Mode Overlay
            </a>
            <a
              href="#fitur"
              className="inline-flex min-h-[44px] items-center transition-colors hover:text-white"
            >
              Fitur
            </a>
            <a
              href="#obs-setup"
              className="inline-flex min-h-[44px] items-center transition-colors hover:text-white"
            >
              Cara Kerja OBS
            </a>
          </nav>

          <Link
            href="/studio"
            className="inline-flex min-h-[40px] shrink-0 items-center rounded-md bg-white px-3.5 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-slate-200 sm:px-4 sm:text-sm"
          >
            Buka Studio
          </Link>
        </div>
      </header>

      <main>
        {/* Hero Section (Centered) */}
        <section className="mx-auto max-w-4xl px-4 pt-20 pb-20 text-center sm:px-6 sm:pt-28 sm:pb-24">
          <p className="mb-5 text-[11px] font-semibold tracking-[0.2em] text-slate-400 uppercase sm:text-xs">
            DRAFTER FOR OBS STUDIO
          </p>

          <h1 className="mx-auto mb-6 max-w-3xl text-3xl font-bold tracking-tight text-white leading-[1.12] sm:text-5xl md:text-[56px]">
            Draft Pick &amp; In-Game Overlay Turnamen MOBA untuk{" "}
            <span className="text-[#2563EB]">OBS Studio.</span>
          </h1>

          <p className="mx-auto mb-10 max-w-[58ch] text-base leading-relaxed text-slate-400 sm:text-lg">
            Satu panel operator untuk mengendalikan 3 layar siaran 1920×1080 transparan: Draft Pick penuh, Draft Tanpa Cam, hingga pita atas In-Game tanpa bocor klik ke live stream.
          </p>

          <div className="flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <Link
              href="/studio"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500 sm:w-auto"
            >
              Mulai Buat Room
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href="#obs-setup"
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md border border-white/15 bg-[#0E131D] px-6 py-3 text-sm font-medium text-slate-100 transition-colors hover:border-white/25 hover:bg-white/[0.05] sm:w-auto"
            >
              Lihat Dokumentasi OBS
            </a>
          </div>

          {/* Minimalist Checklist */}
          <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-slate-400 sm:text-sm">
            <li className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>3 Mode Overlay 1920×1080</span>
            </li>
            <li aria-hidden="true" className="hidden text-slate-600 sm:inline">
              ·
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>Branding Logo &amp; Sponsor</span>
            </li>
            <li aria-hidden="true" className="hidden text-slate-600 sm:inline">
              ·
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>Sinkronisasi Instan</span>
            </li>
          </ul>
        </section>

        {/* 3 MODE OVERLAY */}
        <section id="overlay-modes" className="border-t border-white/10">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <h2 className="mb-2 text-xs font-semibold tracking-[0.16em] text-slate-400 uppercase">
                  3 MODE OVERLAY SIARAN
                </h2>
                <p className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                  Satu Room, Tiga Layar Siap Pakai di OBS
                </p>
              </div>
              <Link
                href="/studio"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B82F6] transition-colors hover:text-blue-400"
              >
                <span>Coba di Room Studio</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {OVERLAY_MODES.map((item) => (
                <div
                  key={item.number}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#0E131D] p-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono-data text-xs font-semibold ${item.accent}`}
                      >
                        {item.number}
                      </span>
                      <span className="rounded border border-white/10 bg-[#090B10] px-2 py-0.5 font-mono-data text-[10px] font-medium text-slate-300 uppercase">
                        {item.tag}
                      </span>
                    </div>

                    <OverlayMiniPreview type={item.preview} />

                    <div className="space-y-1.5">
                      <h3 className="text-base font-semibold text-white">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-slate-400">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FITUR UTAMA */}
        <section id="fitur" className="border-t border-white/10">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <h2 className="mb-8 text-xs font-semibold tracking-[0.16em] text-slate-400 uppercase">
              FITUR UTAMA
            </h2>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="rounded-xl border border-white/10 bg-[#0E131D] p-6"
                  >
                    <Icon
                      className="mb-4 h-5 w-5 text-blue-400"
                      aria-hidden="true"
                    />
                    <h3 className="mb-2 text-base font-semibold text-white">
                      {feature.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-400">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CARA KERJA */}
        <section id="obs-setup" className="border-t border-white/10">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <h2 className="text-xs font-semibold tracking-[0.16em] text-slate-400 uppercase">
                CARA KERJA
              </h2>
              <ObsGuideCopy />
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {WORKFLOW_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-white/10 bg-[#0E131D] p-6"
                >
                  <div className="mb-3 flex items-center gap-2 text-base font-semibold text-white">
                    <span className="font-mono-data text-sm font-semibold text-[#2563EB]">
                      {item.step}
                    </span>
                    <span className="text-slate-600" aria-hidden="true">
                      /
                    </span>
                    <h3>{item.title}</h3>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-400">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Minimalist Footer */}
      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-slate-400 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="Logo Drafter"
              width={24}
              height={24}
              className="h-6 w-6 rounded border border-white/10 object-cover"
            />
            <span className="text-sm font-bold tracking-wide text-white uppercase">
              Drafter
            </span>
          </div>
          <span>MOBA Draft Pick &amp; In-Game Overlay System</span>
        </div>
      </footer>
    </div>
  );
}
