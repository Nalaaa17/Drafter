"use client";

import { Suspense, use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowLeftRight,
  RotateCcw,
  Search,
  Undo2,
} from "lucide-react";
import { CountdownTimer } from "@/components/draft/CountdownTimer";
import { HeroCard, type HeroItem } from "@/components/draft/HeroCard";
import { OverlaySelectorCards } from "@/components/control/OverlaySelectorCards";
import { TournamentSettingsPanel } from "@/components/control/TournamentSettingsPanel";
import { getDraftOrder, type DraftMode, type GameType } from "@/lib/draftOrder";
import { getHeroesByGame, getRolesByGame } from "@/lib/heroes";
import {
  createInitialSession,
  fetchSessionState,
  publishSession,
  subscribeSession,
  type ConnectionStatus,
  type DraftSessionState,
  type SyncMode,
} from "@/lib/syncChannel";

function StatusBadge({ status }: { status: ConnectionStatus }) {
  const config: Record<
    ConnectionStatus,
    { label: string; dotClass: string; textClass: string }
  > = {
    connected: {
      label: "Connected",
      dotClass: "bg-[var(--signal-green)]",
      textClass: "text-emerald-300",
    },
    reconnecting: {
      label: "Reconnecting",
      dotClass: "bg-[var(--tally-amber)]",
      textClass: "text-amber-300",
    },
    offline: {
      label: "Local Offline Mode",
      dotClass: "bg-[var(--ink-muted)]",
      textClass: "text-[var(--ink-secondary)]",
    },
    unconfigured: {
      label: "Supabase Belum Diatur",
      dotClass: "bg-[var(--red-bright)]",
      textClass: "text-rose-300",
    },
  };

  const current = config[status];

  return (
    <span className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-rack)] bg-[var(--bg-obsidian)] px-2.5 py-1.5 text-xs font-medium">
      <span className={`h-2 w-2 rounded-full ${current.dotClass}`} />
      <span className={current.textClass}>{current.label}</span>
    </span>
  );
}

