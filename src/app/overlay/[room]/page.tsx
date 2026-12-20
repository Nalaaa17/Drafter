"use client";

import { use, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import mlbbHeroes from "@/data/mlbb.json";
import { getDraftOrder, type DraftMode, type GameType } from "@/lib/draftOrder";
import {
  createInitialSession,
  loadLocalSession,
  subscribeSession,
  type DraftSessionState,
} from "@/lib/syncChannel";

interface Hero {
  id: string;
  name: string;
  role: string;
  accent: string;
  abbr: string;
}

const HERO_MAP = new Map<string, Hero>(
  (mlbbHeroes as Hero[]).map((h) => [h.id, h])
);

export default function OverlayRoomPage({
  params,
}: {
  params: Promise<{ room: string }>;
}) {
  const { room } = use(params);
  const searchParams = useSearchParams();
  const game = (searchParams.get("game") as GameType) || "mlbb";
  const mode = (searchParams.get("mode") as DraftMode) || "tournament";

  const [session, setSession] = useState<DraftSessionState>(() =>
    createInitialSession(room, game, mode)
  );
  const [nowTick, setNowTick] = useState<number>(0);

  useEffect(() => {
    const saved = loadLocalSession(room);
    if (saved) setSession(saved);
    const unsub = subscribeSession(room, (updated) => {
      setSession(updated);
    });
    const timer = setInterval(() => setNowTick(Date.now()), 200);
    return () => {
      unsub();
      clearInterval(timer);
    };
  }, [room]);

  const draftOrder = useMemo(() => getDraftOrder(session.draft_mode), [session.draft_mode]);
  const currentStep =
    session.current_phase < draftOrder.length ? draftOrder[session.current_phase] : null;

  const displaySeconds = useMemo(() => {
    if (session.is_paused || !session.timer_end_at) {
      return session.remaining_seconds;
    }
    const diff = Math.ceil((new Date(session.timer_end_at).getTime() - nowTick) / 1000);
    return Math.max(0, diff);
  }, [session.is_paused, session.timer_end_at, session.remaining_seconds, nowTick]);

  const banSlots = session.draft_mode === "tournament" ? 5 : 3;

  return (
    <div
      className="relative h-[1080px] w-[1920px] overflow-hidden select-none"
      style={{ backgroundColor: "transparent" }}
    >
      <div className="absolute inset-x-12 bottom-10 flex flex-col gap-4">
        {/* Team Score & Phase Header */}
        <div className="grid grid-cols-[1fr_240px_1fr] items-center gap-4">
          <div className="flex items-center justify-between rounded border border-blue-500/50 bg-[#0b1529]/92 px-6 py-3">
            <span className="font-display text-3xl font-extrabold uppercase tracking-wide text-blue-100">
              {session.blue_team_name}
            </span>
            <span className="font-mono-data text-3xl font-bold text-blue-300">
              {session.blue_score}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center rounded border border-[var(--border-bright)] bg-[#0a0d12]/95 py-2.5">
            <div className="flex items-center gap-1.5 mb-0.5">
              <img
                src="/logo.jpg"
                alt="Drafter"
                className="h-4 w-4 rounded-sm object-cover"
              />
              <span className="font-mono-data text-xs font-bold tracking-widest text-[var(--tally-amber)]">
                {currentStep ? currentStep.label : "DRAFT SELESAI"}
              </span>
            </div>
            <span className="font-mono-data text-4xl font-bold text-white">
              {String(displaySeconds).padStart(2, "0")}
            </span>
          </div>

          <div className="flex items-center justify-between rounded border border-rose-500/50 bg-[#2a0c16]/92 px-6 py-3">
            <span className="font-mono-data text-3xl font-bold text-rose-300">
              {session.red_score}
            </span>
            <span className="font-display text-3xl font-extrabold uppercase tracking-wide text-rose-100">
              {session.red_team_name}
            </span>
          </div>
        </div>

        {/* Picks & Bans Row */}
        <div className="grid grid-cols-2 gap-8">
          {/* Blue Side */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              {Array.from({ length: banSlots }).map((_, idx) => {
                const heroId = session.bans.blue[idx];
                const hero = heroId ? HERO_MAP.get(heroId) : null;
                const isActive =
                  currentStep?.team === "blue" &&
                  currentStep.action === "ban" &&
                  currentStep.slotIndex === idx;
                return (
                  <div
                    key={`b-ban-${idx}`}
                    className={`relative flex h-14 w-14 items-center justify-center rounded border bg-[#0a0d12]/90 ${
                      isActive ? "border-[var(--blue-bright)] ring-2 ring-blue-400/50" : "border-slate-700"
                    }`}
                  >
                    {hero && (
                      <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="relative flex h-full w-full items-center justify-center"
                      >
                        <span className="font-display text-lg font-bold text-slate-400 grayscale">
                          {hero.abbr}
                        </span>
                        <X className="absolute h-8 w-8 text-[var(--red-team)] stroke-[2.5]" />
                      </motion.div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-5 gap-2.5">
              {Array.from({ length: 5 }).map((_, idx) => {
                const heroId = session.picks.blue[idx];
                const hero = heroId ? HERO_MAP.get(heroId) : null;
                const isActive =
                  currentStep?.team === "blue" &&
                  currentStep.action === "pick" &&
                  currentStep.slotIndex === idx;
                return (
                  <div
                    key={`b-pick-${idx}`}
                    className={`flex h-28 flex-col items-center justify-center rounded border bg-[#0a0d12]/90 p-2 ${
                      isActive ? "border-[var(--blue-bright)] ring-2 ring-blue-400/50" : "border-slate-700"
                    }`}
                  >
                    {hero ? (
                      <motion.div
                        initial={{ y: 12, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="flex flex-col items-center text-center"
                      >
                        <span
                          className="mb-1.5 flex h-10 w-10 items-center justify-center rounded font-display text-base font-bold text-slate-950"
                          style={{ backgroundColor: hero.accent }}
                        >
                          {hero.abbr}
                        </span>
                        <span className="text-sm font-bold text-white">{hero.name}</span>
                        <span className="font-mono-data text-[10px] uppercase text-slate-400">
                          {hero.role}
                        </span>
                      </motion.div>
                    ) : (
                      <span className="font-mono-data text-xs text-slate-600">PICK {idx + 1}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Red Side */}
          <div className="space-y-3">
            <div className="flex items-center justify-end gap-2">
              {Array.from({ length: banSlots }).map((_, idx) => {
                const heroId = session.bans.red[idx];
                const hero = heroId ? HERO_MAP.get(heroId) : null;
                const isActive =
                  currentStep?.team === "red" &&
                  currentStep.action === "ban" &&
                  currentStep.slotIndex === idx;
                return (
                  <div
                    key={`r-ban-${idx}`}
                    className={`relative flex h-14 w-14 items-center justify-center rounded border bg-[#0a0d12]/90 ${
                      isActive ? "border-[var(--red-bright)] ring-2 ring-rose-400/50" : "border-slate-700"
                    }`}
                  >
                    {hero && (
                      <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="relative flex h-full w-full items-center justify-center"
                      >
                        <span className="font-display text-lg font-bold text-slate-400 grayscale">
                          {hero.abbr}
                        </span>
                        <X className="absolute h-8 w-8 text-[var(--red-team)] stroke-[2.5]" />
                      </motion.div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-5 gap-2.5">
              {Array.from({ length: 5 }).map((_, idx) => {
                const heroId = session.picks.red[idx];
                const hero = heroId ? HERO_MAP.get(heroId) : null;
                const isActive =
                  currentStep?.team === "red" &&
                  currentStep.action === "pick" &&
                  currentStep.slotIndex === idx;
                return (
                  <div
                    key={`r-pick-${idx}`}
                    className={`flex h-28 flex-col items-center justify-center rounded border bg-[#0a0d12]/90 p-2 ${
                      isActive ? "border-[var(--red-bright)] ring-2 ring-rose-400/50" : "border-slate-700"
                    }`}
                  >
                    {hero ? (
                      <motion.div
                        initial={{ y: 12, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="flex flex-col items-center text-center"
                      >
                        <span
                          className="mb-1.5 flex h-10 w-10 items-center justify-center rounded font-display text-base font-bold text-slate-950"
                          style={{ backgroundColor: hero.accent }}
                        >
                          {hero.abbr}
                        </span>
                        <span className="text-sm font-bold text-white">{hero.name}</span>
                        <span className="font-mono-data text-[10px] uppercase text-slate-400">
                          {hero.role}
                        </span>
                      </motion.div>
                    ) : (
                      <span className="font-mono-data text-xs text-slate-600">PICK {idx + 1}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
