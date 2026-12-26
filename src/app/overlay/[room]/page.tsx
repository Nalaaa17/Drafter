"use client";

import { Suspense, use, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CountdownTimer } from "@/components/draft/CountdownTimer";
import { CustomDesignBackdrop } from "@/components/draft/CustomDesignBackdrop";
import { HeroCard } from "@/components/draft/HeroCard";
import { OverlayPreviewBackBar } from "@/components/draft/OverlayPreviewBackBar";
import { getDraftOrder, type DraftMode, type GameType } from "@/lib/draftOrder";
import { getHeroMapByGame } from "@/lib/heroes";
import {
  createInitialSession,
  fetchSessionState,
  subscribeSession,
  type DraftSessionState,
  type SyncMode,
} from "@/lib/syncChannel";

function getTeamInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "TM";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function TeamLogoSlot({
  logoUrl,
  teamName,
  team,
  transparentFrame = false,
}: {
  logoUrl: string;
  teamName: string;
  team: "blue" | "red";
  transparentFrame?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [logoUrl]);

  const trimmed = logoUrl.trim();
  const initials = getTeamInitials(teamName);
  const accentText = team === "blue" ? "text-[#3B82F6]" : "text-[#E11D48]";

  return (
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md ${
        transparentFrame
          ? "bg-transparent border border-transparent drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]"
          : "border border-white/10 bg-white/[0.04]"
      }`}
    >
      {trimmed && !imgFailed ? (
        <img
          src={trimmed}
          alt={teamName}
          onError={() => setImgFailed(true)}
          className="h-9 w-9 object-contain"
        />
      ) : (
        <span className={`font-jakarta text-xs font-bold tracking-wider ${accentText}`}>
          {initials}
        </span>
      )}
    </div>
  );
}

function TournamentHeader({
  tournamentName,
  matchStage,
  tournamentLogo,
  transparentFrame = false,
}: {
  tournamentName: string;
  matchStage: string;
  tournamentLogo: string;
  transparentFrame?: boolean;
}) {
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    setLogoFailed(false);
  }, [tournamentLogo]);

  const hasName = tournamentName.trim().length > 0;
  const hasStage = matchStage.trim().length > 0;
  if (!hasName && !hasStage) {
    return null;
  }

  const trimmedLogo = tournamentLogo.trim();

  return (
    <div className="flex justify-center">
      <div
        className={`inline-flex items-center gap-3 rounded-t-lg px-5 py-1.5 ${
          transparentFrame
            ? "bg-transparent border border-transparent [text-shadow:0_2px_6px_rgba(0,0,0,0.9)]"
            : "border border-b-0 border-white/10 bg-[#11141B]/95"
        }`}
      >
        {trimmedLogo && !logoFailed && (
          <img
            src={trimmedLogo}
            alt=""
            onError={() => setLogoFailed(true)}
            className="h-7 w-7 shrink-0 object-contain"
          />
        )}
        <div className="text-center">
          {hasName && (
            <div className="font-jakarta text-sm font-bold tracking-wide text-white uppercase leading-tight">
              {tournamentName.trim()}
            </div>
          )}
          {hasStage && (
            <div className="font-jakarta text-xs font-medium tracking-wide text-slate-300 uppercase leading-tight">
              {matchStage.trim()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function OverlayRoomInner({ room }: { room: string }) {
  const searchParams = useSearchParams();
  const hasExplicitGame = searchParams.get("game") !== null;
  const hasExplicitMode = searchParams.get("mode") !== null;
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
        setSession({
          ...saved,
          game_type: hasExplicitGame ? game : saved.game_type,
          draft_mode: hasExplicitMode ? mode : saved.draft_mode,
        });
      }
    });

    const unsub = subscribeSession(room, syncMode, (updated) => {
      setSession(updated);
    });
    return () => {
      active = false;
      unsub();
    };
  }, [room, syncMode, game, mode, hasExplicitGame, hasExplicitMode]);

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
  const pipCount = session.bestOf === 3 ? 2 : 3;
  const isCustomActive =
    session.draftUseCustomDesign &&
    session.draftCustomDesignUrl.trim().length > 0;
  const hideFrame = isCustomActive && session.draftHideDefaultFrame;

  return (
    <div
      className="font-jakarta relative h-screen w-full overflow-hidden select-none"
      style={{ backgroundColor: "transparent" }}
    >
      <CustomDesignBackdrop
        enabled={session.draftUseCustomDesign}
        url={session.draftCustomDesignUrl}
      />

      <OverlayPreviewBackBar
        room={room}
        query={`game=${session.game_type}&mode=${session.draft_mode}&sync=${syncMode}`}
        position="top-right"
      />

      <div
        className="absolute inset-x-6 bottom-6 z-10 flex flex-col xl:inset-x-12 xl:bottom-10"
        style={
          isCustomActive
            ? {
                transform: `translateY(${session.customDataOffsetY}px) scale(${session.customDataScale})`,
                transformOrigin: "bottom center",
              }
            : undefined
        }
      >
        {/* Centered Tournament Header (Hidden if both name & stage are empty) */}
        <TournamentHeader
          tournamentName={session.tournamentName}
          matchStage={session.matchStage}
          tournamentLogo={session.tournamentLogo}
          transparentFrame={hideFrame}
        />

        <div className="flex flex-col gap-4">
          {/* Team Bars & Synchronized Phase Timer */}
          <div className="grid grid-cols-[1fr_220px_1fr] items-stretch gap-4">
            {/* Blue Team */}
            <div
              className={`flex items-center justify-between gap-4 rounded-lg px-5 py-3 ${
                hideFrame
                  ? "bg-transparent border border-transparent [text-shadow:0_2px_6px_rgba(0,0,0,0.9)]"
                  : "border border-white/10 border-b-2 border-b-[#3B82F6] bg-[#11141B]/95"
              }`}
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <TeamLogoSlot
                  logoUrl={session.blueTeamLogo}
                  teamName={session.blue_team_name}
                  team="blue"
                  transparentFrame={hideFrame}
                />
                <span className="truncate text-2xl font-bold tracking-wide text-white uppercase">
                  {session.blue_team_name}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {Array.from({ length: pipCount }).map((_, idx) => {
                  const filled = idx < session.blue_score;
                  return (
                    <span
                      key={`draft-blue-pip-${idx}`}
                      className={`h-6 w-2 rounded-sm ${
                        filled ? "bg-[#3B82F6]" : "bg-white/15"
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Center Timer */}
            <CountdownTimer
              variant="overlay"
              transparentFrame={hideFrame}
              timerEndAt={session.timer_end_at}
              isPaused={session.is_paused}
              remainingSeconds={session.remaining_seconds}
              phaseLabel={currentStep ? currentStep.label : "DRAFT SELESAI"}
              team={currentStep?.team ?? null}
            />

            {/* Red Team */}
            <div
              className={`flex items-center justify-between gap-4 rounded-lg px-5 py-3 ${
                hideFrame
                  ? "bg-transparent border border-transparent [text-shadow:0_2px_6px_rgba(0,0,0,0.9)]"
                  : "border border-white/10 border-b-2 border-b-[#E11D48] bg-[#11141B]/95"
              }`}
            >
              <div className="flex shrink-0 items-center gap-1.5">
                {Array.from({ length: pipCount }).map((_, idx) => {
                  const filled = idx < session.red_score;
                  return (
                    <span
                      key={`draft-red-pip-${idx}`}
                      className={`h-6 w-2 rounded-sm ${
                        filled ? "bg-[#E11D48]" : "bg-white/15"
                      }`}
                    />
                  );
                })}
              </div>
              <div className="flex min-w-0 items-center gap-3.5">
                <span className="truncate text-right text-2xl font-bold tracking-wide text-white uppercase">
                  {session.red_team_name}
                </span>
                <TeamLogoSlot
                  logoUrl={session.redTeamLogo}
                  teamName={session.red_team_name}
                  team="red"
                  transparentFrame={hideFrame}
                />
              </div>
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
                      transparentFrame={hideFrame}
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
                      transparentFrame={hideFrame}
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
                      transparentFrame={hideFrame}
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
                      transparentFrame={hideFrame}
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