function ControlRoomInner({ room }: { room: string }) {
  const searchParams = useSearchParams();
  const game: GameType = searchParams.get("game") === "hok" ? "hok" : "mlbb";
  const mode: DraftMode =
    searchParams.get("mode") === "ranked" ? "ranked" : "tournament";
  const syncMode: SyncMode =
    searchParams.get("sync") === "realtime" ? "realtime" : "offline";

  const [session, setSession] = useState<DraftSessionState>(() =>
    createInitialSession(room, game, mode)
  );
  const [status, setStatus] = useState<ConnectionStatus>(
    syncMode === "realtime" ? "reconnecting" : "offline"
  );
  const [activeTab, setActiveTab] = useState<"draft" | "branding">("draft");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");

  const [swapMode, setSwapMode] = useState(false);
  const [swapOrigin, setSwapOrigin] = useState<{
    team: "blue" | "red";
    slotIndex: number;
  } | null>(null);

  useEffect(() => {
    let active = true;
    void fetchSessionState(room, syncMode).then((saved) => {
      if (!active) return;
      if (saved) {
        const gameChanged = saved.game_type !== game;
        const modeChanged = saved.draft_mode !== mode;
        if (gameChanged || modeChanged) {
          const updated: DraftSessionState = {
            ...saved,
            game_type: game,
            draft_mode: mode,
            ...(gameChanged
              ? {
                  bans: { blue: [], red: [] },
                  picks: { blue: [], red: [] },
                  current_phase: 0,
                  timer_end_at: null,
                  is_paused: true,
                  remaining_seconds: 30,
                }
              : {}),
            updated_at: new Date().toISOString(),
          };
          setSession(updated);
          if (gameChanged) setRoleFilter("all");
          void publishSession(updated, syncMode);
        } else {
          setSession(saved);
        }
      } else {
        const initial = createInitialSession(room, game, mode);
        setSession(initial);
        void publishSession(initial, syncMode);
      }
    });

    const unsub = subscribeSession(
      room,
      syncMode,
      (updated) => setSession(updated),
      (nextStatus) => setStatus(nextStatus)
    );

    return () => {
      active = false;
      unsub();
    };
  }, [room, game, mode, syncMode]);

  const heroes = useMemo(
    () => getHeroesByGame(session.game_type),
    [session.game_type]
  );
  const heroMap = useMemo(
    () => new Map(heroes.map((h) => [h.id, h])),
    [heroes]
  );
  const roles = useMemo(
    () => getRolesByGame(session.game_type),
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

  const bannedSet = useMemo(
    () => new Set([...session.bans.blue, ...session.bans.red]),
    [session.bans]
  );
  const pickedSet = useMemo(
    () => new Set([...session.picks.blue, ...session.picks.red]),
    [session.picks]
  );

  const filteredHeroes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return heroes.filter((h) => {
      const matchesSearch = !q || h.name.toLowerCase().includes(q);
      const matchesRole = roleFilter === "all" || h.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [heroes, search, roleFilter]);

  function commit(next: DraftSessionState) {
    const stamped = { ...next, updated_at: new Date().toISOString() };
    setSession(stamped);
    void publishSession(stamped, syncMode);
  }

  function handleSelectHero(hero: HeroItem) {
    if (!currentStep || bannedSet.has(hero.id) || pickedSet.has(hero.id)) return;
    setSwapMode(false);
    setSwapOrigin(null);

    const nextBans = {
      blue: [...session.bans.blue],
      red: [...session.bans.red],
    };
    const nextPicks = {
      blue: [...session.picks.blue],
      red: [...session.picks.red],
    };

    if (currentStep.action === "ban") {
      nextBans[currentStep.team].push(hero.id);
    } else {
      nextPicks[currentStep.team].push(hero.id);
    }

    const nextPhase = session.current_phase + 1;
    const nextStep = nextPhase < draftOrder.length ? draftOrder[nextPhase] : null;

    commit({
      ...session,
      bans: nextBans,
      picks: nextPicks,
      current_phase: nextPhase,
      remaining_seconds: nextStep ? nextStep.durationSec : 0,
      timer_end_at:
        !session.is_paused && nextStep
          ? new Date(Date.now() + nextStep.durationSec * 1000).toISOString()
          : null,
    });
  }

  function handlePickSlotClick(team: "blue" | "red", slotIndex: number) {
    if (!swapMode) return;
    const teamPicks = session.picks[team];
    if (!teamPicks[slotIndex]) return;

    if (!swapOrigin) {
      setSwapOrigin({ team, slotIndex });
      return;
    }

    if (swapOrigin.team !== team || swapOrigin.slotIndex === slotIndex) {
      setSwapOrigin(null);
      return;
    }

    const updatedTeamPicks = [...teamPicks];
    const temp = updatedTeamPicks[swapOrigin.slotIndex];
    updatedTeamPicks[swapOrigin.slotIndex] = updatedTeamPicks[slotIndex];
    updatedTeamPicks[slotIndex] = temp;

    commit({
      ...session,
      picks: {
        ...session.picks,
        [team]: updatedTeamPicks,
      },
    });
    setSwapOrigin(null);
  }

  function handleUndo() {
    if (session.current_phase === 0) return;
    setSwapMode(false);
    setSwapOrigin(null);

    const prevPhase = session.current_phase - 1;
    const prevStep = draftOrder[prevPhase];
    const nextBans = { blue: [...session.bans.blue], red: [...session.bans.red] };
    const nextPicks = { blue: [...session.picks.blue], red: [...session.picks.red] };

    if (prevStep.action === "ban") {
      nextBans[prevStep.team].pop();
    } else {
      nextPicks[prevStep.team].pop();
    }

    commit({
      ...session,
      bans: nextBans,
      picks: nextPicks,
      current_phase: prevPhase,
      remaining_seconds: prevStep.durationSec,
      is_paused: true,
      timer_end_at: null,
    });
  }

  function handleResetDraft() {
    setSwapMode(false);
    setSwapOrigin(null);
    commit({
      ...session,
      bans: { blue: [], red: [] },
      picks: { blue: [], red: [] },
      current_phase: 0,
      remaining_seconds: draftOrder[0]?.durationSec ?? 30,
      is_paused: true,
      timer_end_at: null,
    });
  }

  function handleSwitchSides() {
    commit({
      ...session,
      blue_team_name: session.red_team_name,
      red_team_name: session.blue_team_name,
      blueTeamLogo: session.redTeamLogo,
      redTeamLogo: session.blueTeamLogo,
      blue_score: session.red_score,
      red_score: session.blue_score,
    });
  }

  function handleToggleTimer() {
    if (session.is_paused) {
      const secs =
        session.remaining_seconds > 0
          ? session.remaining_seconds
          : (currentStep?.durationSec ?? 30);
      commit({
        ...session,
        is_paused: false,
        remaining_seconds: secs,
        timer_end_at: new Date(Date.now() + secs * 1000).toISOString(),
      });
    } else {
      const remaining = session.timer_end_at
        ? Math.max(
            0,
            Math.ceil((new Date(session.timer_end_at).getTime() - Date.now()) / 1000)
          )
        : session.remaining_seconds;
      commit({
        ...session,
        is_paused: true,
        remaining_seconds: remaining,
        timer_end_at: null,
      });
    }
  }

  function handleResetTimer() {
    const secs = currentStep?.durationSec ?? 30;
    commit({
      ...session,
      is_paused: true,
      remaining_seconds: secs,
      timer_end_at: null,
    });
  }

  const overlayQuery = `game=${session.game_type}&mode=${session.draft_mode}&sync=${syncMode}`;
  const draftOverlayUrl = `/overlay/${room}?${overlayQuery}`;
  const nocamOverlayUrl = `/overlay/${room}/nocam?${overlayQuery}`;
  const ingameOverlayUrl = `/overlay/${room}/ingame?${overlayQuery}`;

  return (
    <div className="min-h-screen bg-[var(--bg-obsidian)] text-[var(--ink-primary)] p-4 sm:p-6">
      <div className="mx-auto max-w-6xl space-y-5">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0E131D] px-4 py-3">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/10 bg-[#090B10] px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:border-white/25 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Lobby
            </Link>
            <img
              src="/logo.jpg"
              alt="Logo Drafter"
              width={32}
              height={32}
              className="h-8 w-8 rounded-md border border-white/10 object-cover"
            />
            <h1 className="font-display text-xl font-bold uppercase tracking-wide text-white">
              Panel Operator:{" "}
              <span className="font-mono-data text-[var(--blue-bright)]">{room}</span>
            </h1>
            <span className="rounded border border-white/10 bg-[#090B10] px-2 py-0.5 font-mono-data text-xs uppercase text-slate-300">
              {session.game_type} · {session.draft_mode}
            </span>
          </div>

          <div className="flex items-center">
            <StatusBadge status={status} />
          </div>
        </header>

        {/* Segmented Tab Bar */}
        <div
          role="tablist"
          aria-label="Mode Panel Operator"
          className="inline-flex rounded-lg border border-white/10 bg-[#0E131D] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "draft"}
            onClick={() => setActiveTab("draft")}
            className={`min-h-[38px] rounded-md px-4 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === "draft"
                ? "bg-[#2563EB] text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Kontrol Draft
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "branding"}
            onClick={() => setActiveTab("branding")}
            className={`min-h-[38px] rounded-md px-4 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === "branding"
                ? "bg-[#2563EB] text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Overlay &amp; Branding
          </button>
        </div>

        {activeTab === "branding" ? (
          <div className="space-y-6">
            <OverlaySelectorCards
              room={room}
              draftOverlayUrl={draftOverlayUrl}
              nocamOverlayUrl={nocamOverlayUrl}
              ingameOverlayUrl={ingameOverlayUrl}
            />
            <TournamentSettingsPanel
              session={session}
              onUpdate={(patch) => commit({ ...session, ...patch })}
            />
          </div>
        ) : (
          <div className="space-y-5">
            {/* Active Phase & Timer + Team Controls (Sticky on desktop for fast access) */}
            <div className="grid grid-cols-1 gap-4 lg:sticky lg:top-3 lg:z-30 lg:grid-cols-3">
              {/* Blue Team */}
              <div className="rounded-xl border border-blue-500/35 bg-[#0E131D] p-4 space-y-3">
                <label className="block text-xs font-semibold text-blue-300">
                  Tim Biru
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={session.blue_team_name}
                    onChange={(e) =>
                      commit({ ...session, blue_team_name: e.target.value })
                    }
                    className="min-h-[40px] w-full rounded-lg border border-[var(--border-rack)] bg-[var(--bg-obsidian)] px-3 py-1.5 text-sm font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      commit({
                        ...session,
                        blue_score: Math.max(0, session.blue_score - 1),
                      })
                    }
                    className="min-h-[40px] rounded-lg border border-[var(--border-rack)] bg-[var(--bg-panel)] px-3 py-1.5 font-mono-data text-sm"
                  >
                    -
                  </button>
                  <span className="w-6 text-center font-mono-data text-lg font-bold">
                    {session.blue_score}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      commit({ ...session, blue_score: session.blue_score + 1 })
                    }
                    className="min-h-[40px] rounded-lg border border-[var(--border-rack)] bg-[var(--bg-panel)] px-3 py-1.5 font-mono-data text-sm"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Synchronized Timer & Draft Actions */}
              <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-white/15 bg-[#0E131D] p-4">
                <CountdownTimer
                  variant="control"
                  timerEndAt={session.timer_end_at}
                  isPaused={session.is_paused}
                  remainingSeconds={session.remaining_seconds}
                  phaseLabel={
                    currentStep ? currentStep.label : "DRAFT SELESAI / SWAP"
                  }
                  team={currentStep?.team ?? null}
                  onTogglePause={handleToggleTimer}
                  onReset={handleResetTimer}
                />

                <div className="flex w-full flex-wrap items-center justify-center gap-2 border-t border-white/10 pt-2">
                  <button
                    type="button"
                    onClick={handleUndo}
                    disabled={session.current_phase === 0}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--border-rack)] bg-[var(--bg-panel)] px-2.5 py-1 text-xs font-semibold disabled:opacity-40"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                    Undo
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSwapMode((prev) => !prev);
                      setSwapOrigin(null);
                    }}
                    className={`inline-flex min-h-[36px] items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                      swapMode
                        ? "border-[var(--tally-amber)] bg-amber-950/40 text-amber-200"
                        : "border-[var(--border-rack)] bg-[var(--bg-panel)] text-white"
                    }`}
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    {swapMode ? "Selesai Swap" : "Swap Hero"}
                  </button>
                  <button
                    type="button"
                    onClick={handleSwitchSides}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--border-rack)] bg-[var(--bg-panel)] px-2.5 py-1 text-xs font-semibold"
                  >
                    Tukar Sisi
                  </button>
                  <button
                    type="button"
                    onClick={handleResetDraft}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-950/30 px-2.5 py-1 text-xs font-semibold text-rose-200"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset Draft
                  </button>
                </div>
              </div>

              {/* Red Team */}
              <div className="rounded-xl border border-rose-500/35 bg-[#0E131D] p-4 space-y-3">
                <label className="block text-xs font-semibold text-rose-300">
                  Tim Merah
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={session.red_team_name}
                    onChange={(e) =>
                      commit({ ...session, red_team_name: e.target.value })
                    }
                    className="min-h-[40px] w-full rounded-lg border border-[var(--border-rack)] bg-[var(--bg-obsidian)] px-3 py-1.5 text-sm font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      commit({
                        ...session,
                        red_score: Math.max(0, session.red_score - 1),
                      })
                    }
                    className="min-h-[40px] rounded-lg border border-[var(--border-rack)] bg-[var(--bg-panel)] px-3 py-1.5 font-mono-data text-sm"
                  >
                    -
                  </button>
                  <span className="w-6 text-center font-mono-data text-lg font-bold">
                    {session.red_score}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      commit({ ...session, red_score: session.red_score + 1 })
                    }
                    className="min-h-[40px] rounded-lg border border-[var(--border-rack)] bg-[var(--bg-panel)] px-3 py-1.5 font-mono-data text-sm"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

        {/* Visual Ban & Pick Slots (Supports Swap Hero per FR-06) */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
              Status Slot Ban &amp; Pick
            </h2>
            {swapMode && (
              <span className="text-xs font-semibold text-[var(--tally-amber)]">
                Mode Swap aktif: pilih 2 slot Pick di tim yang sama untuk menukar posisi hero
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Blue Team Column */}
            <div className="rounded-xl border border-blue-500/30 bg-[var(--bg-rack)] p-4 space-y-4">
              <div className="flex items-center justify-between border-b-2 border-blue-500 pb-2">
                <span className="font-display text-lg font-bold uppercase tracking-wide text-blue-100 truncate">
                  {session.blue_team_name}
                </span>
                <span className="font-mono-data text-xs font-semibold text-blue-300">
                  SKOR {session.blue_score}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-300/80">
                  Ban ({session.bans.blue.length}/{banSlots})
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {Array.from({ length: banSlots }).map((_, idx) => {
                    const heroId = session.bans.blue[idx];
                    const hero = heroId ? heroMap.get(heroId) ?? null : null;
                    return (
                      <HeroCard
                        key={`ctrl-b-ban-${idx}`}
                        variant="overlay-ban"
                        hero={hero}
                        team="blue"
                        slotIndex={idx}
                        size="sm"
                        isActive={
                          currentStep?.team === "blue" &&
                          currentStep.action === "ban" &&
                          currentStep.slotIndex === idx
                        }
                      />
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-300/80">
                  Pick ({session.picks.blue.length}/5)
                </div>
                <div className="space-y-2">
                  {Array.from({ length: 5 }).map((_, idx) => {
                    const heroId = session.picks.blue[idx];
                    const hero = heroId ? heroMap.get(heroId) ?? null : null;
                    return (
                      <div key={`ctrl-b-pick-${idx}`} className="flex items-center gap-2.5">
                        <span className="font-mono-data text-xs font-semibold text-[var(--ink-muted)] w-6 shrink-0">
                          P{idx + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <HeroCard
                            variant="overlay-pick"
                            hero={hero}
                            team="blue"
                            slotIndex={idx}
                            size="sm"
                            interactive={swapMode}
                            isSwapSelected={
                              swapOrigin?.team === "blue" && swapOrigin.slotIndex === idx
                            }
                            onClick={() => handlePickSlotClick("blue", idx)}
                            isActive={
                              currentStep?.team === "blue" &&
                              currentStep.action === "pick" &&
                              currentStep.slotIndex === idx
                            }
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Red Team Column */}
            <div className="rounded-xl border border-rose-500/30 bg-[var(--bg-rack)] p-4 space-y-4">
              <div className="flex items-center justify-between border-b-2 border-rose-500 pb-2">
                <span className="font-mono-data text-xs font-semibold text-rose-300">
                  SKOR {session.red_score}
                </span>
                <span className="font-display text-lg font-bold uppercase tracking-wide text-rose-100 truncate text-right">
                  {session.red_team_name}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-rose-300/80 text-right">
                  Ban ({session.bans.red.length}/{banSlots})
                </div>
                <div className="flex flex-wrap items-center justify-end gap-2">
                  {Array.from({ length: banSlots }).map((_, idx) => {
                    const heroId = session.bans.red[idx];
                    const hero = heroId ? heroMap.get(heroId) ?? null : null;
                    return (
                      <HeroCard
                        key={`ctrl-r-ban-${idx}`}
                        variant="overlay-ban"
                        hero={hero}
                        team="red"
                        slotIndex={idx}
                        size="sm"
                        isActive={
                          currentStep?.team === "red" &&
                          currentStep.action === "ban" &&
                          currentStep.slotIndex === idx
                        }
                      />
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-rose-300/80 text-right">
                  Pick ({session.picks.red.length}/5)
                </div>
                <div className="space-y-2">
                  {Array.from({ length: 5 }).map((_, idx) => {
                    const heroId = session.picks.red[idx];
                    const hero = heroId ? heroMap.get(heroId) ?? null : null;
                    return (
                      <div key={`ctrl-r-pick-${idx}`} className="flex items-center gap-2.5">
                        <div className="flex-1 min-w-0">
                          <HeroCard
                            variant="overlay-pick"
                            hero={hero}
                            team="red"
                            slotIndex={idx}
                            size="sm"
                            interactive={swapMode}
                            isSwapSelected={
                              swapOrigin?.team === "red" && swapOrigin.slotIndex === idx
                            }
                            onClick={() => handlePickSlotClick("red", idx)}
                            isActive={
                              currentStep?.team === "red" &&
                              currentStep.action === "pick" &&
                              currentStep.slotIndex === idx
                            }
                          />
                        </div>
                        <span className="font-mono-data text-xs font-semibold text-[var(--ink-muted)] w-6 shrink-0 text-right">
                          P{idx + 1}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Hero Search & Grid */}
        <div className="rounded-xl border border-[var(--border-rack)] bg-[var(--bg-rack)] p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--ink-muted)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari hero..."
                className="min-h-[44px] w-full rounded-lg border border-[var(--border-rack)] bg-[var(--bg-obsidian)] pl-9 pr-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {roles.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setRoleFilter(role)}
                  className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold uppercase transition ${
                    roleFilter === role
                      ? "bg-[var(--blue-team)] text-white"
                      : "border border-[var(--border-rack)] bg-[var(--bg-obsidian)] text-[var(--ink-secondary)] hover:text-white"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
            {filteredHeroes.map((hero) => {
              const statusVal = bannedSet.has(hero.id)
                ? "banned"
                : pickedSet.has(hero.id)
                  ? "picked"
                  : "available";
              return (
                <HeroCard
                  key={hero.id}
                  variant="control"
                  hero={hero}
                  status={statusVal}
                  disabled={!currentStep}
                  onSelect={handleSelectHero}
                />
              );
            })}
          </div>
        </div>
        </div>
        )}
      </div>
    </div>
  );
}

export default function ControlRoomPage({
  params,
}: {
  params: Promise<{ room: string }>;
}) {
  const { room } = use(params);
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-obsidian)] p-6 text-sm text-[var(--ink-secondary)]">
          Memuat panel operator...
        </div>
      }
    >
      <ControlRoomInner room={room} />
    </Suspense>
  );
}
