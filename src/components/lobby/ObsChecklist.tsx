"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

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
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  function toggle(num: string) {
    setChecked((prev) => ({ ...prev, [num]: !prev[num] }));
  }

  return (
    <ol className="divide-y divide-white/[0.08] border-t border-b border-white/[0.08]">
      {STEPS.map((step) => {
        const isDone = Boolean(checked[step.num]);
        return (
          <li key={step.num}>
            <button
              type="button"
              onClick={() => toggle(step.num)}
              className="w-full py-5 flex items-start gap-4 sm:gap-5 text-left transition hover:bg-white/[0.02] px-2 -mx-2 rounded-lg"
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
                  className={`text-base font-semibold mb-1 transition ${
                    isDone ? "text-[var(--ink-secondary)] line-through" : "text-white"
                  }`}
                >
                  {step.title}
                </h3>
                <p className="text-sm text-[var(--ink-secondary)]">{step.desc}</p>
              </div>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
