"use client";

import { Suspense, use, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Trophy } from "lucide-react";
import { CustomDesignBackdrop } from "@/components/draft/CustomDesignBackdrop";
import { OverlayPreviewBackBar } from "@/components/draft/OverlayPreviewBackBar";
import type { DraftMode, GameType } from "@/lib/draftOrder";
import { getTeamInitials } from "@/lib/imageUtils";
import {
  createInitialSession,
  fetchSessionState,
  subscribeSession,
  type DraftSessionState,
  type SyncMode,
} from "@/lib/syncChannel";

function WingLogo({
  logoUrl,
  teamName,
  team,
}: {
  logoUrl: string;
  teamName: string;
  team: "blue" | "red";
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [logoUrl]);

  const trimmed = logoUrl.trim();
  const initials = getTeamInitials(teamName);
  const accentColor = team === "blue" ? "text-[#3B82F6]" : "text-[#E11D48]";

  if (trimmed && !failed) {
    return (
      <img
        src={trimmed}
        alt={teamName}
        onError={() => setFailed(true)}
        className="h-9 w-9 object-contain xl:h-10 xl:w-10"
      />
    );
  }

  return (
    <span className={`font-jakarta text-sm font-bold tracking-wider ${accentColor}`}>
      {initials}
    </span>
  );
}

function ShieldBadge({
  tournamentLogo,
  tournamentName,
  transparentFrame = false,
}: {
  tournamentLogo: string;
  tournamentName: string;
  transparentFrame?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [tournamentLogo]);

  const trimmed = tournamentLogo.trim();

  return (
    <div
      className={`relative z-20 flex h-13 w-16 shrink-0 items-center justify-center rounded-b-xl ${
        transparentFrame
          ? "bg-transparent border border-transparent drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]"
          : "border border-t-0 border-white/10 bg-[#11151E]/95 shadow-sm"
      }`}
    >
      {trimmed && !failed ? (
        <img
          src={trimmed}
          alt={tournamentName || "Logo Turnamen"}
          onError={() => setFailed(true)}
          className="h-8 w-8 object-contain"
        />
      ) : (
        <Trophy className="h-5 w-5 text-slate-300" aria-hidden="true" />
      )}
    </div>
  );
}

function SponsorLogoSlot({
  logoUrl,
  label,
  failed,
  onError,
}: {
  logoUrl: string;
  label: string;
  failed: boolean;
  onError: () => void;
}) {
  const trimmed = logoUrl.trim();
  if (!trimmed || failed) return null;

  return (
    <div className="flex h-9 w-22 items-center justify-center overflow-hidden rounded-md border border-white/10 bg-[#090B10]/70 px-2">
      <img
        src={trimmed}
        alt={label}
        onError={onError}
        className="max-h-7 max-w-full object-contain"
      />
    </div>
  );
}

