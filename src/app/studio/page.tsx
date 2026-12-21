import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { RecentRooms } from "@/components/lobby/RecentRooms";
import { RoomLauncher } from "@/components/lobby/RoomLauncher";

export default function StudioPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-obsidian)] text-[var(--ink-primary)]">
      {/* Minimal Header */}
      <header className="border-b border-white/10 bg-[#09090b]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 sm:px-6 h-16">
          <Link href="/" className="flex items-center gap-3">
            <img
              src="/logo.jpg"
              alt="Logo Drafter"
              width={32}
              height={32}
              className="h-8 w-8 rounded-md object-cover border border-white/10"
            />
            <span className="font-display text-xl font-extrabold tracking-wide uppercase text-white">
              Drafter Studio
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-white/10 bg-[#111113] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition hover:border-white/20 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Beranda
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 sm:px-6 py-12 sm:py-16 space-y-8">
        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-white">
            Buat atau Buka Room Draft
          </h1>
          <p className="text-sm sm:text-base text-[var(--ink-secondary)]">
            Atur kode room, pilih game MOBA dan mode draft, lalu buka Panel Operator atau salin tautan Overlay OBS.
          </p>
        </div>

        <RoomLauncher />
        <RecentRooms />
      </main>
    </div>
  );
}
