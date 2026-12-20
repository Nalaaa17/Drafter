"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Monitor, Radio, Smartphone, Wifi, WifiOff, Zap } from "lucide-react";

type SyncPath = "offline" | "realtime";

interface SignalEvent {
  id: number;
  label: string;
  payload: string;
  latency: string;
}

export function ArchitectureShowcase() {
  const [syncPath, setSyncPath] = useState<SyncPath>("realtime");
  const [overlayAlpha, setOverlayAlpha] = useState(true);
  const [lastEvent, setLastEvent] = useState<SignalEvent>({
    id: 1,
    label: "BLUE PICK 1 · Fanny",
    payload: '{ phase: 6, pick: "fanny" }',
    latency: "42 ms",
  });
  const [pulseKey, setPulseKey] = useState(1);

  function triggerSignal(label: string, payload: string) {
    const ms = syncPath === "offline" ? "2 ms" : `${Math.floor(38 + Math.random() * 45)} ms`;
    setLastEvent({
      id: Date.now(),
      label,
      payload,
      latency: ms,
    });
    setPulseKey((k) => k + 1);
  }

  return (
    <div className="space-y-6">
      {/* Sync Mode Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-[#0d121b] p-1.5">
          <button
            type="button"
            onClick={() => setSyncPath("realtime")}
            className="relative inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors"
          >
            {syncPath === "realtime" && (
              <motion.span
                layoutId="sync-path-pill"
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 rounded-lg bg-[var(--blue-team)]"
              />
            )}
            <Wifi className={`relative z-10 h-4 w-4 ${syncPath === "realtime" ? "text-white" : "text-[var(--ink-secondary)]"}`} />
            <span className={`relative z-10 ${syncPath === "realtime" ? "text-white" : "text-[var(--ink-secondary)]"}`}>
              Multi-Perangkat (Supabase Realtime)
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSyncPath("offline")}
            className="relative inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors"
          >
            {syncPath === "offline" && (
              <motion.span
                layoutId="sync-path-pill"
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 rounded-lg bg-[var(--blue-team)]"
              />
            )}
            <WifiOff className={`relative z-10 h-4 w-4 ${syncPath === "offline" ? "text-white" : "text-[var(--ink-secondary)]"}`} />
            <span className={`relative z-10 ${syncPath === "offline" ? "text-white" : "text-[var(--ink-secondary)]"}`}>
              Mode 1 PC (BroadcastChannel)
            </span>
          </button>
        </div>

        <span className="font-mono-data text-xs text-[var(--signal-green)]">
          Latensi Terukur: {lastEvent.latency}
        </span>
      </div>

      {/* Interactive Dual-Screen Signal Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Operator Device */}
        <div className="lg:col-span-4 rounded-2xl border border-white/10 bg-[#0d121b] p-5 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-2 font-mono-data text-xs text-[var(--blue-bright)]">
                <Smartphone className="h-4 w-4" />
                /control/[room]
              </span>
              <span className="rounded bg-blue-500/15 px-2 py-0.5 text-[11px] font-semibold text-blue-300">
                OPERATOR
              </span>
            </div>
            <h3 className="font-display text-xl font-bold uppercase text-white mb-1.5">
              Klik Aksi Operator
            </h3>
            <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
              Tekan tombol di bawah untuk mengirim sinyal state ke layar OBS secara langsung:
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                triggerSignal("BLUE BAN 2 · Ling", '{ action: "ban", hero: "ling" }')
              }
              className="rounded-xl border border-rose-500/30 bg-rose-950/25 px-3 py-2.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-950/45 active:scale-[0.98]"
            >
              Ban Ling
            </button>
            <button
              type="button"
              onClick={() =>
                triggerSignal("RED PICK 2 · Chou", '{ action: "pick", hero: "chou" }')
              }
              className="rounded-xl border border-blue-500/30 bg-blue-950/25 px-3 py-2.5 text-xs font-semibold text-blue-200 transition hover:bg-blue-950/45 active:scale-[0.98]"
            >
              Pick Chou
            </button>
            <button
              type="button"
              onClick={() =>
                triggerSignal("SKOR TIM · 2 - 1", '{ blue_score: 2, red_score: 1 }')
              }
              className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-white/[0.08] active:scale-[0.98]"
            >
              Update Skor
            </button>
            <button
              type="button"
              onClick={() =>
                triggerSignal("TIMER SYNC · +30s", '{ timer_end_at: "+30s" }')
              }
              className="rounded-xl border border-amber-500/30 bg-amber-950/25 px-3 py-2.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-950/45 active:scale-[0.98]"
            >
              Reset Timer
            </button>
          </div>
        </div>

        {/* Center: Live Signal Bridge */}
        <div className="lg:col-span-3 rounded-2xl border border-white/10 bg-[#0a0e16] p-5 flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="font-mono-data text-[11px] uppercase tracking-wider text-[var(--ink-muted)] mb-3">
            {syncPath === "realtime" ? "WebSocket Realtime" : "Local BroadcastChannel"}
          </div>

          {/* Animated Signal Pulse Track */}
          <div className="relative w-full h-10 flex items-center justify-center my-2">
            <div className="w-full h-[2px] bg-white/10 rounded-full" />
            <motion.div
              key={pulseKey}
              initial={{ left: "0%", opacity: 1, scale: 0.8 }}
              animate={{ left: "88%", opacity: 0, scale: 1.15 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="absolute flex h-7 w-7 items-center justify-center rounded-full bg-[var(--blue-bright)] text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.65)]"
            >
              <Zap className="h-3.5 w-3.5" />
            </motion.div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={lastEvent.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="mt-3 w-full rounded-lg border border-white/10 bg-[#0f1520] px-3 py-2"
            >
              <div className="font-mono-data text-[11px] text-[var(--blue-bright)] truncate">
                {lastEvent.payload}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right: OBS Broadcast Monitor */}
        <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#0d121b] p-5 flex flex-col justify-between space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-mono-data text-xs text-[var(--red-bright)]">
              <Monitor className="h-4 w-4" />
              /overlay/[room]
            </span>
            <button
              type="button"
              onClick={() => setOverlayAlpha((a) => !a)}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                overlayAlpha
                  ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                  : "border-white/15 bg-white/[0.04] text-[var(--ink-secondary)]"
              }`}
            >
              {overlayAlpha ? "Latar Transparan: ON" : "Latar Game Simulasi"}
            </button>
          </div>

          {/* Mini OBS Scene */}
          <div
            className={`relative rounded-xl border border-white/10 p-4 overflow-hidden transition-colors ${
              overlayAlpha
                ? "bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:12px_12px] bg-[#080b10]"
                : "bg-gradient-to-br from-indigo-950/60 via-[#0d1322] to-rose-950/50"
            }`}
          >
            <div className="flex items-center justify-between text-[11px] text-[var(--ink-muted)] mb-3">
              <span className="inline-flex items-center gap-1.5 font-mono-data">
                <Radio className="h-3 w-3 text-[var(--signal-green)]" />
                1920×1080 SCENE
              </span>
              <span className="font-mono-data text-[var(--tally-amber)]">
                {lastEvent.latency}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={lastEvent.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-lg border border-blue-400/35 bg-[#0a0f18]/90 px-4 py-3 text-center"
              >
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--tally-amber)] mb-0.5">
                  Pembaruan Diterima OBS
                </div>
                <div className="font-display text-xl font-bold uppercase text-white">
                  {lastEvent.label}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <p className="text-xs text-[var(--ink-secondary)]">
            Penonton siaran hanya melihat hasil grafis bersih di layar ini—interaksi klik operator tidak pernah bocor ke OBS.
          </p>
        </div>
      </div>
    </div>
  );
}
