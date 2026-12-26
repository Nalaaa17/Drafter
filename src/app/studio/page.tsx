import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { RecentRooms } from "@/components/lobby/RecentRooms";
import { RoomLauncher } from "@/components/lobby/RoomLauncher";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function StudioPage() {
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

          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "min-h-[40px] border-white/15 bg-[#0F131C] text-xs font-medium text-slate-200 hover:border-white/25 hover:bg-white/[0.05]"
            )}
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Kembali ke Beranda
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 sm:py-14">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Buat atau Buka Room Draft
          </h1>
          <p className="max-w-2xl text-sm text-slate-400 sm:text-base">
            Atur kode room, pilih game MOBA dan mode draft, lalu buka Panel Operator atau salin tautan Overlay Live Streaming.
          </p>
        </div>

        <RoomLauncher />
        <RecentRooms />
      </main>
    </div>
  );
}
