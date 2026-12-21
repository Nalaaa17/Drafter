"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw } from "lucide-react";

type ViewMode = "operator" | "overlay" | "split";

interface SampleHero {
  id: string;
  name: string;
  role: string;
  abbr: string;
  accent: string;
}

const SAMPLE_HEROES: SampleHero[] = [
  { id: "fanny", name: "Fanny", role: "Jungle", abbr: "FN", accent: "#38BDF8" },
  { id: "chou", name: "Chou", role: "EXP", abbr: "CH", accent: "#F59E0B" },
  { id: "valentina", name: "Valentina", role: "Mid", abbr: "VL", accent: "#C084FC" },
  { id: "claude", name: "Claude", role: "Gold", abbr: "CL", accent: "#34D399" },
];

const VIEW_MODES: { id: ViewMode; label: string }[] = [
  { id: "split", label: "Split Sync" },
  { id: "operator", label: "Layar Operator" },
  { id: "overlay", label: "Output OBS (1920×1080)" },
];

export function ProductShowcase() {
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [selectedHeroes, setSelectedHeroes] = useState<SampleHero[]>([
    SAMPLE_HEROES[0],
  ]);

  function handlePickSample(hero: SampleHero) {
    setSelectedHeroes((prev) => {
      if (prev.some((h) => h.id === hero.id)) return prev;
      if (prev.length >= 4) return [...prev.slice(1), hero];
      return [...prev, hero];
    });
  }

  function handleReset() {
    setSelectedHeroes([SAMPLE_HEROES[0]]);
  }

  const showOperator = viewMode === "operator" || viewMode === "split";
  const showOverlay = viewMode === "overlay" || viewMode === "split";

  return (
    <div className="space-y-6">
      {/* Segmented Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap rounded-lg border border-white/10 bg-[#111113] p-1">
          {VIEW_MODES.map((tab) => {
            const active = viewMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewMode(tab.id)}
                className="relative rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors"
              >
                {active && (
                  <motion.span
                    layoutId="showcase-mode-pill"
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 rounded-md bg-white/10"
                  />
                )}
                <span
                  className={`relative z-10 ${
                    active ? "text-white" : "text-[var(--ink-secondary)] hover:text-white"
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-white/10 bg-[#111113] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition hover:border-white/20 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Demo
        </button>
      </div>

      {/* Main Showcase Frame */}
      <div className="rounded-lg border border-white/10 bg-[#111113] overflow-hidden">
        <div
          className={`grid gap-px bg-white/10 ${
            viewMode === "split" ? "grid-cols-1 lg:grid-cols-12" : "grid-cols-1"
          }`}
        >
          {/* Operator View */}
          {showOperator && (
            <div
              className={`bg-[#111113] p-5 sm:p-7 space-y-5 ${
                viewMode === "split" ? "lg:col-span-5" : ""
              }`}
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="font-mono-data text-xs text-[var(--ink-secondary)]">
                  /control/mpl-match-01
                </span>
                <span className="text-[11px] font-medium text-[var(--blue-bright)]">
                  Panel Operator
                </span>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-[var(--ink-secondary)]">
                  Klik hero di bawah untuk mengirim pilihan ke layar OBS:
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {SAMPLE_HEROES.map((hero) => {
                    const isPicked = selectedHeroes.some((h) => h.id === hero.id);
                    return (
                      <button
                        key={hero.id}
                        type="button"
                        disabled={isPicked}
                        onClick={() => handlePickSample(hero)}
                        className={`min-h-[48px] flex items-center gap-3 rounded-md border px-3 py-2 text-left transition ${
                          isPicked
                            ? "border-white/5 bg-white/[0.02] opacity-40 cursor-not-allowed"
                            : "border-white/10 bg-[#09090b] hover:border-white/25 hover:bg-white/[0.04]"
                        }`}
                      >
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded font-display text-xs font-bold text-zinc-950"
                          style={{ backgroundColor: hero.accent }}
                        >
                          {hero.abbr}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-white">
                            {hero.name}
                          </div>
                          <div className="text-[11px] text-[var(--ink-muted)]">
                            {hero.role}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* OBS Overlay View */}
          {showOverlay && (
            <div
              className={`bg-[#09090b] p-5 sm:p-7 flex flex-col justify-between space-y-6 ${
                viewMode === "split" ? "lg:col-span-7" : ""
              }`}
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="font-mono-data text-xs text-[var(--ink-secondary)]">
                  /overlay/mpl-match-01
                </span>
                <span className="font-mono-data text-[11px] text-[var(--ink-muted)]">
                  1920×1080 TRANSPARENT
                </span>
              </div>

              {/* Simulated OBS Output */}
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-md border border-white/10 bg-[#111113] px-4 py-3">
                  <span className="font-display text-lg font-bold tracking-wide text-blue-200">
                    BLUE TEAM
                  </span>
                  <span className="font-mono-data text-sm font-semibold text-[var(--tally-amber)]">
                    00:28
                  </span>
                  <span className="font-display text-lg font-bold tracking-wide text-rose-200">
                    RED TEAM
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[0, 1, 2, 3].map((idx) => {
                    const hero = selectedHeroes[idx] ?? null;
                    return (
                      <div
                        key={`slot-${idx}`}
                        className={`h-24 rounded-md border flex flex-col items-center justify-center p-3 transition ${
                          hero
                            ? "border-blue-500/40 bg-blue-950/20"
                            : "border-white/10 bg-[#111113]/50"
                        }`}
                      >
                        <AnimatePresence mode="wait">
                          {hero ? (
                            <motion.div
                              key={hero.id}
                              initial={{ opacity: 0, y: 8, scale: 0.95 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                              className="flex flex-col items-center text-center"
                            >
                              <span
                                className="mb-1.5 flex h-8 w-8 items-center justify-center rounded font-display text-xs font-bold text-zinc-950"
                                style={{ backgroundColor: hero.accent }}
                              >
                                {hero.abbr}
                              </span>
                              <span className="text-xs font-semibold text-white">
                                {hero.name}
                              </span>
                              <span className="text-[10px] text-[var(--ink-secondary)]">
                                {hero.role}
                              </span>
                            </motion.div>
                          ) : (
                            <span className="font-mono-data text-[11px] text-[var(--ink-muted)]">
                              PICK {idx + 1}
                            </span>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quick Sample Strip when in Overlay-only mode */}
              {viewMode === "overlay" && (
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                  <span className="text-xs text-[var(--ink-secondary)] mr-1">
                    Uji pilih hero:
                  </span>
                  {SAMPLE_HEROES.map((hero) => {
                    const isPicked = selectedHeroes.some((h) => h.id === hero.id);
                    return (
                      <button
                        key={hero.id}
                        type="button"
                        disabled={isPicked}
                        onClick={() => handlePickSample(hero)}
                        className="rounded border border-white/10 bg-[#111113] px-2.5 py-1 text-xs font-medium text-white transition hover:border-white/25 disabled:opacity-35"
                      >
                        {hero.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
