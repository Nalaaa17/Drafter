"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy, Volume2 } from "lucide-react";
import { playSfx } from "@/lib/sfx";

const STEPS = [
  {
    num: "1",
    title: "Tambah Browser Source",
    desc: "Pada panel Sources di OBS Studio, pilih Browser dan tempel URL overlay room Anda.",
  },
  {
    num: "2",
    title: "Atur Resolusi 1920×1080",
    desc: "Isi Width 1920 dan Height 1080 agar posisi grafis menempel presisi pada scene siaran.",
  },
  {
    num: "3",
    title: "Kosongkan Custom CSS",
    desc: "Pastikan kolom Custom CSS bawaan OBS kosong agar latar transparan berjalan semestinya.",
  },
  {
    num: "4",
    title: "Aktifkan Control audio via OBS",
    desc: "Volume efek suara ban, lock hero, dan peringatan timer dapat diatur langsung dari OBS Audio Mixer.",
  },
];

export function ObsChecklist() {
  const [checked, setChecked] = useState<Record<string, boolean>>({ "1": true });
  const [customCssEmpty, setCustomCssEmpty] = useState(true);
  const [controlAudio, setControlAudio] = useState(true);
  const [vuLevel, setVuLevel] = useState(18);
  const [copied, setCopied] = useState(false);

  function toggleStep(num: string) {
    setChecked((prev) => ({ ...prev, [num]: !prev[num] }));
  }

  function handleTestObsAudio() {
    if (!controlAudio) return;
    playSfx("lock");
    setVuLevel(88);
    setTimeout(() => setVuLevel(46), 160);
    setTimeout(() => setVuLevel(18), 380);
  }

  async function handleCopyUrl() {
    try {
      await navigator.clipboard.writeText("https://drafter.app/overlay/mpl-match-01");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Interactive 4-Step Checklist */}
      <ol className="lg:col-span-6 divide-y divide-white/[0.08] border-t border-b border-white/[0.08]">
        {STEPS.map((step) => {
          const isDone = Boolean(checked[step.num]);
          return (
            <li key={step.num}>
              <button
                type="button"
                onClick={() => toggleStep(step.num)}
                className="w-full py-4.5 flex items-start gap-4 text-left transition hover:bg-white/[0.02] px-2 -mx-2 rounded-lg"
              >
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono-data text-xs font-semibold transition ${
                    isDone
                      ? "border-[var(--signal-green)] bg-[var(--signal-green)] text-slate-950"
                      : "border-white/15 bg-white/[0.03] text-[var(--tally-amber)]"
                  }`}
                >
                  {isDone ? (
                    <motion.span initial={{ scale: 0.5 }} animate={{ scale: 1 }}>
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    </motion.span>
                  ) : (
                    step.num
                  )}
                </span>

                <div>
                  <h3
                    className={`text-sm sm:text-base font-semibold mb-1 transition ${
                      isDone ? "text-[var(--ink-secondary)] line-through" : "text-white"
                    }`}
                  >
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">{step.desc}</p>
                </div>
              </button>
            </li>
          );
        })}
      </ol>

      {/* Right: Interactive OBS Browser Source Properties Simulator */}
      <div className="lg:col-span-6 rounded-2xl border border-white/10 bg-[#12161f] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 bg-[#1a202c] px-4 py-2.5">
          <span className="text-xs font-semibold text-white">
            Properties for &apos;Drafter Overlay&apos; (OBS Browser Source)
          </span>
          <span className="font-mono-data text-[11px] text-[var(--ink-muted)]">1920×1080</span>
        </div>

        <div className="p-5 space-y-4 text-xs">
          {/* URL Row */}
          <div className="space-y-1.5">
            <span className="block text-[var(--ink-secondary)] font-medium">URL</span>
            <div className="flex gap-2">
              <div className="flex-1 truncate rounded-lg border border-white/10 bg-[#080b10] px-3 py-2 font-mono-data text-[var(--blue-bright)]">
                https://drafter.app/overlay/mpl-match-01
              </div>
              <button
                type="button"
                onClick={handleCopyUrl}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-2 font-medium text-white hover:bg-white/[0.1]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[var(--signal-green)]" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Disalin" : "Salin"}
              </button>
            </div>
          </div>

          {/* Width & Height */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="block text-[var(--ink-secondary)] font-medium mb-1">Width</span>
              <div className="rounded-lg border border-white/10 bg-[#080b10] px-3 py-2 font-mono-data text-white">
                1920
              </div>
            </div>
            <div>
              <span className="block text-[var(--ink-secondary)] font-medium mb-1">Height</span>
              <div className="rounded-lg border border-white/10 bg-[#080b10] px-3 py-2 font-mono-data text-white">
                1080
              </div>
            </div>
          </div>

          {/* Interactive Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setCustomCssEmpty((v) => !v)}
              className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left transition ${
                customCssEmpty
                  ? "border-emerald-400/40 bg-emerald-950/25 text-emerald-100"
                  : "border-rose-400/40 bg-rose-950/25 text-rose-100"
              }`}
            >
              <span>Custom CSS</span>
              <span className="font-mono-data text-[11px] font-semibold">
                {customCssEmpty ? "KOSONG (OK)" : "TERISI"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setControlAudio((v) => !v)}
              className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left transition ${
                controlAudio
                  ? "border-blue-400/40 bg-blue-950/25 text-blue-100"
                  : "border-white/10 bg-[#080b10] text-[var(--ink-muted)]"
              }`}
            >
              <span>Control audio via OBS</span>
              <span className="font-mono-data text-[11px] font-semibold">
                {controlAudio ? "AKTIF" : "MATI"}
              </span>
            </button>
          </div>

          {/* OBS Audio Mixer Preview */}
          <div className="rounded-xl border border-white/10 bg-[#080b10] p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--ink-secondary)]">
                <Volume2 className="h-3.5 w-3.5 text-[var(--blue-bright)]" />
                OBS Audio Mixer · Drafter SFX
              </span>
              <button
                type="button"
                disabled={!controlAudio}
                onClick={handleTestObsAudio}
                className="rounded-md bg-[var(--blue-team)] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-blue-500 disabled:opacity-35"
              >
                Tes Audio SFX
              </button>
            </div>
            <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
              <motion.div
                animate={{ width: controlAudio ? `${vuLevel}%` : "0%" }}
                transition={{ duration: 0.14 }}
                className="h-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
