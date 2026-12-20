"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw, Undo2, X } from "lucide-react";
import mlbbHeroes from "@/data/mlbb.json";

interface Hero {
  id: string;
  name: string;
  role: string;
  accent: string;
  abbr: string;
}

interface DemoStep {
  team: "blue" | "red";
  action: "ban" | "pick";
  slot: number;
  label: string;
}

const DEMO_STEPS: DemoStep[] = [
  { team: "blue", action: "ban", slot: 0, label: "Blue Ban 1" },
  { team: "red", action: "ban", slot: 0, label: "Red Ban 1" },
  { team: "blue", action: "ban", slot: 1, label: "Blue Ban 2" },
  { team: "red", action: "ban", slot: 1, label: "Red Ban 2" },
  { team: "blue", action: "pick", slot: 0, label: "Blue Pick 1" },
  { team: "red", action: "pick", slot: 0, label: "Red Pick 1" },
  { team: "red", action: "pick", slot: 1, label: "Red Pick 2" },
  { team: "blue", action: "pick", slot: 1, label: "Blue Pick 2" },
  { team: "blue", action: "pick", slot: 2, label: "Blue Pick 3" },
  { team: "red", action: "pick", slot: 2, label: "Red Pick 3" },
];

const ALL_HEROES = mlbbHeroes as Hero[];
const ROLES = ["semua", "jungle", "exp", "mid", "gold", "roam"] as const;

