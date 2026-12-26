"use client";

import { useEffect, useMemo, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CountdownTimerProps {
  timerEndAt: string | null;
  isPaused: boolean;
  remainingSeconds: number;
  phaseLabel: string;
  team?: "blue" | "red" | null;
  variant?: "overlay" | "control" | "compact";
  transparentFrame?: boolean;
  onTogglePause?: () => void;
  onReset?: () => void;
}

export function CountdownTimer({
  timerEndAt,
  isPaused,
  remainingSeconds,
  phaseLabel,
  team = null,
  variant = "overlay",
  transparentFrame = false,
  onTogglePause,
  onReset,
}: CountdownTimerProps) {
  const [nowTick, setNowTick] = useState<number>(0);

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

  const isTimeUp = !isPaused && displaySeconds === 0;
  const isWarning = !isPaused && displaySeconds <= 5;
  const formatted = String(displaySeconds).padStart(2, "0");

  const phaseColor =
    team === "blue"
      ? "text-[var(--blue-bright)]"
      : team === "red"
        ? "text-[var(--red-bright)]"
        : "text-[var(--tally-amber)]";

  if (variant === "compact") {
    return (
      <div className="text-center px-2 sm:px-3">
        <div className={`text-[11px] font-semibold uppercase tracking-wider ${phaseColor}`}>
          {phaseLabel}
        </div>
        <div
          className={`font-mono-data text-lg sm:text-xl font-bold leading-tight ${
            isWarning ? "text-[var(--red-bright)]" : "text-white"
          }`}
        >
          00:{formatted}
        </div>
      </div>
    );
  }

  if (variant === "control") {
    return (
      <div className="flex flex-col items-center gap-2">
        <div className={`font-mono-data text-xs font-bold tracking-wider uppercase ${phaseColor}`}>
          {phaseLabel}
        </div>
        <div className="flex items-baseline gap-2">
          <span
            className={`font-mono-data text-3xl font-bold ${
              isWarning ? "text-[var(--red-bright)]" : "text-white"
            }`}
          >
            00:{formatted}
          </span>
          <span
            className={`font-mono-data text-[11px] uppercase ${
              isTimeUp ? "font-semibold text-[var(--red-bright)]" : "text-[var(--ink-muted)]"
            }`}
          >
            {isPaused ? "PAUSED" : isTimeUp ? "TIME UP" : "LIVE"}
          </span>
        </div>

        {(onTogglePause || onReset) && (
          <div className="flex items-center gap-2">
            {onTogglePause && (
              <Button
                type="button"
                size="sm"
                onClick={onTogglePause}
                className="min-h-[36px] bg-[#2563EB] text-xs font-semibold text-white hover:bg-blue-500"
              >
                {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                {isPaused ? "Start" : "Pause"}
              </Button>
            )}
            {onReset && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={onReset}
                className="min-h-[36px] border border-white/10 text-xs font-semibold"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Timer
              </Button>
            )}
          </div>
        )}
      </div>
    );
  }

  // Overlay variant (1920x1080 OBS)
  const overlayPhaseColor =
    team === "blue"
      ? "text-[#3B82F6]"
      : team === "red"
        ? "text-[#E11D48]"
        : "text-slate-300";

  return (
    <div
      className={`flex flex-col items-center justify-center rounded-lg px-4 py-2.5 ${
        transparentFrame
          ? "bg-transparent border border-transparent [text-shadow:0_2px_6px_rgba(0,0,0,0.9)]"
          : "border border-white/10 bg-[#11141B]/95"
      }`}
    >
      <span
        className={`mb-1 font-mono-data text-[11px] font-semibold tracking-widest uppercase ${overlayPhaseColor}`}
      >
        {phaseLabel}
      </span>
      <span
        className={`font-mono-data text-4xl font-bold leading-none tabular-nums ${
          isWarning ? "text-[#E11D48]" : "text-white"
        }`}
      >
        {formatted}
      </span>
    </div>
  );
}
