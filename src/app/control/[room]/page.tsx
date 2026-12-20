"use client";

import { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowLeftRight,
  Copy,
  Check,
  Pause,
  Play,
  RotateCcw,
  Search,
  Undo2,
} from "lucide-react";
import mlbbHeroes from "@/data/mlbb.json";
import { getDraftOrder, type DraftMode, type GameType } from "@/lib/draftOrder";
import {
  broadcastSession,
  createInitialSession,
  loadLocalSession,
  type DraftSessionState,
} from "@/lib/syncChannel";

interface Hero {
  id: string;
  name: string;
  role: string;
  accent: string;
  abbr: string;
}

const ROLES = ["all", "gold", "mid", "roam", "jungle", "exp"] as const;

export default function ControlRoomPage({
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
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<(typeof ROLES)[number]>("all");
  const [copied, setCopied] = useState(false);
  const [nowTick, setNowTick] = useState<number>(0);

  useEffect(() => {
    const saved = loadLocalSession(room);
    if (saved) {
      setSession(saved);
    } else {
      const initial = createInitialSession(room, game, mode);
      broadcastSession(initial);
    }
  }, [room, game, mode]);

  useEffect(() => {
    const id = setInterval(() => setNowTick(Date.now()), 250);
    return () => clearInterval(id);
  }, []);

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

  const usedHeroes = useMemo(() => {
    return new Set([
      ...session.bans.blue,
      ...session.bans.red,
      ...session.picks.blue,
      ...session.picks.red,
    ]);
  }, [session.bans, session.picks]);

  const filteredHeroes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (mlbbHeroes as Hero[]).filter((h) => {
      const matchesSearch = !q || h.name.toLowerCase().includes(q);
      const matchesRole = roleFilter === "all" || h.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [search, roleFilter]);

  function commit(next: DraftSessionState) {
    const stamped = { ...next, updated_at: new Date().toISOString() };
    setSession(stamped);
    broadcastSession(stamped);
  }

  function handleSelectHero(heroId: string) {
    if (!currentStep || usedHeroes.has(heroId)) return;
    const nextBans = {
      blue: [...session.bans.blue],
      red: [...session.bans.red],
    };
    const nextPicks = {
      blue: [...session.picks.blue],
      red: [...session.picks.red],
    };

    if (currentStep.action === "ban") {
      nextBans[currentStep.team].push(heroId);
    } else {
      nextPicks[currentStep.team].push(heroId);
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

  function handleUndo() {
    if (session.current_phase === 0) return;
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
      blue_score: session.red_score,
      red_score: session.blue_score,
    });
  }

  function handleToggleTimer() {
    if (session.is_paused) {
      const secs = displaySeconds > 0 ? displaySeconds : (currentStep?.durationSec ?? 30);
      commit({
        ...session,
        is_paused: false,
        remaining_seconds: secs,
        timer_end_at: new Date(Date.now() + secs * 1000).toISOString(),
      });
    } else {
      commit({
        ...session,
        is_paused: true,
        remaining_seconds: displaySeconds,
        timer_end_at: null,
      });
    }
  }

  async function handleCopyOverlay() {
    const url = `${window.location.origin}/overlay/${room}?game=${session.game_type}&mode=${session.draft_mode}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-obsidian)] text-[var(--ink-primary)] p-4 sm:p-6">
      <div className="mx-auto max-w-6xl space-y-5">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-rack)] bg-[var(--bg-rack)] px-4 py-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded border border-[var(--border-rack)] bg-[var(--bg-obsidian)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Lobby
            </Link>
            <img
              src="/logo.jpg"
              alt="Logo Drafter"
              className="h-8 w-8 rounded-md object-cover border border-white/10"
            />
            <div>
              <h1 className="font-display text-xl font-bold uppercase tracking-wide">
                Panel Operator · <span className="font-mono-data text-[var(--blue-bright)]">{room}</span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyOverlay}
              className="inline-flex items-center gap-1.5 rounded border border-[var(--border-bright)] bg-[var(--bg-panel)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--bg-elevated)]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[var(--signal-green)]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "URL Tersalin" : "Salin URL Overlay"}
            </button>
            <a
              href={`/overlay/${room}?game=${session.game_type}&mode=${session.draft_mode}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded bg-[var(--blue-team)] px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-500"
            >
              Buka Overlay
            </a>
          </div>
        </header>

        {/* Active Phase & Timer + Team Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Blue Team */}
          <div className="rounded-lg border border-blue-500/35 bg-[var(--bg-rack)] p-4 space-y-3">
            <label className="block text-xs font-semibold text-blue-300">Tim Biru</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={session.blue_team_name}
                onChange={(e) => commit({ ...session, blue_team_name: e.target.value })}
                className="w-full rounded border border-[var(--border-rack)] bg-[var(--bg-obsidian)] px-3 py-1.5 text-sm font-semibold"
              />
              <button
                type="button"
                onClick={() => commit({ ...session, blue_score: Math.max(0, session.blue_score - 1) })}
                className="rounded border border-[var(--border-rack)] bg-[var(--bg-panel)] px-2.5 py-1.5 font-mono-data text-sm"
              >
                -
              </button>
              <span className="font-mono-data text-lg font-bold w-6 text-center">
                {session.blue_score}
              </span>
              <button
                type="button"
                onClick={() => commit({ ...session, blue_score: session.blue_score + 1 })}
                className="rounded border border-[var(--border-rack)] bg-[var(--bg-panel)] px-2.5 py-1.5 font-mono-data text-sm"
              >
                +
              </button>
            </div>
          </div>

          {/* Phase & Timer */}
          <div className="rounded-lg border border-[var(--border-bright)] bg-[var(--bg-rack)] p-4 flex flex-col items-center justify-center gap-2">
            <div className="font-mono-data text-xs font-bold tracking-wider text-[var(--tally-amber)]">
              {currentStep ? currentStep.label : "DRAFT SELESAI / SWAP PHASE"}
            </div>
            <div className="font-mono-data text-3xl font-bold">{displaySeconds}s</div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleToggleTimer}
                className="inline-flex items-center gap-1 rounded bg-[var(--blue-team)] px-3 py-1 text-xs font-bold text-white"
              >
                {session.is_paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                {session.is_paused ? "Start" : "Pause"}
              </button>
              <button
                type="button"
                onClick={handleUndo}
                disabled={session.current_phase === 0}
                className="inline-flex items-center gap-1 rounded border border-[var(--border-rack)] bg-[var(--bg-panel)] px-2.5 py-1 text-xs font-semibold disabled:opacity-40"
              >
                <Undo2 className="h-3.5 w-3.5" />
                Undo
              </button>
              <button
                type="button"
                onClick={handleSwitchSides}
                className="inline-flex items-center gap-1 rounded border border-[var(--border-rack)] bg-[var(--bg-panel)] px-2.5 py-1 text-xs font-semibold"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                Tukar Sisi
              </button>
              <button
                type="button"
                onClick={handleResetDraft}
                className="inline-flex items-center gap-1 rounded border border-rose-500/40 bg-rose-950/30 px-2.5 py-1 text-xs font-semibold text-rose-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Draft
              </button>
            </div>
          </div>

          {/* Red Team */}
          <div className="rounded-lg border border-rose-500/35 bg-[var(--bg-rack)] p-4 space-y-3">
            <label className="block text-xs font-semibold text-rose-300">Tim Merah</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={session.red_team_name}
                onChange={(e) => commit({ ...session, red_team_name: e.target.value })}
                className="w-full rounded border border-[var(--border-rack)] bg-[var(--bg-obsidian)] px-3 py-1.5 text-sm font-semibold"
              />
              <button
                type="button"
                onClick={() => commit({ ...session, red_score: Math.max(0, session.red_score - 1) })}
                className="rounded border border-[var(--border-rack)] bg-[var(--bg-panel)] px-2.5 py-1.5 font-mono-data text-sm"
              >
                -
              </button>
              <span className="font-mono-data text-lg font-bold w-6 text-center">
                {session.red_score}
              </span>
              <button
                type="button"
                onClick={() => commit({ ...session, red_score: session.red_score + 1 })}
                className="rounded border border-[var(--border-rack)] bg-[var(--bg-panel)] px-2.5 py-1.5 font-mono-data text-sm"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Hero Search & Grid */}
        <div className="rounded-lg border border-[var(--border-rack)] bg-[var(--bg-rack)] p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--ink-muted)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari hero..."
                className="w-full rounded border border-[var(--border-rack)] bg-[var(--bg-obsidian)] pl-9 pr-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {ROLES.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setRoleFilter(role)}
                  className={`rounded px-3 py-1.5 text-xs font-semibold uppercase transition ${
                    roleFilter === role
                      ? "bg-[var(--blue-team)] text-white"
                      : "border border-[var(--border-rack)] bg-[var(--bg-obsidian)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
            {filteredHeroes.map((hero) => {
              const used = usedHeroes.has(hero.id);
              return (
                <button
                  key={hero.id}
                  type="button"
                  disabled={used || !currentStep}
                  onClick={() => handleSelectHero(hero.id)}
                  className={`flex items-center gap-2.5 rounded border p-2.5 text-left transition ${
                    used
                      ? "border-[var(--border-rack)] bg-[var(--bg-obsidian)]/40 opacity-40 cursor-not-allowed"
                      : "border-[var(--border-rack)] bg-[var(--bg-panel)] hover:border-[var(--blue-bright)] hover:bg-[var(--bg-elevated)]"
                  }`}
                >
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded font-display text-sm font-bold text-slate-950"
                    style={{ backgroundColor: hero.accent }}
                  >
                    {hero.abbr}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">{hero.name}</div>
                    <div className="font-mono-data text-[10px] uppercase text-[var(--ink-secondary)]">
                      {hero.role}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
