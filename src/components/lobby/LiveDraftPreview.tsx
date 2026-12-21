"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Pause, Play, RotateCcw, Undo2 } from "lucide-react";
import { CountdownTimer } from "@/components/draft/CountdownTimer";
import { HeroCard, type HeroItem } from "@/components/draft/HeroCard";
import { TOURNAMENT_ORDER } from "@/lib/draftOrder";
import { getHeroesByGame } from "@/lib/heroes";

const ALL_HEROES = getHeroesByGame("mlbb");
const ROLES = ["semua", "jungle", "exp", "mid", "gold", "roam"] as const;

export function LiveDraftPreview() {
  const [blueBans, setBlueBans] = useState<(HeroItem | null)[]>([
    ALL_HEROES[0],
    ALL_HEROES[1],
    ALL_HEROES[2],
    null,
    null,
  ]);
  const [redBans, setRedBans] = useState<(HeroItem | null)[]>([
    ALL_HEROES[4],
    ALL_HEROES[5],
    ALL_HEROES[6],
    null,
    null,
  ]);
  const [bluePicks, setBluePicks] = useState<(HeroItem | null)[]>([
    ALL_HEROES[8],
    null,
    null,
    null,
    null,
  ]);
  const [redPicks, setRedPicks] = useState<(HeroItem | null)[]>([
    null,
    null,
    null,
    null,
    null,
  ]);
  const [phase, setPhase] = useState<number>(7);
  const [history, setHistory] = useState<
    { phase: number; team: "blue" | "red"; action: "ban" | "pick"; slot: number }[]
  >([
    { phase: 0, team: "blue", action: "ban", slot: 0 },
    { phase: 1, team: "red", action: "ban", slot: 0 },
    { phase: 2, team: "blue", action: "ban", slot: 1 },
    { phase: 3, team: "red", action: "ban", slot: 1 },
    { phase: 4, team: "blue", action: "ban", slot: 2 },
    { phase: 5, team: "red", action: "ban", slot: 2 },
    { phase: 6, team: "blue", action: "pick", slot: 0 },
  ]);
  const [roleFilter, setRoleFilter] = useState<(typeof ROLES)[number]>("semua");

  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(35);
  const [timerEndAt, setTimerEndAt] = useState<string | null>(null);

  useEffect(() => {
    setTimerEndAt(new Date(Date.now() + 35 * 1000).toISOString());
  }, []);

  const currentStep =
    phase < TOURNAMENT_ORDER.length ? TOURNAMENT_ORDER[phase] : null;

  const bannedIds = useMemo(
    () =>
      new Set<string>([
        ...blueBans.filter(Boolean).map((h) => h!.id),
        ...redBans.filter(Boolean).map((h) => h!.id),
      ]),
    [blueBans, redBans]
  );

  const pickedIds = useMemo(
    () =>
      new Set<string>([
        ...bluePicks.filter(Boolean).map((h) => h!.id),
        ...redPicks.filter(Boolean).map((h) => h!.id),
      ]),
    [bluePicks, redPicks]
  );

  const visibleHeroes = useMemo(() => {
    const filtered =
      roleFilter === "semua"
        ? ALL_HEROES
        : ALL_HEROES.filter((h) => h.role === roleFilter);
    return filtered.slice(0, 8);
  }, [roleFilter]);

  function resetPhaseTimer(durationSec: number) {
    setRemainingSeconds(durationSec);
    if (!isPaused) {
      setTimerEndAt(new Date(Date.now() + durationSec * 1000).toISOString());
    } else {
      setTimerEndAt(null);
    }
  }

  function handleSelectHero(hero: HeroItem) {
    if (!currentStep || bannedIds.has(hero.id) || pickedIds.has(hero.id)) return;

    const { team, action, slotIndex } = currentStep;
    if (action === "ban") {
      if (team === "blue") {
        setBlueBans((prev) => prev.map((item, i) => (i === slotIndex ? hero : item)));
      } else {
        setRedBans((prev) => prev.map((item, i) => (i === slotIndex ? hero : item)));
      }
    } else {
      if (team === "blue") {
        setBluePicks((prev) => prev.map((item, i) => (i === slotIndex ? hero : item)));
      } else {
        setRedPicks((prev) => prev.map((item, i) => (i === slotIndex ? hero : item)));
      }
    }

    const nextPhase = phase + 1;
    const nextStep =
      nextPhase < TOURNAMENT_ORDER.length ? TOURNAMENT_ORDER[nextPhase] : null;
    setHistory((prev) => [...prev, { phase, team, action, slot: slotIndex }]);
    setPhase(nextPhase);
    if (nextStep) {
      resetPhaseTimer(nextStep.durationSec);
    } else {
      setIsPaused(true);
      setRemainingSeconds(0);
      setTimerEndAt(null);
    }
  }

  function handleUndo() {
    if (history.length === 0) return;
    const last = history[history.length - 1];

    if (last.action === "ban") {
      if (last.team === "blue") {
        setBlueBans((prev) => prev.map((item, i) => (i === last.slot ? null : item)));
      } else {
        setRedBans((prev) => prev.map((item, i) => (i === last.slot ? null : item)));
      }
    } else {
      if (last.team === "blue") {
        setBluePicks((prev) => prev.map((item, i) => (i === last.slot ? null : item)));
      } else {
        setRedPicks((prev) => prev.map((item, i) => (i === last.slot ? null : item)));
      }
    }

    const prevStep = TOURNAMENT_ORDER[last.phase];
    setHistory((prev) => prev.slice(0, -1));
    setPhase(last.phase);
    resetPhaseTimer(prevStep?.durationSec ?? 30);
  }

  function handleReset() {
    setBlueBans([null, null, null, null, null]);
    setRedBans([null, null, null, null, null]);
    setBluePicks([null, null, null, null, null]);
    setRedPicks([null, null, null, null, null]);
    setHistory([]);
    setPhase(0);
    setIsPaused(false);
    setRemainingSeconds(30);
    setTimerEndAt(new Date(Date.now() + 30 * 1000).toISOString());
  }

  function handleTogglePause() {
    if (!currentStep) return;
    if (isPaused) {
      const secs = remainingSeconds > 0 ? remainingSeconds : currentStep.durationSec;
      setIsPaused(false);
      setTimerEndAt(new Date(Date.now() + secs * 1000).toISOString());
    } else {
      const remaining = timerEndAt
        ? Math.max(
            0,
            Math.ceil((new Date(timerEndAt).getTime() - Date.now()) / 1000)
          )
        : remainingSeconds;
      setIsPaused(true);
      setRemainingSeconds(remaining);
      setTimerEndAt(null);
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border-rack)] bg-[var(--bg-rack)] overflow-hidden">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-rack)] px-4 sm:px-5 py-3">
        <span className="text-xs sm:text-sm font-semibold text-white">
          Simulasi Overlay OBS (5v5 Tournament)
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePause}
            disabled={!currentStep}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--border-rack)] bg-[var(--bg-obsidian)] px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] transition hover:text-white disabled:opacity-35"
          >
            {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            {isPaused ? "Lanjut" : "Jeda"}
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--border-rack)] bg-[var(--bg-obsidian)] px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] transition hover:text-white disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Undo
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--border-rack)] bg-[var(--bg-obsidian)] px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] transition hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Overlay Screen Area */}
      <div className="bg-[var(--bg-obsidian)] p-4 sm:p-6 border-b border-[var(--border-rack)]">
        {/* Match Scoreboard */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4 mb-5">
          <div className="flex items-center justify-between border-b-2 border-blue-500 pb-2">
            <span className="font-display text-base sm:text-lg font-bold tracking-wide text-blue-100 truncate">
              TIM BIRU
            </span>
            <span className="font-mono-data text-base sm:text-lg font-bold text-blue-300 ml-2">
              1
            </span>
          </div>

          <CountdownTimer
            variant="compact"
            timerEndAt={timerEndAt}
            isPaused={isPaused}
            remainingSeconds={remainingSeconds}
            phaseLabel={currentStep ? currentStep.label : "Draft Selesai"}
            team={currentStep?.team ?? null}
          />

          <div className="flex items-center justify-between border-b-2 border-rose-500 pb-2">
            <span className="font-mono-data text-base sm:text-lg font-bold text-rose-300 mr-2">
              0
            </span>
            <span className="font-display text-base sm:text-lg font-bold tracking-wide text-rose-100 truncate text-right">
              TIM MERAH
            </span>
          </div>
        </div>

        {/* Ban Slots (5 per team) */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-blue-300 mr-1">Ban</span>
            {blueBans.map((hero, idx) => (
              <HeroCard
                key={`b-ban-${idx}`}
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
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {redBans.map((hero, idx) => (
              <HeroCard
                key={`r-ban-${idx}`}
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
            ))}
            <span className="text-xs font-medium text-rose-300 ml-1">Ban</span>
          </div>
        </div>

        {/* Pick Slots (5 per team) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-2">
            {bluePicks.map((hero, idx) => (
              <HeroCard
                key={`b-pick-${idx}`}
                variant="overlay-pick"
                hero={hero}
                team="blue"
                slotIndex={idx}
                size="sm"
                isActive={
                  currentStep?.team === "blue" &&
                  currentStep.action === "pick" &&
                  currentStep.slotIndex === idx
                }
              />
            ))}
          </div>

          <div className="space-y-2">
            {redPicks.map((hero, idx) => (
              <HeroCard
                key={`r-pick-${idx}`}
                variant="overlay-pick"
                hero={hero}
                team="red"
                slotIndex={idx}
                size="sm"
                isActive={
                  currentStep?.team === "red" &&
                  currentStep.action === "pick" &&
                  currentStep.slotIndex === idx
                }
              />
            ))}
          </div>
        </div>
      </div>

      {/* Operator Action Strip */}
      <div className="p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap gap-1">
            {ROLES.map((role) => {
              const active = roleFilter === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => setRoleFilter(role)}
                  className="relative rounded-md px-2.5 py-1.5 text-xs font-semibold capitalize transition-colors"
                >
                  {active && (
                    <motion.span
                      layoutId="antislop-role-pill"
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0 rounded-md bg-[var(--blue-team)]"
                    />
                  )}
                  <span
                    className={`relative z-10 ${
                      active ? "text-white" : "text-[var(--ink-secondary)] hover:text-white"
                    }`}
                  >
                    {role}
                  </span>
                </button>
              );
            })}
          </div>

          <span className="text-xs font-medium text-[var(--ink-secondary)]">
            {currentStep ? (
              <>
                Giliran:{" "}
                <span className="font-semibold text-[var(--tally-amber)]">
                  {currentStep.label}
                </span>
              </>
            ) : (
              "Draft selesai, klik Reset"
            )}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {visibleHeroes.map((hero) => {
            const status = bannedIds.has(hero.id)
              ? "banned"
              : pickedIds.has(hero.id)
                ? "picked"
                : "available";
            return (
              <HeroCard
                key={hero.id}
                variant="control"
                hero={hero}
                status={status}
                disabled={!currentStep}
                onSelect={handleSelectHero}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
