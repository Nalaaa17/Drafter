"use client";

import { Suspense, use, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Trophy } from "lucide-react";
import { CustomDesignBackdrop } from "@/components/draft/CustomDesignBackdrop";
import { OverlayPreviewBackBar } from "@/components/draft/OverlayPreviewBackBar";
import { getDraftOrder, type DraftMode, type GameType } from "@/lib/draftOrder";
import { getTeamInitials } from "@/lib/imageUtils";
import {
  createInitialSession,
  fetchSessionState,
  subscribeSession,
  type DraftSessionState,
  type SyncMode,
} from "@/lib/syncChannel";

function TeamLogoBox({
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
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [logoUrl]);

  const trimmed = logoUrl.trim();
  const initials = getTeamInitials(teamName);
  const accentColor = team === "blue" ? "text-[#3B82F6]" : "text-[#E11D48]";

  return (
    <div
      className={`flex h-12 w-12 shrink-0 items-center justify-center ${
        transparentFrame
          ? "bg-transparent border-transparent drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]"
          : "border-b border-white/10 bg-[#11151E]/95"
      }`}
    >
      {trimmed && !failed ? (
        <img
          src={trimmed}
          alt={teamName}
          onError={() => setFailed(true)}
          className="h-8 w-8 object-contain"
        />
      ) : (
        <span className={`font-jakarta text-xs font-bold tracking-wider ${accentColor}`}>
          {initials}
        </span>
      )}
    </div>
  );
}

function CenterTimerShield({
  tournamentLogo,
  tournamentName,
  timerEndAt,
  isPaused,
  remainingSeconds,
  phaseLabel,
  team,
  transparentFrame = false,
}: {
  tournamentLogo: string;
  tournamentName: string;
  timerEndAt: string | null;
  isPaused: boolean;
  remainingSeconds: number;
  phaseLabel: string;
  team: "blue" | "red" | null;
  transparentFrame?: boolean;
}) {
  const [logoFailed, setLogoFailed] = useState(false);
  const [nowTick, setNowTick] = useState<number>(0);

  useEffect(() => {
    setLogoFailed(false);
  }, [tournamentLogo]);

  useEffect(() => {
    if (isPaused || !timerEndAt) return;
    setNowTick(Date.now());
    const id = setInterval(() => setNowTick(Date.now()), 250);
    return () => clearInterval(id);
  }, [isPaused, timerEndAt]);

  const displaySeconds = useMemo(() => {
    if (isPaused || !timerEndAt || nowTick === 0) {
      return Math.max(0, remainingSeconds);
    }
    const diff = Math.ceil((new Date(timerEndAt).getTime() - nowTick) / 1000);
    return Math.max(0, diff);
  }, [isPaused, timerEndAt, remainingSeconds, nowTick]);

  const isWarning = !isPaused && displaySeconds <= 5;
  const formatted = String(displaySeconds).padStart(2, "0");
  const trimmedLogo = tournamentLogo.trim();

  const phaseColor =
    team === "blue"
      ? "text-[#3B82F6]"
      : team === "red"
        ? "text-[#E11D48]"
        : "text-slate-300";

  return (
    <div
      className={`relative z-20 flex w-36 shrink-0 flex-col items-center justify-center rounded-b-2xl px-3 pt-2 pb-2.5 ${
        transparentFrame
          ? "bg-transparent border border-transparent [text-shadow:0_2px_6px_rgba(0,0,0,0.9)]"
          : "border border-t-0 border-white/10 bg-[#11151E]/95"
      }`}
    >
      {/* Small Tournament Logo */}
      <div className="mb-1 flex h-6 w-6 items-center justify-center">
        {trimmedLogo && !logoFailed ? (
          <img
            src={trimmedLogo}
            alt={tournamentName || "Logo Turnamen"}
            onError={() => setLogoFailed(true)}
            className="h-6 w-6 object-contain"
          />
        ) : (
          <Trophy className="h-4 w-4 text-slate-300" aria-hidden="true" />
        )}
      </div>

      {/* Sharp Tabular Timer */}
      <span
        className={`font-mono-data text-2xl font-bold leading-none tabular-nums ${
          isWarning ? "text-[#E11D48]" : "text-white"
        }`}
      >
        00:{formatted}
      </span>

      {/* Active Phase Label */}
      <span
        className={`mt-1 truncate max-w-full font-mono-data text-[10px] font-semibold tracking-widest uppercase ${phaseColor}`}
      >
        {phaseLabel}
      </span>
    </div>
  );
}

