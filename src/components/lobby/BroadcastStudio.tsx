"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeftRight,
  Minus,
  Palette,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Undo2,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import mlbbHeroes from "@/data/mlbb.json";
import { playSfx } from "@/lib/sfx";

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

const SKINS = {
  arena: {
    name: "Arena Obsidian",
    stageBg: "from-[#070a10] via-[#0b1019] to-[#080b12]",
    blueBox: "border-blue-500/35 bg-blue-950/35 text-blue-50",
    redBox: "border-rose-500/35 bg-rose-950/35 text-rose-50",
    blueActive: "border-blue-400 bg-blue-950/45 shadow-[0_0_0_1px_rgba(56,189,248,0.35)]",
    redActive: "border-rose-400 bg-rose-950/45 shadow-[0_0_0_1px_rgba(251,113,133,0.35)]",
    timerAccent: "text-amber-400",
  },
  gold: {
    name: "Championship Gold",
    stageBg: "from-[#0b0a08] via-[#15120c] to-[#090806]",
    blueBox: "border-amber-400/40 bg-amber-950/30 text-amber-50",
    redBox: "border-stone-400/35 bg-stone-900/60 text-stone-100",
    blueActive: "border-amber-400 bg-amber-950/45 shadow-[0_0_0_1px_rgba(251,191,36,0.35)]",
    redActive: "border-stone-300 bg-stone-800/70 shadow-[0_0_0_1px_rgba(214,211,209,0.35)]",
    timerAccent: "text-amber-300",
  },
  emerald: {
    name: "Cyber Emerald",
    stageBg: "from-[#060d0c] via-[#0a1715] to-[#060b0a]",
    blueBox: "border-emerald-400/35 bg-emerald-950/35 text-emerald-50",
    redBox: "border-fuchsia-400/35 bg-fuchsia-950/30 text-fuchsia-50",
    blueActive: "border-emerald-400 bg-emerald-950/50 shadow-[0_0_0_1px_rgba(52,211,153,0.35)]",
    redActive: "border-fuchsia-400 bg-fuchsia-950/45 shadow-[0_0_0_1px_rgba(232,121,249,0.35)]",
    timerAccent: "text-emerald-300",
  },
} as const;

const ALL_HEROES = mlbbHeroes as Hero[];
const ROLES = ["semua", "jungle", "exp", "mid", "gold", "roam"] as const;

