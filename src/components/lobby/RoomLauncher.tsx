"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Copy,
  Dices,
  ExternalLink,
  Monitor,
} from "lucide-react";
import type { DraftMode, GameType } from "@/lib/draftOrder";

const GAME_LABELS: Record<GameType, string> = {
  mlbb: "Mobile Legends (MLBB)",
  hok: "Honor of Kings (HoK)",
};

const MODE_LABELS: Record<DraftMode, string> = {
  tournament: "Tournament (10-Ban)",
  ranked: "Ranked (6-Ban)",
};

export function RoomLauncher() {
  const router = useRouter();
  const [roomCode, setRoomCode] = useState("mpl-match-01");
  const [gameType, setGameType] = useState<GameType>("mlbb");
  const [draftMode, setDraftMode] = useState<DraftMode>("tournament");
  const [syncMode, setSyncMode] = useState<"realtime" | "offline">("offline");
  const [copiedTarget, setCopiedTarget] = useState<
    "draft" | "nocam" | "ingame" | null
  >(null);

  const sanitizedRoom =
    roomCode
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "-")
      .replace(/-+/g, "-") || "room-01";

  const queryParams = `game=${gameType}&mode=${draftMode}&sync=${syncMode}`;
  const controlPath = `/control/${sanitizedRoom}?${queryParams}`;
  const overlayPath = `/overlay/${sanitizedRoom}?${queryParams}`;
  const nocamOverlayPath = `/overlay/${sanitizedRoom}/nocam?${queryParams}`;
  const ingameOverlayPath = `/overlay/${sanitizedRoom}/ingame?${queryParams}`;

  function handleRandomRoom() {
    const suffix = Math.floor(100 + Math.random() * 900);
    setRoomCode(`arena-${suffix}`);
  }

  async function handleCopyOverlay(target: "draft" | "nocam" | "ingame") {
    const path =
      target === "draft"
        ? overlayPath
        : target === "nocam"
          ? nocamOverlayPath
          : ingameOverlayPath;
    const fullUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${path}`
        : path;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedTarget(target);
      setTimeout(() => setCopiedTarget(null), 2000);
    } catch {
      setCopiedTarget(null);
    }
  }

  function handleOpenControl(e: React.FormEvent) {
    e.preventDefault();
    router.push(controlPath);
  }

  return (
    <form
      onSubmit={handleOpenControl}
      className="grid grid-cols-1 gap-6 lg:grid-cols-12"
    >
      {/* Left Column: Room Configuration */}
      <div className="rounded-xl border border-white/10 bg-[#0E131D] p-6 lg:col-span-7 space-y-6">
        <h2 className="text-base font-semibold text-white">
          Konfigurasi Room
        </h2>

        {/* Room Code */}
        <div>
          <label
            htmlFor="room-code-input"
            className="mb-2 block text-xs font-medium text-slate-300"
          >
            Kode Room
          </label>
          <div className="flex gap-2.5">
            <input
              id="room-code-input"
              type="text"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value)}
              placeholder="mis. mpl-match-01"
              className="min-h-[44px] w-full rounded-md border border-white/10 bg-[#090B10] px-3.5 py-2.5 font-mono-data text-sm text-white placeholder:text-slate-500 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/25 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleRandomRoom}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-md border border-white/15 bg-[#090B10] px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-white/25 hover:bg-white/[0.04] hover:text-white"
            >
              <Dices className="h-4 w-4" aria-hidden="true" />
              Acak
            </button>
          </div>
          <p className="mt-1.5 text-xs text-slate-400">
            Gunakan huruf kecil, angka, dan tanda hubung.
          </p>
        </div>

        {/* Game MOBA & Draft Mode */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="game-select"
              className="mb-2 block text-xs font-medium text-slate-300"
            >
              Game MOBA
            </label>
            <select
              id="game-select"
              value={gameType}
              onChange={(e) => setGameType(e.target.value as GameType)}
              className="min-h-[44px] w-full rounded-md border border-white/10 bg-[#090B10] px-3.5 py-2.5 text-sm text-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/25 focus:outline-none"
            >
              <option value="mlbb">Mobile Legends (MLBB)</option>
              <option value="hok">Honor of Kings (HoK)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="mode-select"
              className="mb-2 block text-xs font-medium text-slate-300"
            >
              Mode Draft
            </label>
            <select
              id="mode-select"
              value={draftMode}
              onChange={(e) => setDraftMode(e.target.value as DraftMode)}
              className="min-h-[44px] w-full rounded-md border border-white/10 bg-[#090B10] px-3.5 py-2.5 text-sm text-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/25 focus:outline-none"
            >
              <option value="tournament">Tournament (10-Ban)</option>
              <option value="ranked">Ranked (6-Ban)</option>
            </select>
          </div>
        </div>

        {/* Sync Mode Radio Cards */}
        <fieldset>
          <legend className="mb-2.5 block text-xs font-medium text-slate-300">
            Mode Sinkronisasi
          </legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              role="radio"
              aria-checked={syncMode === "offline"}
              onClick={() => setSyncMode("offline")}
              className={`flex min-h-[44px] items-start gap-3 rounded-lg border p-3.5 text-left transition-colors ${
                syncMode === "offline"
                  ? "border-[#2563EB] bg-[#2563EB]/10"
                  : "border-white/10 bg-[#090B10] hover:border-white/20"
              }`}
            >
              <span
                aria-hidden="true"
                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                  syncMode === "offline"
                    ? "border-[#2563EB] bg-[#2563EB]"
                    : "border-slate-500"
                }`}
              >
                {syncMode === "offline" && (
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                )}
              </span>
              <span className="space-y-1">
                <span className="block text-sm font-semibold text-white">
                  Mode 1 PC
                </span>
                <span className="block text-xs leading-relaxed text-slate-400">
                  Sinkronisasi lokal di browser yang sama (tanpa koneksi server luar).
                </span>
              </span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={syncMode === "realtime"}
              onClick={() => setSyncMode("realtime")}
              className={`flex min-h-[44px] items-start gap-3 rounded-lg border p-3.5 text-left transition-colors ${
                syncMode === "realtime"
                  ? "border-[#2563EB] bg-[#2563EB]/10"
                  : "border-white/10 bg-[#090B10] hover:border-white/20"
              }`}
            >
              <span
                aria-hidden="true"
                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                  syncMode === "realtime"
                    ? "border-[#2563EB] bg-[#2563EB]"
                    : "border-slate-500"
                }`}
              >
                {syncMode === "realtime" && (
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                )}
              </span>
              <span className="space-y-1">
                <span className="block text-sm font-semibold text-white">
                  Realtime Cloud
                </span>
                <span className="block text-xs leading-relaxed text-slate-400">
                  Sinkronisasi lintas perangkat/PC lewat internet secara instan.
                </span>
              </span>
            </button>
          </div>
        </fieldset>
      </div>

      {/* Right Column: Match Summary & OBS Output */}
      <div className="flex flex-col justify-between gap-6 rounded-xl border border-white/10 bg-[#0E131D] p-6 lg:col-span-5">
        <div>
          <h2 className="mb-4 text-base font-semibold text-white">
            Ringkasan &amp; Output OBS
          </h2>

          <dl className="divide-y divide-white/10 text-sm">
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-slate-400">Kode Room</dt>
              <dd className="truncate font-mono-data font-medium text-white">
                {sanitizedRoom}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-slate-400">Game</dt>
              <dd className="font-medium text-slate-200">
                {GAME_LABELS[gameType]}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-slate-400">Mode</dt>
              <dd className="font-medium text-slate-200">
                {MODE_LABELS[draftMode]}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-slate-400">Sinkronisasi</dt>
              <dd className="font-medium text-slate-200">
                {syncMode === "offline" ? "Mode 1 PC" : "Realtime Cloud"}
              </dd>
            </div>
          </dl>
        </div>

        <div className="space-y-4">
          <button
            type="submit"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
          >
            Buka Panel Operator
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="space-y-3">
            {/* 1. Overlay Draft Pick (Dengan Caster) */}
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-300">
                Overlay Draft Pick (Dengan Caster)
              </span>
              <div className="rounded-md border border-white/10 bg-[#090B10] px-3 py-2 font-mono-data text-xs text-slate-300">
                <p className="truncate">{overlayPath}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyOverlay("draft")}
                  className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-md border border-white/15 bg-[#090B10] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-white/25 hover:bg-white/[0.04] hover:text-white"
                >
                  {copiedTarget === "draft" ? (
                    <>
                      <Check
                        className="h-3.5 w-3.5 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>Tersalin ✓</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Salin URL</span>
                    </>
                  )}
                </button>

                <a
                  href={overlayPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-md border border-white/15 bg-[#090B10] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-white/25 hover:bg-white/[0.04] hover:text-white"
                >
                  <span>Pratinjau</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* 2. Overlay Draft Pick (Tanpa Caster) */}
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-300">
                Overlay Draft Pick (Tanpa Caster)
              </span>
              <div className="rounded-md border border-white/10 bg-[#090B10] px-3 py-2 font-mono-data text-xs text-slate-300">
                <p className="truncate">{nocamOverlayPath}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyOverlay("nocam")}
                  className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-md border border-white/15 bg-[#090B10] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-white/25 hover:bg-white/[0.04] hover:text-white"
                >
                  {copiedTarget === "nocam" ? (
                    <>
                      <Check
                        className="h-3.5 w-3.5 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>Tersalin ✓</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Salin URL</span>
                    </>
                  )}
                </button>

                <a
                  href={nocamOverlayPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-md border border-white/15 bg-[#090B10] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-white/25 hover:bg-white/[0.04] hover:text-white"
                >
                  <span>Pratinjau</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* 3. Overlay In-Game */}
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-300">
                Overlay In-Game
              </span>
              <div className="rounded-md border border-white/10 bg-[#090B10] px-3 py-2 font-mono-data text-xs text-slate-300">
                <p className="truncate">{ingameOverlayPath}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyOverlay("ingame")}
                  className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-md border border-white/15 bg-[#090B10] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-white/25 hover:bg-white/[0.04] hover:text-white"
                >
                  {copiedTarget === "ingame" ? (
                    <>
                      <Check
                        className="h-3.5 w-3.5 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>Tersalin ✓</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Salin URL</span>
                    </>
                  )}
                </button>

                <a
                  href={ingameOverlayPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-md border border-white/15 bg-[#090B10] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-white/25 hover:bg-white/[0.04] hover:text-white"
                >
                  <span>Pratinjau</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-md border border-white/10 bg-[#090B10]/70 px-3 py-2 text-xs text-slate-400">
            <Monitor className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            <span>Browser Source · 1920 × 1080 · FPS 60</span>
          </div>
        </div>
      </div>
    </form>
  );
}
