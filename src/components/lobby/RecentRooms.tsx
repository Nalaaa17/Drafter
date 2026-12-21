"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Trash2 } from "lucide-react";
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
    <div className="space-y-2.5">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
        Room Terakhir
      </h2>
      <ul className="divide-y divide-[var(--border-rack)] rounded-xl border border-[var(--border-rack)] bg-[var(--bg-rack)]">
        {rooms.map((room) => {
          const query = `game=${room.game_type}&mode=${room.draft_mode}`;
          return (
            <li
              key={room.room_code}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono-data text-sm font-semibold text-white truncate">
                    {room.room_code}
                  </span>
                  <span className="font-mono-data text-[11px] uppercase text-[var(--ink-muted)]">
                    {room.game_type} / {room.draft_mode}
                  </span>
                </div>
                <div className="text-xs text-[var(--ink-secondary)] truncate">
                  {room.blue_team_name} vs {room.red_team_name}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/control/${room.room_code}?${query}`}
                  className="inline-flex min-h-[36px] items-center rounded-lg bg-[var(--blue-team)] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-500"
                >
                  Operator
                </Link>
                <a
                  href={`/overlay/${room.room_code}?${query}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--border-rack)] bg-[var(--bg-obsidian)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-white"
                >
                  Overlay
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={() => handleRemove(room.room_code)}
                  aria-label={`Hapus riwayat ${room.room_code}`}
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[var(--ink-muted)] transition hover:bg-white/[0.05] hover:text-[var(--red-bright)]"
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