function InGameOverlayInner({ room }: { room: string }) {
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
  const [sponsor1Failed, setSponsor1Failed] = useState(false);
  const [sponsor2Failed, setSponsor2Failed] = useState(false);

  useEffect(() => {
    setSponsor1Failed(false);
  }, [session.sponsorLogo1]);

  useEffect(() => {
    setSponsor2Failed(false);
  }, [session.sponsorLogo2]);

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

  const pipCount = session.bestOf === 3 ? 2 : 3;
  const hasSponsor =
    (session.sponsorLogo1.trim().length > 0 && !sponsor1Failed) ||
    (session.sponsorLogo2.trim().length > 0 && !sponsor2Failed);
  const isCustomActive =
    session.ingameUseCustomDesign &&
    session.ingameCustomDesignUrl.trim().length > 0;
  const hideFrame = isCustomActive && session.ingameHideDefaultFrame;

  return (
    <div
      className="font-jakarta relative h-screen w-full overflow-hidden select-none"
      style={{ backgroundColor: "transparent" }}
    >
      <CustomDesignBackdrop
        enabled={session.ingameUseCustomDesign}
        url={session.ingameCustomDesignUrl}
      />

      <OverlayPreviewBackBar
        room={room}
        query={`game=${session.game_type}&mode=${session.draft_mode}&sync=${syncMode}`}
        position="bottom-right"
      />

      {/* Unified Edge-to-Edge Top Broadcast Strip */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start"
        style={
          isCustomActive
            ? {
                transform: `translateY(${session.customDataOffsetY}px) scale(${session.customDataScale})`,
                transformOrigin: "top center",
              }
            : undefined
        }
      >
        {/* Top-Left: Optional Minimap Frame (Hidden if hideFrame is active) */}
        {session.showMinimapFrame && !hideFrame && (
          <div
            aria-hidden="true"
            className="relative h-[clamp(210px,16vw,310px)] w-[clamp(210px,16vw,310px)] shrink-0 rounded-br-xl border-r border-b border-white/15"
          >
            <span className="absolute top-2 left-2 h-3 w-3 rounded-tl-sm border-t border-l border-white/35" />
            <span className="absolute top-2 right-2 h-3 w-3 rounded-tr-sm border-t border-r border-white/35" />
            <span className="absolute bottom-2 left-2 h-3 w-3 rounded-bl-sm border-b border-l border-white/35" />
            <span className="absolute right-2 bottom-2 h-3 w-3 rounded-br-sm border-r border-b border-white/35" />
          </div>
        )}

        {/* Left Wing: Blue Team Logo */}
        <div
          className={`relative flex h-14 w-20 shrink-0 items-center justify-center rounded-br-xl xl:w-24 ${
            hideFrame
              ? "bg-transparent border-transparent drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]"
              : "border-r border-b border-white/10 border-b-[#3B82F6]/80 bg-[#11151E]/95"
          }`}
        >
          <WingLogo
            logoUrl={session.blueTeamLogo}
            teamName={session.blue_team_name}
            team="blue"
          />
        </div>

        {/* Center Span: Transparent Top HUD Gap + Smooth Team Bars & Center Badge */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* 100% Transparent Gap for Native In-Game HUD (Turret, Gold, Kills, Timer) */}
          <div style={{ height: `${Math.max(0, session.hudGapHeight)}px` }} />

          {/* Team Bar + Center Badge */}
          <div className="flex w-full items-start">
            {/* Left Team Bar (Blue) */}
            <div
              className={`flex h-11 min-w-0 flex-1 items-center justify-between gap-4 rounded-bl-xl px-5 ${
                hideFrame
                  ? "bg-transparent border-transparent [text-shadow:0_2px_6px_rgba(0,0,0,0.9)]"
                  : "border-t border-l border-white/10 border-b-2 border-b-[#3B82F6] bg-[#0F131C]/95"
              }`}
            >
              <span className="truncate text-sm font-bold tracking-wide text-white uppercase xl:text-base">
                {session.blue_team_name}
              </span>

              <div className="flex shrink-0 items-center gap-1.5">
                {Array.from({ length: pipCount }).map((_, idx) => {
                  const filled = idx < session.blue_score;
                  return (
                    <span
                      key={`blue-pip-${idx}`}
                      className={`h-4 w-1.5 rounded-sm ${
                        filled ? "bg-[#3B82F6]" : "bg-white/15"
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Center Tournament Badge */}
            <ShieldBadge
              tournamentLogo={session.tournamentLogo}
              tournamentName={session.tournamentName}
              transparentFrame={hideFrame}
            />

            {/* Right Team Bar (Red) */}
            <div
              className={`flex h-11 min-w-0 flex-1 items-center justify-between gap-4 rounded-br-xl px-5 ${
                hideFrame
                  ? "bg-transparent border-transparent [text-shadow:0_2px_6px_rgba(0,0,0,0.9)]"
                  : "border-t border-r border-white/10 border-b-2 border-b-[#E11D48] bg-[#0F131C]/95"
              }`}
            >
              <div className="flex shrink-0 items-center gap-1.5">
                {Array.from({ length: pipCount }).map((_, idx) => {
                  const filled = idx < session.red_score;
                  return (
                    <span
                      key={`red-pip-${idx}`}
                      className={`h-4 w-1.5 rounded-sm ${
                        filled ? "bg-[#E11D48]" : "bg-white/15"
                      }`}
                    />
                  );
                })}
              </div>

              <span className="truncate text-right text-sm font-bold tracking-wide text-white uppercase xl:text-base">
                {session.red_team_name}
              </span>
            </div>
          </div>
        </div>

        {/* Right Wing: Red Team Logo */}
        <div
          className={`relative flex h-14 w-20 shrink-0 items-center justify-center rounded-bl-xl xl:w-24 ${
            hideFrame
              ? "bg-transparent border-transparent drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]"
              : "border-b border-l border-white/10 border-b-[#E11D48]/80 bg-[#11151E]/95"
          }`}
        >
          <WingLogo
            logoUrl={session.redTeamLogo}
            teamName={session.red_team_name}
            team="red"
          />
        </div>

        {/* Top-Right: Sponsor Panel */}
        {hasSponsor && (
          <div
            className={`flex shrink-0 flex-col items-center gap-1 rounded-bl-xl px-3.5 py-2 ${
              hideFrame
                ? "bg-transparent border-transparent drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]"
                : "border-b border-l border-white/10 bg-[#0F131C]/95"
            }`}
          >
            <span className="text-[10px] font-semibold tracking-[0.2em] text-slate-400 uppercase">
              SPONSOR
            </span>
            <div className="flex items-center gap-2">
              <SponsorLogoSlot
                logoUrl={session.sponsorLogo1}
                label="Sponsor 1"
                failed={sponsor1Failed}
                onError={() => setSponsor1Failed(true)}
              />
              <SponsorLogoSlot
                logoUrl={session.sponsorLogo2}
                label="Sponsor 2"
                failed={sponsor2Failed}
                onError={() => setSponsor2Failed(true)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function InGameOverlayPage({
  params,
}: {
  params: Promise<{ room: string }>;
}) {
  const { room } = use(params);
  return (
    <Suspense fallback={null}>
      <InGameOverlayInner room={room} />
    </Suspense>
  );
}