function NoCamOverlayInner({ room }: { room: string }) {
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

  const draftOrder = useMemo(
    () => getDraftOrder(session.draft_mode),
    [session.draft_mode]
  );
  const currentStep =
    session.current_phase < draftOrder.length
      ? draftOrder[session.current_phase]
      : null;

  const pipCount = session.bestOf === 3 ? 2 : 3;
  const isCustomActive =
    session.nocamUseCustomDesign &&
    session.nocamCustomDesignUrl.trim().length > 0;
  const hideFrame = isCustomActive && session.nocamHideDefaultFrame;

  return (
    <div
      className="font-jakarta relative h-screen w-full overflow-hidden select-none"
      style={{ backgroundColor: "transparent" }}
    >
      <CustomDesignBackdrop
        enabled={session.nocamUseCustomDesign}
        url={session.nocamCustomDesignUrl}
      />

      <OverlayPreviewBackBar
        room={room}
        query={`game=${session.game_type}&mode=${session.draft_mode}&sync=${syncMode}`}
        position="bottom-right"
      />

      {/* Top Symmetrical Draft Header Ribbon (Adjustable Width + Multi-line Wrap for Long Team Names) */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center px-6"
        style={
          isCustomActive
            ? {
                transform: `translateY(${session.customDataOffsetY}px) scale(${session.customDataScale})`,
                transformOrigin: "top center",
              }
            : undefined
        }
      >
        <div
          className="flex w-full items-start"
          style={{ maxWidth: `${session.nocamRibbonWidth}px` }}
        >
          {/* Left Square Team Logo */}
          <div
            className={`overflow-hidden rounded-bl-xl ${
              hideFrame ? "border-transparent" : "border-l border-white/10"
            }`}
          >
            <TeamLogoBox
              logoUrl={session.blueTeamLogo}
              teamName={session.blue_team_name}
              team="blue"
              transparentFrame={hideFrame}
            />
          </div>

          {/* Left Team Bar + BO3/BO5 Pips */}
          <div
            className={`flex min-h-12 min-w-0 flex-1 items-center justify-between gap-2.5 px-3.5 py-1.5 ${
              hideFrame
                ? "bg-transparent border-transparent [text-shadow:0_2px_6px_rgba(0,0,0,0.9)]"
                : "border-b-2 border-b-[#3B82F6] border-l border-white/10 bg-[#0F131C]/95"
            }`}
          >
            <span className="break-words text-xs font-bold leading-tight tracking-wide text-white uppercase sm:text-sm xl:text-base">
              {session.blue_team_name}
            </span>

            <div className="flex shrink-0 items-center gap-1">
              {Array.from({ length: pipCount }).map((_, idx) => {
                const filled = idx < session.blue_score;
                return (
                  <span
                    key={`nocam-blue-pip-${idx}`}
                    className={`h-4 w-1.5 rounded-sm ${
                      filled ? "bg-[#3B82F6]" : "bg-white/15"
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Center Shield (Tournament Logo + Timer + Phase) */}
          <CenterTimerShield
            tournamentLogo={session.tournamentLogo}
            tournamentName={session.tournamentName}
            timerEndAt={session.timer_end_at}
            isPaused={session.is_paused}
            remainingSeconds={session.remaining_seconds}
            phaseLabel={currentStep ? currentStep.label : "DRAFT SELESAI"}
            team={currentStep?.team ?? null}
            transparentFrame={hideFrame}
          />

          {/* Right Team Bar + BO3/BO5 Pips */}
          <div
            className={`flex min-h-12 min-w-0 flex-1 items-center justify-between gap-2.5 px-3.5 py-1.5 ${
              hideFrame
                ? "bg-transparent border-transparent [text-shadow:0_2px_6px_rgba(0,0,0,0.9)]"
                : "border-r border-b-2 border-white/10 border-b-[#E11D48] bg-[#0F131C]/95"
            }`}
          >
            <div className="flex shrink-0 items-center gap-1">
              {Array.from({ length: pipCount }).map((_, idx) => {
                const filled = idx < session.red_score;
                return (
                  <span
                    key={`nocam-red-pip-${idx}`}
                    className={`h-4 w-1.5 rounded-sm ${
                      filled ? "bg-[#E11D48]" : "bg-white/15"
                    }`}
                  />
                );
              })}
            </div>

            <span className="break-words text-right text-xs font-bold leading-tight tracking-wide text-white uppercase sm:text-sm xl:text-base">
              {session.red_team_name}
            </span>
          </div>

          {/* Right Square Team Logo */}
          <div
            className={`overflow-hidden rounded-br-xl ${
              hideFrame ? "border-transparent" : "border-r border-white/10"
            }`}
          >
            <TeamLogoBox
              logoUrl={session.redTeamLogo}
              teamName={session.red_team_name}
              team="red"
              transparentFrame={hideFrame}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NoCamOverlayPage({
  params,
}: {
  params: Promise<{ room: string }>;
}) {
  const { room } = use(params);
  return (
    <Suspense fallback={null}>
      <NoCamOverlayInner room={room} />
    </Suspense>
  );
}
