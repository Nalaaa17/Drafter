import Link from "next/link";
import {
  ArrowRight,
  Image as ImageIcon,
  LayoutPanelLeft,
  Monitor,
  RefreshCw,
} from "lucide-react";
import { STREAMING_APPS } from "@/lib/streamingApps";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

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
      "Langsung masukkan ke Browser Source atau Link Source tanpa green screen, mulai dari fase draft hingga siaran in-game.",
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
      "Tentukan kode room, pilih game (MLBB / HoK) dan format draft, lalu salin tautan overlay yang dibutuhkan.",
  },
  {
    step: "02",
    title: "Pasang di Aplikasi Live",
    description:
      "Tambahkan URL overlay ke Browser Source, Link Source, atau Web Input (1920×1080 transparan) di aplikasi streaming Anda.",
  },
  {
    step: "03",
    title: "Kendalikan Siaran Live",
    description:
      "Atur ban, pick, swap hero, timer, skor seri, serta logo turnamen secara real-time dari Panel Operator.",
  },
];

const HERO_BLUE_BANS = [
  { name: "Valentina", img: "/heroes/mlbb/valentina.webp" },
  { name: "Zhuxin", img: "/heroes/mlbb/zhuxin.webp" },
  { name: "Joy", img: "/heroes/mlbb/joy.webp" },
  { name: "Harith", img: "/heroes/mlbb/harith.webp" },
  { name: "Mathilda", img: "/heroes/mlbb/mathilda.webp" },
];

const HERO_RED_BANS = [
  { name: "Suyou", img: "/heroes/mlbb/suyou.webp" },
  { name: "Lukas", img: "/heroes/mlbb/lukas.webp" },
  { name: "Kalea", img: "/heroes/mlbb/kalea.webp" },
  { name: "Nolan", img: "/heroes/mlbb/nolan.webp" },
  { name: "Chip", img: "/heroes/mlbb/chip.webp" },
];

const HERO_BLUE_PICKS = [
  { name: "Tigreal", img: "/heroes/mlbb/tigreal.webp" },
  { name: "Kagura", img: "/heroes/mlbb/kagura.webp" },
  { name: "Fanny", img: "/heroes/mlbb/fanny.webp" },
  { name: "Beatrix", img: "/heroes/mlbb/beatrix.webp" },
  { name: "Chou", img: "/heroes/mlbb/chou.webp" },
];

