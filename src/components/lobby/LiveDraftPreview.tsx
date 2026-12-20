"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Crosshair,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Undo2,
  X,
  Zap,
} from "lucide-react";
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

function RoleIcon({ role, className = "h-3.5 w-3.5" }: { role: string; className?: string }) {
  switch (role) {
    case "jungle":
      return <Swords className={className} />;
    case "exp":
      return <Flame className={className} />;
    case "mid":
      return <Sparkles className={className} />;
    case "gold":
      return <Crosshair className={className} />;
    default:
      return <Shield className={className} />;
  }
}

export function LiveDraftPreview() {
  const [blueBans, setBlueBans] = useState<(Hero | null)[]>([ALL_HEROES[0], null]);
  const [redBans, setRedBans] = useState<(Hero | null)[]>([ALL_HEROES[4], null]);
  const [bluePicks, setBluePicks] = useState<(Hero | null)[]>([null, null, null]);
  const [redPicks, setRedPicks] = useState<(Hero | null)[]>([null, null, null]);
  const [phase, setPhase] = useState<number>(2);
  const [history, setHistory] = useState<
    { phase: number; team: "blue" | "red"; action: "ban" | "pick"; slot: number }[]
  >([
    { phase: 0, team: "blue", action: "ban", slot: 0 },
    { phase: 1, team: "red", action: "ban", slot: 0 },
  ]);

  const [roleFilter, setRoleFilter] = useState<(typeof ROLES)[number]>("semua");
  const [seconds, setSeconds] = useState<number>(28);
  const [timerRunning, setTimerRunning] = useState<boolean>(true);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);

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

  useEffect(() => {
    if (!timerRunning || !currentStep) return;
    const id = setInterval(() => {
      setSeconds((s) => (s > 1 ? s - 1 : 30));
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, currentStep]);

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
    setSeconds(30);
  }

  useEffect(() => {
    if (!autoPlay) return;
    if (!currentStep) {
      setAutoPlay(false);
      return;
    }
    const id = setTimeout(() => {
      const nextHero = ALL_HEROES.find((h) => !usedIds.has(h.id));
      if (nextHero) handleSelectHero(nextHero);
    }, 950);
    return () => clearTimeout(id);
  });

  function handleUndo() {
    if (history.length === 0) return;
    setAutoPlay(false);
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
    setSeconds(30);
  }

  function handleReset() {
    setAutoPlay(false);
    setBlueBans([null, null]);
    setRedBans([null, null]);
    setBluePicks([null, null, null]);
    setRedPicks([null, null, null]);
    setHistory([]);
    setPhase(0);
    setSeconds(30);
  }

  function handleToggleAutoPlay() {
    if (!currentStep) {
      handleReset();
      setAutoPlay(true);
    } else {
      setAutoPlay((prev) => !prev);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border border-white/10 bg-[#0d121b] shadow-[0_24px_80px_-20px_rgba(0,0,0,0.85)] overflow-hidden"
    >
      {/* Monitor Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#121824] px-4 sm:px-6 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--signal-green)] opacity-60" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--signal-green)]" />
          </span>
          <span className="text-xs sm:text-sm font-semibold text-white">
            Pratinjau Overlay OBS
          </span>
          <span className="hidden sm:inline text-xs text-[var(--ink-muted)]">
            · 1920×1080 Transparan
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleAutoPlay}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              autoPlay
                ? "border-amber-400/50 bg-amber-500/15 text-amber-200"
                : "border-blue-400/40 bg-blue-500/15 text-blue-100 hover:bg-blue-500/25"
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            {autoPlay ? "Hentikan Demo" : "Auto-Play Demo"}
          </button>

          <button
            type="button"
            onClick={() => setTimerRunning((r) => !r)}
            aria-label={timerRunning ? "Jeda timer" : "Jalankan timer"}
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition hover:bg-white/[0.08] hover:text-white"
          >
            {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition hover:bg-white/[0.08] hover:text-white disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Undo
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition hover:bg-white/[0.08] hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Broadcast Stage */}
      <div className="bg-gradient-to-b from-[#080b11] to-[#0b1019] p-4 sm:p-7 border-b border-white/10">
        {/* Match Scoreboard */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-5 mb-6">
          <div className="flex items-center justify-between rounded-xl border border-blue-500/25 bg-blue-950/30 px-3 sm:px-5 py-2.5 sm:py-3">
            <span className="font-display text-sm sm:text-xl font-bold tracking-wide text-blue-50 truncate">
              ONIC ESPORTS
            </span>
            <span className="font-mono-data text-sm sm:text-xl font-bold text-blue-300 ml-2">
              1
            </span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl border border-white/10 bg-[#111723] px-3 sm:px-5 py-2 min-w-[88px] sm:min-w-[136px]">
            <AnimatePresence mode="wait">
              <motion.span
                key={currentStep ? currentStep.label : "done"}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.16 }}
                className="text-[11px] font-semibold text-[var(--tally-amber)] whitespace-nowrap"
              >
                {currentStep ? currentStep.label : "Selesai"}
              </motion.span>
            </AnimatePresence>
            <span
              className={`font-mono-data text-xl sm:text-2xl font-bold leading-tight transition-colors ${
                seconds <= 5 && currentStep ? "text-rose-400" : "text-white"
              }`}
            >
              {currentStep ? `00:${String(seconds).padStart(2, "0")}` : "SWAP"}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-rose-500/25 bg-rose-950/30 px-3 sm:px-5 py-2.5 sm:py-3">
            <span className="font-mono-data text-sm sm:text-xl font-bold text-rose-300 mr-2">
              0
            </span>
            <span className="font-display text-sm sm:text-xl font-bold tracking-wide text-rose-50 truncate text-right">
              RRQ HOSHI
            </span>
          </div>
        </div>

        {/* Ban Slots Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-blue-300/80 mr-1">Ban</span>
            {blueBans.map((hero, idx) => {
              const isActive =
                currentStep?.team === "blue" &&
                currentStep.action === "ban" &&
                currentStep.slot === idx;
              return (
                <div
                  key={`b-ban-${idx}`}
                  className={`relative flex h-11 w-11 items-center justify-center rounded-lg border transition-all ${
                    isActive
                      ? "border-blue-400 bg-blue-950/50 shadow-[0_0_0_2px_rgba(56,189,248,0.28)]"
                      : "border-white/10 bg-white/[0.03]"
                  }`}
                >
                  {hero ? (
                    <motion.div
                      initial={{ scale: 1.3, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className="relative flex h-full w-full items-center justify-center"
                    >
                      <RoleIcon role={hero.role} className="h-4 w-4 text-slate-500" />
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
                  className={`relative flex h-11 w-11 items-center justify-center rounded-lg border transition-all ${
                    isActive
                      ? "border-rose-400 bg-rose-950/50 shadow-[0_0_0_2px_rgba(251,113,133,0.28)]"
                      : "border-white/10 bg-white/[0.03]"
                  }`}
                >
                  {hero ? (
                    <motion.div
                      initial={{ scale: 1.3, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className="relative flex h-full w-full items-center justify-center"
                    >
                      <RoleIcon role={hero.role} className="h-4 w-4 text-slate-500" />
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
            <span className="text-xs font-semibold text-rose-300/80 ml-1">Ban</span>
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
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 transition-all ${
                    isActive
                      ? "border-blue-400 bg-blue-950/35 shadow-[0_0_0_1px_rgba(56,189,248,0.3)]"
                      : "border-white/10 bg-white/[0.02]"
                  }`}
                >
                  <AnimatePresence mode="wait">
                    {hero ? (
                      <motion.div
                        key={hero.id}
                        initial={{ x: -12, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                        className="flex items-center gap-3"
                      >
                        <span
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-950"
                          style={{ backgroundColor: hero.accent }}
                        >
                          <RoleIcon role={hero.role} className="h-4 w-4" />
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
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 transition-all ${
                    isActive
                      ? "border-rose-400 bg-rose-950/35 shadow-[0_0_0_1px_rgba(251,113,133,0.3)]"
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
                        initial={{ x: 12, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                        className="flex items-center gap-3"
                      >
                        <span className="text-sm font-semibold text-white">
                          {hero.name}
                        </span>
                        <span
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-950"
                          style={{ backgroundColor: hero.accent }}
                        >
                          <RoleIcon role={hero.role} className="h-4 w-4" />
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

      {/* Operator Control Strip with Role Tabs */}
      <div className="bg-[#0e141e] p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1 rounded-xl border border-white/10 bg-[#090d14] p-1">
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
                      layoutId="sim-role-tab"
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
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

          <span className="text-xs font-semibold text-[var(--blue-bright)]">
            {currentStep ? `Giliran aktif: ${currentStep.label}` : "Simulasi selesai — klik Reset"}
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
                className={`group rounded-xl border p-0 text-left transition ${
                  isUsed
                    ? "border-white/5 bg-white/[0.01] opacity-35 cursor-not-allowed"
                    : "border-white/10 bg-white/[0.03] hover:border-blue-400/60 hover:bg-white/[0.07]"
                }`}
              >
                <div className="flex items-center gap-2.5 px-3 py-2.5 transition-transform duration-150 group-hover:translate-x-0.5">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-950"
                    style={{ backgroundColor: hero.accent }}
                  >
                    <RoleIcon role={hero.role} className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-xs sm:text-sm font-semibold text-white">
                      {hero.name}
                    </div>
                    <div className="text-[11px] capitalize text-[var(--ink-muted)]">
                      {hero.role}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
