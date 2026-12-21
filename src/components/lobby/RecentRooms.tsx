"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, History, Trash2 } from "lucide-react";
import {
  listRecentLocalSessions,
  removeLocalSession,
  type DraftSessionState,
} from "@/lib/syncChannel";

export function RecentRooms() {
  const [rooms, setRooms] = useState<DraftSessionState[]>([]);

  useEffect(() => {
    setRooms(listRecentLocalSessions(5));
  }, []);

  if (rooms.length === 0) {
    return null;
  }

  function handleRemove(roomCode: string) {
    removeLocalSession(roomCode);
    setRooms((prev) => prev.filter((r) => r.room_code !== roomCode));
  }

  return (
    <div className="deck-panel rounded-lg overflow-hidden">
      <div className="flex items-center justify-between border-b border-[var(--border-rack)] bg-[#141923] px-4 py-2">
        <span className="inline-flex items-center gap-1.5 font-mono-data text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
          <History className="h-3.5 w-3.5" />
          ROOM TERAKHIR
        </span>
        <span className="font-mono-data text-[11px] text-[var(--ink-muted)]">
          {rooms.length} TERSIMPAN
        </span>
      </div>

      <ul className="divide-y divide-[var(--border-rack)]">
        {rooms.map((room) => {
          const query = `game=${room.game_type}&mode=${room.draft_mode}`;
          return (
            <li
              key={room.room_code}
              className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 transition hover:bg-white/[0.02]"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono-data text-sm font-semibold text-white truncate">
                    {room.room_code}
                  </span>
                  <span className="rounded border border-[var(--border-rack)] bg-[var(--bg-obsidian)] px-1.5 py-0.5 font-mono-data text-[10px] uppercase text-[var(--ink-secondary)]">
                    {room.game_type} • {room.draft_mode}
                  </span>
                </div>
                <div className="text-xs text-[var(--ink-secondary)] truncate mt-0.5">
                  {room.blue_team_name} vs {room.red_team_name}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <Link
                  href={`/control/${room.room_code}?${query}`}
                  className="inline-flex min-h-[34px] items-center rounded-md bg-[var(--blue-team)] px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-blue-500"
                >
                  Operator
                </Link>
                <a
                  href={`/overlay/${room.room_code}?${query}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[var(--border-rack)] bg-[var(--bg-obsidian)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-bright)] hover:text-white"
                >
                  Overlay
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={() => handleRemove(room.room_code)}
                  aria-label={`Hapus riwayat ${room.room_code}`}
                  className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-md text-[var(--ink-muted)] transition hover:bg-white/[0.05] hover:text-[var(--red-bright)]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