export function BroadcastStudio() {
  const [skinKey, setSkinKey] = useState<keyof typeof SKINS>("arena");
  const [blueName, setBlueName] = useState("ONIC ESPORTS");
  const [redName, setRedName] = useState("RRQ HOSHI");
  const [blueScore, setBlueScore] = useState(1);
  const [redScore, setRedScore] = useState(0);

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
  const [seconds, setSeconds] = useState<number>(28);
  const [timerRunning, setTimerRunning] = useState<boolean>(true);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(true);
  const [swapMode, setSwapMode] = useState<boolean>(false);
  const [swapOrigin, setSwapOrigin] = useState<{ team: "blue" | "red"; idx: number } | null>(
    null
  );

  const skin = SKINS[skinKey];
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
    setSwapMode(false);
    setSwapOrigin(null);

    const { team, action, slot } = currentStep;
    if (action === "ban") {
      if (sfxEnabled) playSfx("ban");
      if (team === "blue") {
        setBlueBans((prev) => prev.map((item, i) => (i === slot ? hero : item)));
      } else {
        setRedBans((prev) => prev.map((item, i) => (i === slot ? hero : item)));
      }
    } else {
      if (sfxEnabled) playSfx("lock");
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
    }, 900);
    return () => clearTimeout(id);
  });

  function handlePickSlotClick(team: "blue" | "red", idx: number) {
    if (!swapMode) return;
    const list = team === "blue" ? bluePicks : redPicks;
    if (!list[idx]) return;

    if (!swapOrigin) {
      setSwapOrigin({ team, idx });
      return;
    }

    if (swapOrigin.team !== team || swapOrigin.idx === idx) {
      setSwapOrigin(null);
      return;
    }

    if (sfxEnabled) playSfx("swap");
    const setter = team === "blue" ? setBluePicks : setRedPicks;
    setter((prev) => {
      const copy = [...prev];
      const temp = copy[swapOrigin.idx];
      copy[swapOrigin.idx] = copy[idx];
      copy[idx] = temp;
      return copy;
    });
    setSwapOrigin(null);
  }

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
    setSwapMode(false);
    setSwapOrigin(null);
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
    <div className="rounded-2xl border border-white/10 bg-[#0c111a] shadow-[0_28px_90px_-20px_rgba(0,0,0,0.9)] overflow-hidden">
      {/* Studio Toolbar: Skin Switcher, SFX, Auto-Play, Swap, Undo, Reset */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#111723] px-4 sm:px-6 py-3.5">
        {/* Skin Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]">
            <Palette className="h-3.5 w-3.5 text-[var(--blue-bright)]" />
            Tema Overlay:
          </span>
          <div className="flex flex-wrap gap-1 rounded-lg border border-white/10 bg-[#080b10] p-1">
            {(Object.keys(SKINS) as (keyof typeof SKINS)[]).map((key) => {
              const active = skinKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSkinKey(key)}
                  className="relative rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors"
                >
                  {active && (
                    <motion.span
                      layoutId="skin-pill"
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0 rounded-md bg-white/15"
                    />
                  )}
                  <span className={`relative z-10 ${active ? "text-white" : "text-[var(--ink-muted)] hover:text-white"}`}>
                    {SKINS[key].name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleAutoPlay}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              autoPlay
                ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                : "border-blue-400/40 bg-blue-500/15 text-blue-100 hover:bg-blue-500/25"
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            {autoPlay ? "Stop Demo" : "Auto-Play"}
          </button>

          <button
            type="button"
            onClick={() => {
              setSwapMode((s) => !s);
              setSwapOrigin(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              swapMode
                ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200"
                : "border-white/10 bg-white/[0.04] text-[var(--ink-secondary)] hover:text-white"
            }`}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            {swapMode ? "Pilih 2 Slot..." : "Mode Swap"}
          </button>

          <button
            type="button"
            onClick={() => setSfxEnabled((s) => !s)}
            aria-label={sfxEnabled ? "Matikan efek suara" : "Aktifkan efek suara"}
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition hover:text-white"
          >
            {sfxEnabled ? <Volume2 className="h-3.5 w-3.5 text-[var(--signal-green)]" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setTimerRunning((r) => !r)}
            aria-label={timerRunning ? "Jeda timer" : "Jalankan timer"}
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition hover:text-white"
          >
            {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition hover:text-white disabled:opacity-35"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Live Broadcast Stage */}
      <div className={`bg-gradient-to-b ${skin.stageBg} p-4 sm:p-7 border-b border-white/10 transition-colors duration-300`}>
        {/* Live Editable Team Headers & Scoreboard */}
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-4 mb-6">
          {/* Blue Team Editable */}
          <div className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 transition-colors ${skin.blueBox}`}>
            <input
              type="text"
              value={blueName}
              onChange={(e) => setBlueName(e.target.value)}
              aria-label="Nama Tim Biru"
              className="w-full min-w-0 bg-transparent font-display text-lg sm:text-xl font-bold tracking-wide uppercase focus:outline-none"
            />
            <div className="flex items-center gap-1.5 shrink-0 ml-2">
              <button
                type="button"
                onClick={() => setBlueScore((s) => Math.max(0, s - 1))}
                aria-label="Kurangi skor biru"
                className="flex h-6 w-6 items-center justify-center rounded bg-black/30 hover:bg-black/50"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="font-mono-data text-lg font-bold w-5 text-center">
                {blueScore}
              </span>
              <button
                type="button"
                onClick={() => setBlueScore((s) => s + 1)}
                aria-label="Tambah skor biru"
                className="flex h-6 w-6 items-center justify-center rounded bg-black/30 hover:bg-black/50"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>

          {/* Center Phase & Countdown */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-white/10 bg-[#0d121b]/90 px-5 py-2 min-w-[136px]">
            <AnimatePresence mode="wait">
              <motion.span
                key={currentStep ? currentStep.label : "done"}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.16 }}
                className={`text-[11px] font-semibold uppercase tracking-wider ${skin.timerAccent}`}
              >
                {currentStep ? currentStep.label : "Draft Selesai"}
              </motion.span>
            </AnimatePresence>
            <span
              className={`font-mono-data text-2xl font-bold leading-tight ${
                seconds <= 5 && currentStep ? "text-rose-400" : "text-white"
              }`}
            >
              {currentStep ? `00:${String(seconds).padStart(2, "0")}` : "SWAP"}
            </span>
          </div>

          {/* Red Team Editable */}
          <div className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 transition-colors ${skin.redBox}`}>
            <div className="flex items-center gap-1.5 shrink-0 mr-2">
              <button
                type="button"
                onClick={() => setRedScore((s) => Math.max(0, s - 1))}
                aria-label="Kurangi skor merah"
                className="flex h-6 w-6 items-center justify-center rounded bg-black/30 hover:bg-black/50"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="font-mono-data text-lg font-bold w-5 text-center">
                {redScore}
              </span>
              <button
                type="button"
                onClick={() => setRedScore((s) => s + 1)}
                aria-label="Tambah skor merah"
                className="flex h-6 w-6 items-center justify-center rounded bg-black/30 hover:bg-black/50"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
            <input
              type="text"
              value={redName}
              onChange={(e) => setRedName(e.target.value)}
              aria-label="Nama Tim Merah"
              className="w-full min-w-0 bg-transparent text-right font-display text-lg sm:text-xl font-bold tracking-wide uppercase focus:outline-none"
            />
          </div>
        </div>

        {/* Bans Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-white/60 mr-1">Ban</span>
            {blueBans.map((hero, idx) => {
              const isActive =
                currentStep?.team === "blue" &&
                currentStep.action === "ban" &&
                currentStep.slot === idx;
              return (
                <div
                  key={`b-ban-${idx}`}
                  className={`relative flex h-11 w-11 items-center justify-center rounded-lg border transition-all ${
                    isActive ? skin.blueActive : "border-white/10 bg-white/[0.03]"
                  }`}
                >
                  {hero ? (
                    <motion.div
                      initial={{ scale: 1.35, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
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
                  className={`relative flex h-11 w-11 items-center justify-center rounded-lg border transition-all ${
                    isActive ? skin.redActive : "border-white/10 bg-white/[0.03]"
                  }`}
                >
                  {hero ? (
                    <motion.div
                      initial={{ scale: 1.35, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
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
            <span className="text-xs font-semibold text-white/60 ml-1">Ban</span>
          </div>
        </div>

        {/* Pick Slots (Interactive Swap Supported!) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          <div className="space-y-2">
            {bluePicks.map((hero, idx) => {
              const isActive =
                currentStep?.team === "blue" &&
                currentStep.action === "pick" &&
                currentStep.slot === idx;
              const isSwapSelected =
                swapOrigin?.team === "blue" && swapOrigin.idx === idx;
              return (
                <motion.button
                  layout
                  type="button"
                  key={`b-pick-${idx}-${hero?.id ?? "empty"}`}
                  onClick={() => handlePickSlotClick("blue", idx)}
                  className={`w-full flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-all ${
                    isSwapSelected
                      ? "border-emerald-400 bg-emerald-950/45 ring-2 ring-emerald-400/40"
                      : isActive
                        ? skin.blueActive
                        : "border-white/10 bg-white/[0.02]"
                  } ${swapMode && hero ? "cursor-pointer hover:border-emerald-400/70" : "cursor-default"}`}
                >
                  {hero ? (
                    <motion.div
                      initial={{ x: -12, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className="flex items-center gap-3"
                    >
                      <span
                        className="flex h-8 w-8 items-center justify-center rounded-lg font-display text-sm font-extrabold text-slate-950"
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
                  {hero && (
                    <span className="text-xs capitalize text-[var(--ink-secondary)]">
                      {swapMode ? "Klik tukar" : hero.role}
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>

          <div className="space-y-2">
            {redPicks.map((hero, idx) => {
              const isActive =
                currentStep?.team === "red" &&
                currentStep.action === "pick" &&
                currentStep.slot === idx;
              const isSwapSelected =
                swapOrigin?.team === "red" && swapOrigin.idx === idx;
              return (
                <motion.button
                  layout
                  type="button"
                  key={`r-pick-${idx}-${hero?.id ?? "empty"}`}
                  onClick={() => handlePickSlotClick("red", idx)}
                  className={`w-full flex items-center justify-between rounded-xl border px-4 py-3 text-right transition-all ${
                    isSwapSelected
                      ? "border-emerald-400 bg-emerald-950/45 ring-2 ring-emerald-400/40"
                      : isActive
                        ? skin.redActive
                        : "border-white/10 bg-white/[0.02]"
                  } ${swapMode && hero ? "cursor-pointer hover:border-emerald-400/70" : "cursor-default"}`}
                >
                  {hero ? (
                    <span className="text-xs capitalize text-[var(--ink-secondary)]">
                      {swapMode ? "Klik tukar" : hero.role}
                    </span>
                  ) : (
                    <span />
                  )}
                  {hero ? (
                    <motion.div
                      initial={{ x: 12, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className="flex items-center gap-3"
                    >
                      <span className="text-sm font-semibold text-white">
                        {hero.name}
                      </span>
                      <span
                        className="flex h-8 w-8 items-center justify-center rounded-lg font-display text-sm font-extrabold text-slate-950"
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
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Operator Control Strip */}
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
                      layoutId="studio-role-tab"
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

          <span className="text-xs font-semibold text-[var(--blue-bright)]">
            {swapMode
              ? "Mode Swap aktif: klik 2 hero di tim yang sama"
              : currentStep
                ? `Giliran aktif: ${currentStep.label}`
                : "Draft selesai — aktifkan Mode Swap atau Reset"}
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
                className={`group rounded-xl border text-left transition ${
                  isUsed
                    ? "border-white/5 bg-white/[0.01] opacity-35 cursor-not-allowed"
                    : "border-white/10 bg-white/[0.03] hover:border-blue-400/60 hover:bg-white/[0.07]"
                }`}
              >
                <div className="flex items-center gap-2.5 px-3 py-2.5 transition-transform duration-150 group-hover:translate-x-0.5">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-display text-xs font-extrabold text-slate-950"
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
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
