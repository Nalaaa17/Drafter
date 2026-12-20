"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Monitor, Sliders, Wifi } from "lucide-react";

const TABS = [
  {
    id: "operator",
    label: "Panel Operator",
    route: "/control/[room]",
    icon: Sliders,
    title: "Kendali Cepat dari Laptop atau Ponsel",
    description:
      "Operator mencari hero berdasarkan nama atau role, mengunci ban/pick sesuai urutan giliran resmi, membatalkan salah klik lewat Undo 1-klik, dan menukar posisi hero saat fase switching.",
    points: [
      "Pencarian instan & filter 5 role (Gold, Mid, Roam, Jungle, EXP)",
      "Pencegahan hero duplikat otomatis selama draft berlangsung",
      "Kontrol nama tim, skor seri BO3/BO5, Tukar Sisi, dan Reset Draft",
    ],
  },
  {
    id: "overlay",
    label: "Overlay OBS",
    route: "/overlay/[room]",
    icon: Monitor,
    title: "Kanvas Siaran 1920×1080 Transparan",
    description:
      "Browser Source OBS menampilkan grafis draft tanpa scrollbar, latar belakang transparan murni, dan animasi masuk yang halus tanpa membebani CPU komputer streaming.",
    points: [
      "Dimensi terkunci 1920×1080 dengan background transparan",
      "Hero yang di-ban tampil grayscale dengan tanda silang merah",
      "Efek suara ban, lock hero, dan peringatan timer bisa diatur dari OBS Mixer",
    ],
  },
  {
    id: "sync",
    label: "Sinkronisasi",
    route: "Realtime & 1-PC Offline",
    icon: Wifi,
    title: "Latensi < 300ms atau Tanpa Internet Sama Sekali",
    description:
      "Gunakan Supabase Realtime untuk produksi tim jarak jauh antar perangkat, atau aktifkan Mode 1 PC (BroadcastChannel) saat operator dan OBS berjalan di komputer yang sama.",
    points: [
      "Timer disinkronkan lewat satu timestamp target (timer_end_at)",
      "Tidak mengirim request database setiap detik sehingga hemat kuota",
      "Otomatis fallback lokal untuk kebutuhan turnamen offline",
    ],
  },
] as const;

export function ArchitectureShowcase() {
  const [activeId, setActiveId] = useState<(typeof TABS)[number]["id"]>("operator");
  const current = TABS.find((t) => t.id === activeId) ?? TABS[0];
  const Icon = current.icon;

  return (
    <div className="space-y-8">
      {/* Interactive Tab Switcher */}
      <div className="inline-flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-[#0d121b] p-1.5">
        {TABS.map((tab) => {
          const isActive = tab.id === activeId;
          const TabIcon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveId(tab.id)}
              className="relative inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
            >
              {isActive && (
                <motion.span
                  layoutId="arch-tab-pill"
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 rounded-lg bg-[var(--blue-team)]"
                />
              )}
              <TabIcon className={`relative z-10 h-4 w-4 ${isActive ? "text-white" : "text-[var(--ink-secondary)]"}`} />
              <span className={`relative z-10 ${isActive ? "text-white" : "text-[var(--ink-secondary)] hover:text-white"}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Animated Detail Panel */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 rounded-2xl border border-white/10 bg-[#0d121b] p-6 sm:p-8"
        >
          <div className="lg:col-span-6 space-y-3">
            <div className="inline-flex items-center gap-2 font-mono-data text-xs text-[var(--blue-bright)]">
              <Icon className="h-4 w-4" />
              <span>{current.route}</span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase text-white">
              {current.title}
            </h3>
            <p className="text-sm sm:text-base leading-relaxed text-[var(--ink-secondary)]">
              {current.description}
            </p>
          </div>

          <ul className="lg:col-span-6 space-y-3 border-t lg:border-t-0 lg:border-l border-white/10 pt-5 lg:pt-0 lg:pl-8 flex flex-col justify-center">
            {current.points.map((point) => (
              <li key={point} className="flex items-start gap-3 text-sm text-[var(--ink-primary)]">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--blue-bright)]" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
