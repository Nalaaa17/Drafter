"use client";

import { Suspense, use, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CountdownTimer } from "@/components/draft/CountdownTimer";
import { HeroCard } from "@/components/draft/HeroCard";
import { getDraftOrder, type DraftMode, type GameType } from "@/lib/draftOrder";
import { getHeroMapByGame } from "@/lib/heroes";
import {
  createInitialSession,
  fetchSessionState,
  subscribeSession,
  type DraftSessionState,
  type SyncMode,
} from "@/lib/syncChannel";

function OverlayRoomInner({ room }: { room: string }) {
  const searchParams = useSearchParams();
  const game: GameType = searchParams.get("game") === "hok" ? "hok" : "mlbb";
  const mode: DraftMode =
    searchParams.get("mode") === "ranked" ? "ranked" : "tournament";
  const syncMode: SyncMode =
    searchParams.get("sync") === "realtime" ? "realtime" : "offline";

  const [session, setSession] = useState<DraftSessionState>(() =>
    createInitialSession(room, game, mode)
  );

  useEffect(() => {
    let active = true;
    void fetchSessionState(room, syncMode).then((saved) => {
      if (active && saved) {
        setSession(saved);
      }
    });

    const unsub = subscribeSession(room, syncMode, (updated) => {
      setSession(updated);
    });
    return () => {
      active = false;
      unsub();
    };
  }, [room, syncMode]);

  const heroMap = useMemo(
    () => getHeroMapByGame(session.game_type),
    [session.game_type]
  );

  const draftOrder = useMemo(
    () => getDraftOrder(session.draft_mode),
    [session.draft_mode]
  );
  const currentStep =
    session.current_phase < draftOrder.length
      ? draftOrder[session.current_phase]
      : null;

  const banSlots = session.draft_mode === "tournament" ? 5 : 3;

  return (
    <div
      className="relative h-[1080px] w-[1920px] overflow-hidden select-none"
      style={{ backgroundColor: "transparent" }}
    >
      <div className="absolute inset-x-12 bottom-10 flex flex-col gap-4">
        {/* Team Score & Synchronized Phase Timer */}
        <div className="grid grid-cols-[1fr_240px_1fr] items-center gap-4">
          <div className="flex items-center justify-between rounded-lg border border-blue-500/50 bg-[#0b1529]/92 px-6 py-3">
            <span className="font-display text-3xl font-extrabold uppercase tracking-wide text-blue-100">
              {session.blue_team_name}
            </span>
            <span className="font-mono-data text-3xl font-bold text-blue-300">
              {session.blue_score}
            </span>
          </div>

          <CountdownTimer
            variant="overlay"
            timerEndAt={session.timer_end_at}
            isPaused={session.is_paused}
            remainingSeconds={session.remaining_seconds}
            phaseLabel={currentStep ? currentStep.label : "DRAFT SELESAI"}
            team={currentStep?.team ?? null}
          />

          <div className="flex items-center justify-between rounded-lg border border-rose-500/50 bg-[#2a0c16]/92 px-6 py-3">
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
                const hero = heroId ? heroMap.get(heroId) ?? null : null;
                return (
                  <HeroCard
                    key={`b-ban-${idx}`}
                    variant="overlay-ban"
                    hero={hero}
                    team="blue"
                    slotIndex={idx}
                    size="lg"
                    isActive={
                      currentStep?.team === "blue" &&
                      currentStep.action === "ban" &&
                      currentStep.slotIndex === idx
                    }
                  />
                );
              })}
            </div>

            <div className="grid grid-cols-5 gap-2.5">
              {Array.from({ length: 5 }).map((_, idx) => {
                const heroId = session.picks.blue[idx];
                const hero = heroId ? heroMap.get(heroId) ?? null : null;
                return (
                  <HeroCard
                    key={`b-pick-${idx}`}
                    variant="overlay-pick"
                    hero={hero}
                    team="blue"
                    slotIndex={idx}
                    size="lg"
                    isActive={
                      currentStep?.team === "blue" &&
                      currentStep.action === "pick" &&
                      currentStep.slotIndex === idx
                    }
                  />
                );
              })}
            </div>
          </div>

          {/* Red Side */}
          <div className="space-y-3">
            <div className="flex items-center justify-end gap-2">
              {Array.from({ length: banSlots }).map((_, idx) => {
                const heroId = session.bans.red[idx];
                const hero = heroId ? heroMap.get(heroId) ?? null : null;
                return (
                  <HeroCard
                    key={`r-ban-${idx}`}
                    variant="overlay-ban"
                    hero={hero}
                    team="red"
                    slotIndex={idx}
                    size="lg"
                    isActive={
                      currentStep?.team === "red" &&
                      currentStep.action === "ban" &&
                      currentStep.slotIndex === idx
                    }
                  />
                );
              })}
            </div>

            <div className="grid grid-cols-5 gap-2.5">
              {Array.from({ length: 5 }).map((_, idx) => {
                const heroId = session.picks.red[idx];
                const hero = heroId ? heroMap.get(heroId) ?? null : null;
                return (
                  <HeroCard
                    key={`r-pick-${idx}`}
                    variant="overlay-pick"
                    hero={hero}
                    team="red"
                    slotIndex={idx}
                    size="lg"
                    isActive={
                      currentStep?.team === "red" &&
                      currentStep.action === "pick" &&
                      currentStep.slotIndex === idx
                    }
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OverlayRoomPage({
  params,
}: {
  params: Promise<{ room: string }>;
}) {
  const { room } = use(params);
  return (
    <Suspense fallback={null}>
      <OverlayRoomInner room={room} />
    </Suspense>
  );
}