const HERO_RED_PICKS = [
  { name: "Khufra", img: "/heroes/mlbb/khufra.webp" },
  { name: "Ling", img: "/heroes/mlbb/ling.webp" },
  { name: "Lunox", img: "/heroes/mlbb/lunox.webp" },
  { name: "Claude", img: "/heroes/mlbb/claude.webp" },
  { name: "Arlott", img: "/heroes/mlbb/arlott.webp" },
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
              href="#kompatibilitas"
              className="inline-flex min-h-[44px] items-center transition-colors hover:text-white"
            >
              Kompatibilitas
            </a>
            <a
              href="#cara-kerja"
              className="inline-flex min-h-[44px] items-center transition-colors hover:text-white"
            >
              Cara Kerja
            </a>
          </nav>

          <Link
            href="/studio"
            className={cn(
              buttonVariants(),
              "min-h-[40px] shrink-0 bg-white text-zinc-950 hover:bg-slate-200"
            )}
          >
            Buka Studio
          </Link>
        </div>
      </header>

      <main>
        {/* Hero Section (Centered Editorial + Full-Width Broadcast Frame) */}
        <section
          className="relative overflow-hidden px-4 pt-14 pb-16 sm:px-6 sm:pt-20 sm:pb-24"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 75% 45% at 50% 0%, rgba(37, 99, 235, 0.13), transparent 70%)",
          }}
        >
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="mx-auto mb-5 text-3xl font-bold tracking-tight text-white leading-[1.1] sm:text-5xl md:text-[54px]">
              Overlay Turnamen MOBA
              <br />
              untuk <span className="text-[#3B82F6]">Siaran Live.</span>
            </h1>

            <p className="mx-auto mb-8 max-w-[58ch] text-base leading-relaxed text-slate-400 sm:text-lg">
              Kendalikan Draft Pick, skor seri, timer, dan In-Game HUD transparan 1920×1080 secara real-time di OBS, TikTok Live Studio, Streamlabs, PRISM Live, dan vMix.
            </p>

            <div className="flex items-center justify-center">
              <Link
                href="/studio"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "min-h-[44px] bg-[#2563EB] px-7 text-sm font-semibold text-white hover:bg-blue-500"
                )}
              >
                Mulai Buat Room
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Wide Broadcast Showcase Frame */}
          <div className="mx-auto mt-12 max-w-5xl">
            <div className="rounded-2xl border border-white/10 bg-[#0D111A] p-2.5 sm:p-3.5">
              {/* Top Window Status Bar */}
              <div className="mb-2.5 flex items-center justify-between px-2 text-[11px] text-slate-400">
                <span className="font-mono-data tracking-wide">
                  1920×1080 · TRANSPARENT OVERLAY
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono-data text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                  LIVE SYNC
                </span>
              </div>

              {/* Simulated 16:9 Broadcast Draft Overlay */}
              <div className="rounded-xl border border-white/10 bg-[#090B10] p-3 sm:p-5 space-y-3">
                {/* Team Bars & Ban Slots Row */}
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-6">
                  {/* Blue Team + Bans */}
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="flex min-w-0 flex-1 items-center justify-between gap-3 rounded-md border border-white/10 border-l-2 border-l-[#3B82F6] bg-[#11151E] px-3 py-2">
                      <span className="truncate text-xs font-bold tracking-wide text-white uppercase sm:text-sm">
                        BLUE TEAM
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono-data text-[10px] text-slate-400">
                          BO5
                        </span>
                        <span className="flex gap-1">
                          <span className="h-3.5 w-1.5 rounded-[2px] bg-[#3B82F6]" />
                          <span className="h-3.5 w-1.5 rounded-[2px] bg-white/15" />
                          <span className="h-3.5 w-1.5 rounded-[2px] bg-white/15" />
                        </span>
                      </div>
                    </div>

                    <div className="hidden items-center gap-1 sm:flex">
                      {HERO_BLUE_BANS.map((hero) => (
                        <div
                          key={`hero-b-ban-${hero.name}`}
                          className="relative h-8 w-8 overflow-hidden rounded border border-white/10 bg-[#10131A]"
                        >
                          <img
                            src={hero.img}
                            alt={hero.name}
                            className="h-full w-full object-cover object-top grayscale brightness-75"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Red Bans + Red Team */}
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="hidden items-center gap-1 sm:flex">
                      {HERO_RED_BANS.map((hero) => (
                        <div
                          key={`hero-r-ban-${hero.name}`}
                          className="relative h-8 w-8 overflow-hidden rounded border border-white/10 bg-[#10131A]"
                        >
                          <img
                            src={hero.img}
                            alt={hero.name}
                            className="h-full w-full object-cover object-top grayscale brightness-75"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="flex min-w-0 flex-1 items-center justify-between gap-3 rounded-md border border-white/10 border-r-2 border-r-[#E11D48] bg-[#11151E] px-3 py-2">
                      <div className="flex items-center gap-1.5">
                        <span className="flex gap-1">
                          <span className="h-3.5 w-1.5 rounded-[2px] bg-white/15" />
                          <span className="h-3.5 w-1.5 rounded-[2px] bg-white/15" />
                          <span className="h-3.5 w-1.5 rounded-[2px] bg-white/15" />
                        </span>
                        <span className="font-mono-data text-[10px] text-slate-400">
                          BO5
                        </span>
                      </div>
                      <span className="truncate text-right text-xs font-bold tracking-wide text-white uppercase sm:text-sm">
                        RED TEAM
                      </span>
                    </div>
                  </div>
                </div>

                {/* 5v5 Hero Portraits + Center Timer */}
                <div className="grid grid-cols-1 items-stretch gap-3 lg:grid-cols-[1fr_116px_1fr]">
                  {/* Blue 5 Picks */}
                  <div className="grid grid-cols-5 gap-2">
                    {HERO_BLUE_PICKS.map((hero) => (
                      <div
                        key={`hero-b-pick-${hero.name}`}
                        className="relative flex h-24 items-end justify-center overflow-hidden rounded-lg border border-white/10 bg-[#10131A] sm:h-28"
                      >
                        <img
                          src={hero.img}
                          alt={hero.name}
                          className="absolute inset-0 h-full w-full object-cover object-top"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#090B10] via-[#090B10]/70 to-transparent"
                        />
                        <span className="relative z-10 pb-1.5 text-[10px] font-semibold text-white sm:text-xs">
                          {hero.name}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Center Timer Block */}
                  <div className="flex flex-row items-center justify-center gap-3 rounded-lg border border-white/10 bg-[#11151E] px-3 py-2 lg:flex-col lg:gap-1.5">
                    <span className="font-mono-data text-2xl font-bold leading-none text-white sm:text-3xl">
                      24
                    </span>
                    <span className="rounded bg-[#2563EB] px-2 py-0.5 font-mono-data text-[10px] font-semibold tracking-wider text-white uppercase">
                      BLUE PICK 3
                    </span>
                  </div>

                  {/* Red 5 Picks */}
                  <div className="grid grid-cols-5 gap-2">
                    {HERO_RED_PICKS.map((hero) => (
                      <div
                        key={`hero-r-pick-${hero.name}`}
                        className="relative flex h-24 items-end justify-center overflow-hidden rounded-lg border border-white/10 bg-[#10131A] sm:h-28"
                      >
                        <img
                          src={hero.img}
                          alt={hero.name}
                          className="absolute inset-0 h-full w-full object-cover object-top"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#090B10] via-[#090B10]/70 to-transparent"
                        />
                        <span className="relative z-10 pb-1.5 text-[10px] font-semibold text-white sm:text-xs">
                          {hero.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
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
                  Satu Room, Tiga Layar Siap Pakai di Aplikasi Live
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
                <Card
                  key={item.number}
                  className="border-white/10 bg-[#0F131C] py-5"
                >
                  <CardHeader className="px-5 pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono-data text-xs font-semibold ${item.accent}`}
                      >
                        {item.number}
                      </span>
                      <Badge
                        variant="outline"
                        className="border-white/10 bg-[#090B10] font-mono-data text-[10px] font-medium text-slate-300 uppercase"
                      >
                        {item.tag}
                      </Badge>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4 px-5">
                    <OverlayMiniPreview type={item.preview} />
                    <div className="space-y-1.5">
                      <CardTitle className="text-base font-semibold text-white">
                        {item.title}
                      </CardTitle>
                      <CardDescription className="text-sm leading-relaxed text-slate-400">
                        {item.description}
                      </CardDescription>
                    </div>
                  </CardContent>
                </Card>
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
                  <Card
                    key={feature.title}
                    className="border-white/10 bg-[#0F131C] py-6"
                  >
                    <CardContent className="px-6">
                      <Icon
                        className="mb-4 h-5 w-5 text-blue-400"
                        aria-hidden="true"
                      />
                      <CardTitle className="mb-2 text-base font-semibold text-white">
                        {feature.title}
                      </CardTitle>
                      <CardDescription className="text-sm leading-relaxed text-slate-400">
                        {feature.description}
                      </CardDescription>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* KOMPATIBEL DI MANA SAJA */}
        <section id="kompatibilitas" className="border-t border-white/10">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="mb-8 max-w-2xl space-y-2">
              <h2 className="text-xs font-semibold tracking-[0.16em] text-slate-400 uppercase">
                KOMPATIBEL DI MANA SAJA
              </h2>
              <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                Satu URL overlay transparan (<span className="font-mono-data text-white">1920×1080</span>), langsung jalan di berbagai software streaming tanpa plugin tambahan.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
              {STREAMING_APPS.map((app) => (
                <Card
                  key={app.name}
                  className="group border-white/10 bg-[#0F131C] py-5 transition-colors hover:border-white/25"
                >
                  <CardContent className="flex flex-col items-center justify-center gap-3 px-4 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-white/10 bg-[#090B10] p-2">
                      <img
                        src={app.icon}
                        alt={app.name}
                        width={40}
                        height={40}
                        className="h-10 w-10 object-contain opacity-85 transition-opacity group-hover:opacity-100"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="text-sm font-semibold text-white">
                        {app.name}
                      </h3>
                      <Badge
                        variant="outline"
                        className="border-white/10 bg-[#090B10] font-mono-data text-[10px] font-medium text-slate-300"
                      >
                        {app.sourceType}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <p className="mt-5 text-xs text-slate-400">
              Atur ukuran source ke 1920×1080 dan letakkan di atas layer Game Capture.
            </p>
          </div>
        </section>

        {/* CARA KERJA */}
        <section id="cara-kerja" className="border-t border-white/10">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <h2 className="mb-8 text-xs font-semibold tracking-[0.16em] text-slate-400 uppercase">
              CARA KERJA
            </h2>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {WORKFLOW_STEPS.map((item) => (
                <Card
                  key={item.step}
                  className="border-white/10 bg-[#0F131C] py-6"
                >
                  <CardContent className="px-6">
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
                  </CardContent>
                </Card>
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