export function LiveDraftPreview() {
  const [blueBans, setBlueBans] = useState<(Hero | null)[]>([ALL_HEROES[0], null]);
  const [redBans, setRedBans] = useState<(Hero | null)[]>([ALL_HEROES[4], null]);
  const [bluePicks, setBluePicks] = useState<(Hero | null)[]>([ALL_HEROES[8], null, null]);
  const [redPicks, setRedPicks] = useState<(Hero | null)[]>([ALL_HEROES[12], null, null]);
  const [phase, setPhase] = useState<number>(6);
  const [history, setHistory] = useState<
    { phase: number; team: "blue" | "red"; action: "ban" | "pick"; slot: number }[]
  >([
    { phase: 0, team: "blue", action: "ban", slot: 0 },
    { phase: 1, team: "red", action: "ban", slot: 0 },
    { phase: 4, team: "blue", action: "pick", slot: 0 },
    { phase: 5, team: "red", action: "pick", slot: 0 },
  ]);
  const [roleFilter, setRoleFilter] = useState<(typeof ROLES)[number]>("semua");

  const currentStep = phase < DEMO_STEPS.length ? DEMO_STEPS[phase] : null;

  const usedIds = useMemo(
    () =>
      new Set<string>([
        ...blueBans.filter(Boolean).map((h) => h!.id),
        ...redBans.filter(Boolean).map((h) => h!.id),
        ...bluePicks.filter(Boolean).map((h) => h!.id),
        ...redPicks.filter(Boolean).map((h) => h!.id),
      ]),
    [blueBans, redBans, bluePicks, redPicks]
  );

  const visibleHeroes = useMemo(() => {
    const filtered =
      roleFilter === "semua"
        ? ALL_HEROES
        : ALL_HEROES.filter((h) => h.role === roleFilter);
    return filtered.slice(0, 8);
  }, [roleFilter]);

  function handleSelectHero(hero: Hero) {
    if (!currentStep || usedIds.has(hero.id)) return;

    const { team, action, slot } = currentStep;
    if (action === "ban") {
      if (team === "blue") {
        setBlueBans((prev) => prev.map((item, i) => (i === slot ? hero : item)));
      } else {
        setRedBans((prev) => prev.map((item, i) => (i === slot ? hero : item)));
      }
    } else {
      if (team === "blue") {
        setBluePicks((prev) => prev.map((item, i) => (i === slot ? hero : item)));
      } else {
        setRedPicks((prev) => prev.map((item, i) => (i === slot ? hero : item)));
      }
    }

    setHistory((prev) => [...prev, { phase, team, action, slot }]);
    setPhase((p) => p + 1);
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

    setHistory((prev) => prev.slice(0, -1));
    setPhase(last.phase);
  }

  function handleReset() {
    setBlueBans([null, null]);
    setRedBans([null, null]);
    setBluePicks([null, null, null]);
    setRedPicks([null, null, null]);
    setHistory([]);
    setPhase(0);
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0d121b] shadow-2xl overflow-hidden">
      {/* Clear Context Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#121824] px-4 sm:px-6 py-3.5">
        <div className="text-xs sm:text-sm font-medium text-white">
          Tampilan Overlay di Siaran OBS{" "}
          <span className="text-[var(--ink-secondary)] font-normal">
            (otomatis berubah saat operator memilih hero)
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition hover:text-white disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Undo
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Overlay Preview */}
      <div className="bg-[#090c11] p-4 sm:p-7 border-b border-white/10">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2.5 sm:gap-5 mb-6">
          <div className="flex items-center justify-between rounded-xl border border-blue-500/25 bg-blue-950/30 px-3 sm:px-5 py-2.5">
            <span className="font-display text-base sm:text-xl font-bold tracking-wide text-blue-50 truncate">
              TIM BIRU
            </span>
            <span className="font-mono-data text-base sm:text-xl font-bold text-blue-300 ml-2">
              1
            </span>
          </div>

          <div className="text-center px-3 sm:px-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--tally-amber)]">
              {currentStep ? currentStep.label : "Selesai"}
            </div>
            <div className="font-mono-data text-xl sm:text-2xl font-bold text-white leading-tight">
              00:30
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-rose-500/25 bg-rose-950/30 px-3 sm:px-5 py-2.5">
            <span className="font-mono-data text-base sm:text-xl font-bold text-rose-300 mr-2">
              0
            </span>
            <span className="font-display text-base sm:text-xl font-bold tracking-wide text-rose-50 truncate text-right">
              TIM MERAH
            </span>
          </div>
        </div>

        {/* Ban Slots */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-blue-300/80 mr-1">Ban</span>
            {blueBans.map((hero, idx) => {
              const isActive =
                currentStep?.team === "blue" &&
                currentStep.action === "ban" &&
                currentStep.slot === idx;
              return (
                <div
                  key={`b-ban-${idx}`}
                  className={`relative flex h-11 w-11 items-center justify-center rounded-lg border transition ${
                    isActive
                      ? "border-blue-400 bg-blue-950/50"
                      : "border-white/10 bg-white/[0.03]"
                  }`}
                >
                  {hero ? (
                    <motion.div
                      initial={{ scale: 0.85, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="relative flex h-full w-full items-center justify-center"
                    >
                      <span className="font-display text-sm font-bold text-slate-400 grayscale">
                        {hero.abbr}
                      </span>
                      <X className="absolute h-5 w-5 text-rose-500 stroke-[2.5]" />
                    </motion.div>
                  ) : (
                    <span className="font-mono-data text-[11px] text-white/25">
                      {idx + 1}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {redBans.map((hero, idx) => {
              const isActive =
                currentStep?.team === "red" &&
                currentStep.action === "ban" &&
                currentStep.slot === idx;
              return (
                <div
                  key={`r-ban-${idx}`}
                  className={`relative flex h-11 w-11 items-center justify-center rounded-lg border transition ${
                    isActive
                      ? "border-rose-400 bg-rose-950/50"
                      : "border-white/10 bg-white/[0.03]"
                  }`}
                >
                  {hero ? (
                    <motion.div
                      initial={{ scale: 0.85, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="relative flex h-full w-full items-center justify-center"
                    >
                      <span className="font-display text-sm font-bold text-slate-400 grayscale">
                        {hero.abbr}
                      </span>
                      <X className="absolute h-5 w-5 text-rose-500 stroke-[2.5]" />
                    </motion.div>
                  ) : (
                    <span className="font-mono-data text-[11px] text-white/25">
                      {idx + 1}
                    </span>
                  )}
                </div>
              );
            })}
            <span className="text-xs font-medium text-rose-300/80 ml-1">Ban</span>
          </div>
        </div>

        {/* Pick Slots */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          <div className="space-y-2">
            {bluePicks.map((hero, idx) => {
              const isActive =
                currentStep?.team === "blue" &&
                currentStep.action === "pick" &&
                currentStep.slot === idx;
              return (
                <div
                  key={`b-pick-${idx}`}
                  className={`flex items-center justify-between rounded-xl border px-4 py-2.5 transition ${
                    isActive
                      ? "border-blue-400 bg-blue-950/35"
                      : "border-white/10 bg-white/[0.02]"
                  }`}
                >
                  <AnimatePresence mode="wait">
                    {hero ? (
                      <motion.div
                        key={hero.id}
                        initial={{ x: -10, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="flex items-center gap-3"
                      >
                        <span
                          className="flex h-7 w-7 items-center justify-center rounded-md font-display text-xs font-bold text-slate-950"
                          style={{ backgroundColor: hero.accent }}
                        >
                          {hero.abbr}
                        </span>
                        <span className="text-sm font-semibold text-white">
                          {hero.name}
                        </span>
                      </motion.div>
                    ) : (
                      <span className="text-xs text-white/35">
                        {isActive ? "Menunggu pilihan..." : `Slot Pick ${idx + 1}`}
                      </span>
                    )}
                  </AnimatePresence>
                  {hero && (
                    <span className="text-xs capitalize text-[var(--ink-secondary)]">
                      {hero.role}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="space-y-2">
            {redPicks.map((hero, idx) => {
              const isActive =
                currentStep?.team === "red" &&
                currentStep.action === "pick" &&
                currentStep.slot === idx;
              return (
                <div
                  key={`r-pick-${idx}`}
                  className={`flex items-center justify-between rounded-xl border px-4 py-2.5 transition ${
                    isActive
                      ? "border-rose-400 bg-rose-950/35"
                      : "border-white/10 bg-white/[0.02]"
                  }`}
                >
                  {hero ? (
                    <span className="text-xs capitalize text-[var(--ink-secondary)]">
                      {hero.role}
                    </span>
                  ) : (
                    <span />
                  )}
                  <AnimatePresence mode="wait">
                    {hero ? (
                      <motion.div
                        key={hero.id}
                        initial={{ x: 10, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="flex items-center gap-3"
                      >
                        <span className="text-sm font-semibold text-white">
                          {hero.name}
                        </span>
                        <span
                          className="flex h-7 w-7 items-center justify-center rounded-md font-display text-xs font-bold text-slate-950"
                          style={{ backgroundColor: hero.accent }}
                        >
                          {hero.abbr}
                        </span>
                      </motion.div>
                    ) : (
                      <span className="text-xs text-white/35">
                        {isActive ? "Menunggu pilihan..." : `Slot Pick ${idx + 1}`}
                      </span>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Operator Action Strip */}
      <div className="bg-[#0e141e] p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1 rounded-xl border border-white/10 bg-[#080b10] p-1">
            {ROLES.map((role) => {
              const active = roleFilter === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => setRoleFilter(role)}
                  className="relative rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors"
                >
                  {active && (
                    <motion.span
                      layoutId="demo-role-pill"
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0 rounded-lg bg-[var(--blue-team)]"
                    />
                  )}
                  <span className={`relative z-10 ${active ? "text-white" : "text-[var(--ink-secondary)] hover:text-white"}`}>
                    {role}
                  </span>
                </button>
              );
            })}
          </div>

          <span className="text-xs font-medium text-[var(--ink-secondary)]">
            {currentStep ? (
              <>
                Coba klik hero untuk{" "}
                <span className="font-semibold text-[var(--blue-bright)]">
                  {currentStep.label}
                </span>
              </>
            ) : (
              "Simulasi selesai — klik Reset untuk mengulang"
            )}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {visibleHeroes.map((hero) => {
            const isUsed = usedIds.has(hero.id);
            return (
              <button
                key={hero.id}
                type="button"
                disabled={isUsed || !currentStep}
                onClick={() => handleSelectHero(hero)}
                className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition ${
                  isUsed
                    ? "border-white/5 bg-white/[0.01] opacity-35 cursor-not-allowed"
                    : "border-white/10 bg-white/[0.03] hover:border-blue-400/60 hover:bg-white/[0.07]"
                }`}
              >
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-display text-xs font-bold text-slate-950"
                  style={{ backgroundColor: hero.accent }}
                >
                  {hero.abbr}
                </span>
                <div className="min-w-0">
                  <div className="truncate text-xs sm:text-sm font-semibold text-white">
                    {hero.name}
                  </div>
                  <div className="text-[11px] capitalize text-[var(--ink-muted)]">
                    {hero.role}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
