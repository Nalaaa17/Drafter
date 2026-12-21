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
      className="rounded-xl border border-[var(--border-rack)] bg-[var(--bg-rack)] p-5 sm:p-6 space-y-4"
    >
      <div>
        <label
          htmlFor="room-code-input"
          className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5"
        >
          Kode Room
        </label>
        <div className="flex gap-2">
          <input
            id="room-code-input"
            type="text"
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value)}
            placeholder="mis. mpl-match-01"
            className="min-h-[44px] w-full rounded-lg border border-[var(--border-rack)] bg-[var(--bg-obsidian)] px-3.5 py-2 font-mono-data text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--blue-bright)] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleRandomRoom}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border-rack)] bg-[var(--bg-panel)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-secondary)] transition hover:border-[var(--border-bright)] hover:text-white"
          >
            <Dices className="h-4 w-4" />
            Acak
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="game-select"
            className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5"
          >
            Game MOBA
          </label>
          <select
            id="game-select"
            value={gameType}
            onChange={(e) => setGameType(e.target.value as GameType)}
            className="min-h-[44px] w-full rounded-lg border border-[var(--border-rack)] bg-[var(--bg-obsidian)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:border-[var(--blue-bright)] focus:outline-none"
          >
            <option value="mlbb">Mobile Legends (MLBB)</option>
            <option value="hok">Honor of Kings (HoK Preset)</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="mode-select"
            className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5"
          >
            Mode Draft
          </label>
          <select
            id="mode-select"
            value={draftMode}
            onChange={(e) => setDraftMode(e.target.value as DraftMode)}
            className="min-h-[44px] w-full rounded-lg border border-[var(--border-rack)] bg-[var(--bg-obsidian)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:border-[var(--blue-bright)] focus:outline-none"
          >
            <option value="tournament">Tournament (10-Ban)</option>
            <option value="ranked">Ranked (6-Ban)</option>
          </select>
        </div>
      </div>

      <div>
        <span className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5">
          Jalur Sinkronisasi
        </span>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setSyncMode("offline")}
            className={`min-h-[44px] rounded-lg border px-3 py-2 text-xs font-semibold transition ${
              syncMode === "offline"
                ? "border-[var(--blue-bright)] bg-blue-950/45 text-white"
                : "border-[var(--border-rack)] bg-[var(--bg-obsidian)] text-[var(--ink-secondary)] hover:text-white"
            }`}
          >
            Mode 1 PC (Offline)
          </button>
          <button
            type="button"
            onClick={() => setSyncMode("realtime")}
            className={`min-h-[44px] rounded-lg border px-3 py-2 text-xs font-semibold transition ${
              syncMode === "realtime"
                ? "border-[var(--blue-bright)] bg-blue-950/45 text-white"
                : "border-[var(--border-rack)] bg-[var(--bg-obsidian)] text-[var(--ink-secondary)] hover:text-white"
            }`}
          >
            Multi-Perangkat (Realtime)
          </button>
        </div>
      </div>

      <div className="pt-1 flex flex-col sm:flex-row gap-2.5">
        <button
          type="submit"
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-[var(--blue-team)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
        >
          Buka Panel Operator
          <ArrowRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={handleCopyOverlay}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--border-bright)] bg-[var(--bg-panel)] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#202b3b]"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-[var(--signal-green)]" />
              URL Tersalin
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              Salin URL OBS
            </>
          )}
        </button>
      </div>

      <div className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--border-rack)] text-xs text-[var(--ink-secondary)]">
        <span className="min-w-0 truncate font-mono-data">{overlayPath}</span>
        <a
          href={overlayPath}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 font-semibold text-[var(--blue-bright)] hover:underline"
        >
          Pratinjau
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </form>
  );
}
