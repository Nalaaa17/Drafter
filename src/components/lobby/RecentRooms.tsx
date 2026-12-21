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
    <section className="rounded-xl border border-white/10 bg-[#0E131D] overflow-hidden">
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-3.5">
        <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-300 uppercase">
          <History className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          Room Terakhir
        </span>
        <span className="font-mono-data text-xs text-slate-400">
          {rooms.length} tersimpan
        </span>
      </div>

      <ul className="divide-y divide-white/10">
        {rooms.map((room) => {
          const query = `game=${room.game_type}&mode=${room.draft_mode}`;
          return (
            <li
              key={room.room_code}
              className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 transition-colors hover:bg-white/[0.02]"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate font-mono-data text-sm font-semibold text-white">
                    {room.room_code}
                  </span>
                  <span className="rounded border border-white/10 bg-[#090B10] px-1.5 py-0.5 font-mono-data text-[10px] text-slate-400 uppercase">
                    {room.game_type} · {room.draft_mode}
                  </span>
                </div>
                <div className="mt-0.5 truncate text-xs text-slate-400">
                  {room.blue_team_name} vs {room.red_team_name}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/control/${room.room_code}?${query}`}
                  className="inline-flex min-h-[36px] items-center rounded-md bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
                >
                  Operator
                </Link>
                <a
                  href={`/overlay/${room.room_code}?${query}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-white/15 bg-[#090B10] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-white/25 hover:text-white"
                >
                  Overlay
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => handleRemove(room.room_code)}
                  aria-label={`Hapus riwayat ${room.room_code}`}
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-white/[0.05] hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
