"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Copy, Dices, ExternalLink } from "lucide-react";
import type { DraftMode, GameType } from "@/lib/draftOrder";

export function RoomLauncher() {
  const router = useRouter();
  const [roomCode, setRoomCode] = useState("mpl-match-01");
  const [gameType, setGameType] = useState<GameType>("mlbb");
  const [draftMode, setDraftMode] = useState<DraftMode>("tournament");
  const [syncMode, setSyncMode] = useState<"realtime" | "offline">("offline");
  const [copied, setCopied] = useState(false);

  const sanitizedRoom =
    roomCode
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "-")
      .replace(/-+/g, "-") || "room-01";

  const queryParams = `game=${gameType}&mode=${draftMode}&sync=${syncMode}`;
  const controlPath = `/control/${sanitizedRoom}?${queryParams}`;
  const overlayPath = `/overlay/${sanitizedRoom}?${queryParams}`;

  function handleRandomRoom() {
    const suffix = Math.floor(100 + Math.random() * 900);
    setRoomCode(`arena-${suffix}`);
  }

  async function handleCopyOverlay() {
    const fullUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${overlayPath}`
        : overlayPath;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function handleOpenControl(e: React.FormEvent) {
    e.preventDefault();
    router.push(controlPath);
  }

  return (
    <form
      onSubmit={handleOpenControl}
      className="rounded-2xl border border-white/10 bg-[#0d121b] p-5 sm:p-8 shadow-[0_24px_80px_-20px_rgba(0,0,0,0.75)] space-y-6"
    >
      {/* Room Code */}
      <div>
        <label
          htmlFor="room-code-input"
          className="block text-sm font-medium text-[var(--ink-secondary)] mb-2"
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
            className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#080b10] px-4 py-2.5 font-mono-data text-sm text-white placeholder:text-[var(--ink-muted)] focus:border-blue-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleRandomRoom}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-[var(--ink-secondary)] transition hover:bg-white/[0.08] hover:text-white"
          >
            <Dices className="h-4 w-4" />
            Acak
          </button>
        </div>
      </div>

      {/* Game & Draft Mode */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="game-select"
            className="block text-sm font-medium text-[var(--ink-secondary)] mb-2"
          >
            Game MOBA
          </label>
          <select
            id="game-select"
            value={gameType}
            onChange={(e) => setGameType(e.target.value as GameType)}
            className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#080b10] px-4 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none"
          >
            <option value="mlbb">Mobile Legends (MLBB)</option>
            <option value="hok">Honor of Kings (HoK Preset)</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="mode-select"
            className="block text-sm font-medium text-[var(--ink-secondary)] mb-2"
          >
            Mode Draft
          </label>
          <select
            id="mode-select"
            value={draftMode}
            onChange={(e) => setDraftMode(e.target.value as DraftMode)}
            className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#080b10] px-4 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none"
          >
            <option value="tournament">Tournament (10-Ban MPL)</option>
            <option value="ranked">Ranked (6-Ban)</option>
          </select>
        </div>
      </div>

      {/* Sync Mode */}
      <div>
        <span className="block text-sm font-medium text-[var(--ink-secondary)] mb-2">
          Jalur Sinkronisasi
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setSyncMode("offline")}
            className={`min-h-[44px] rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
              syncMode === "offline"
                ? "border-blue-400/70 bg-blue-950/40 text-white"
                : "border-white/10 bg-[#080b10] text-[var(--ink-secondary)] hover:text-white"
            }`}
          >
            Mode 1 PC (Offline)
          </button>
          <button
            type="button"
            onClick={() => setSyncMode("realtime")}
            className={`min-h-[44px] rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
              syncMode === "realtime"
                ? "border-blue-400/70 bg-blue-950/40 text-white"
                : "border-white/10 bg-[#080b10] text-[var(--ink-secondary)] hover:text-white"
            }`}
          >
            Multi-Perangkat (Realtime)
          </button>
        </div>
      </div>

      {/* Primary Actions */}
      <div className="pt-1 flex flex-col sm:flex-row gap-3">
        <button
          type="submit"
          className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--blue-team)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 active:scale-[0.99]"
        >
          Buka Panel Operator
          <ArrowRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={handleCopyOverlay}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-medium text-white transition hover:bg-white/[0.08]"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-[var(--signal-green)]" />
              URL Tersalin
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              Salin URL Overlay OBS
            </>
          )}
        </button>
      </div>

      {/* Overlay URL Preview */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#080b10] px-4 py-3 text-xs">
        <span className="min-w-0 truncate font-mono-data text-[var(--ink-secondary)]">
          {overlayPath}
        </span>
        <a
          href={overlayPath}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 font-medium text-[var(--blue-bright)] hover:underline"
        >
          Pratinjau
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </form>
  );
}
