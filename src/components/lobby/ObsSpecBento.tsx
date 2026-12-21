"use client";

import { useState } from "react";
import { Check, Copy, Layers, Monitor, ShieldCheck, Sliders, Volume2, Wifi } from "lucide-react";

export function ObsSpecBento() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  async function handleCopy(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
      {/* Card 1: Dual Screen Isolation */}
      <div className="deck-panel rounded-lg p-5 md:col-span-6 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-mono-data text-[11px] font-semibold uppercase tracking-wider text-[var(--blue-bright)]">
              <Sliders className="h-3.5 w-3.5" />
              ARISTEKTUR DUA LAYAR
            </span>
            <span className="rounded border border-[var(--border-rack)] bg-[var(--bg-obsidian)] px-2 py-0.5 font-mono-data text-[11px] font-semibold text-white">
              0ms Leak
            </span>
          </div>
          <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-white">
            Kontrol Operator Terpisah dari Siaran
          </h3>
          <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
            Penonton siaran hanya melihat kanvas bersih di OBS. Operator bebas mencari hero, melakukan Undo, Swap posisi pick, atau mengubah skor dari laptop maupun ponsel tanpa pernah membocorkan kursor ke layar live.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[var(--border-rack)]">
          <div className="rounded-md border border-[var(--border-rack)] bg-[var(--bg-obsidian)] px-3 py-2">
            <div className="font-mono-data text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              KENDALI OPERATOR
            </div>
            <div className="font-mono-data text-xs font-semibold text-white mt-0.5">
              /control/[room]
            </div>
          </div>
          <div className="rounded-md border border-[var(--border-rack)] bg-[var(--bg-obsidian)] px-3 py-2">
            <div className="font-mono-data text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              SIARAN OBS
            </div>
            <div className="font-mono-data text-xs font-semibold text-white mt-0.5">
              /overlay/[room]
            </div>
          </div>
        </div>
      </div>

      {/* Card 2: Sync & Multi-Game */}
      <div className="deck-panel rounded-lg p-5 md:col-span-6 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-mono-data text-[11px] font-semibold uppercase tracking-wider text-[var(--signal-green)]">
              <Wifi className="h-3.5 w-3.5" />
              SINKRONISASI &amp; MODULAR
            </span>
            <span className="rounded border border-[var(--border-rack)] bg-[var(--bg-obsidian)] px-2 py-0.5 font-mono-data text-[11px] font-semibold text-white">
              &lt; 300ms Sync
            </span>
          </div>
          <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-white">
            Cloud Realtime atau Mode Offline 1 PC
          </h3>
          <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
            Gunakan Supabase Realtime untuk produksi tim jarak jauh, atau jalankan di satu komputer tanpa internet lewat BroadcastChannel. Timer memakai satu timestamp target agar presisi tanpa membebani database.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[var(--border-rack)]">
          <div className="flex items-center gap-2 rounded-md border border-[var(--border-rack)] bg-[var(--bg-obsidian)] px-3 py-2">
            <Layers className="h-4 w-4 text-[var(--blue-bright)] shrink-0" />
            <div>
              <div className="font-mono-data text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                GAME PRESET
              </div>
              <div className="text-xs font-semibold text-white">MLBB &amp; HoK</div>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-md border border-[var(--border-rack)] bg-[var(--bg-obsidian)] px-3 py-2">
            <ShieldCheck className="h-4 w-4 text-[var(--signal-green)] shrink-0" />
            <div>
              <div className="font-mono-data text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                TIMER SYNC
              </div>
              <div className="font-mono-data text-xs font-semibold text-white">
                timer_end_at
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Card 3: OBS Browser Source Quick-Copy Spec */}
      <div className="deck-panel rounded-lg p-5 md:col-span-12 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Monitor className="h-4 w-4 text-[var(--tally-amber)]" />
            <span className="font-mono-data text-[11px] font-semibold uppercase tracking-wider text-[var(--tally-amber)]">
              OBS STUDIO BROWSER SOURCE SPEC
            </span>
          </div>
          <span className="rounded border border-[var(--border-rack)] bg-[var(--bg-obsidian)] px-2 py-0.5 font-mono-data text-[11px] font-semibold text-white">
            1920×1080 • OBS READY
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Spec 1: URL with Quick Copy */}
          <div className="rounded-md border border-[var(--border-rack)] bg-[var(--bg-obsidian)] p-3.5 flex flex-col justify-between gap-2.5">
            <div>
              <div className="font-mono-data text-[10px] uppercase tracking-wider text-[var(--ink-muted)] mb-1">
                01 • SOURCE URL
              </div>
              <div className="font-mono-data text-xs text-white break-all">
                /overlay/&lt;room_code&gt;
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  "url",
                  typeof window !== "undefined"
                    ? `${window.location.origin}/overlay/mpl-match-01`
                    : "/overlay/mpl-match-01"
                )
              }
              className="inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded border border-[var(--border-rack)] bg-[var(--bg-panel)] px-2.5 py-1 text-xs font-medium text-white transition hover:border-[var(--border-bright)]"
            >
              {copiedKey === "url" ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--signal-green)]" />
                  Disalin
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Salin Contoh URL
                </>
              )}
            </button>
          </div>

          {/* Spec 2: Resolution with Quick Copy */}
          <div className="rounded-md border border-[var(--border-rack)] bg-[var(--bg-obsidian)] p-3.5 flex flex-col justify-between gap-2.5">
            <div>
              <div className="font-mono-data text-[10px] uppercase tracking-wider text-[var(--ink-muted)] mb-1">
                02 • DIMENSI KANVAS
              </div>
              <div className="font-mono-data text-sm font-bold text-white">
                1920 × 1080
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleCopy("res", "1920x1080")}
              className="inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded border border-[var(--border-rack)] bg-[var(--bg-panel)] px-2.5 py-1 text-xs font-medium text-white transition hover:border-[var(--border-bright)]"
            >
              {copiedKey === "res" ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--signal-green)]" />
                  Disalin
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Salin 1920×1080
                </>
              )}
            </button>
          </div>

          {/* Spec 3: Custom CSS */}
          <div className="rounded-md border border-[var(--border-rack)] bg-[var(--bg-obsidian)] p-3.5 flex flex-col justify-between gap-2">
            <div>
              <div className="font-mono-data text-[10px] uppercase tracking-wider text-[var(--ink-muted)] mb-1">
                03 • CUSTOM CSS
              </div>
              <div className="text-sm font-semibold text-white">
                Kosongkan
              </div>
            </div>
            <p className="text-xs text-[var(--ink-secondary)]">
              Hapus CSS bawaan OBS agar alpha background tetap transparan.
            </p>
          </div>

          {/* Spec 4: Audio Mixer */}
          <div className="rounded-md border border-[var(--border-rack)] bg-[var(--bg-obsidian)] p-3.5 flex flex-col justify-between gap-2">
            <div>
              <div className="font-mono-data text-[10px] uppercase tracking-wider text-[var(--ink-muted)] mb-1">
                04 • AUDIO MIXER
              </div>
              <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-white">
                <Volume2 className="h-4 w-4 text-[var(--blue-bright)]" />
                Control audio via OBS
              </div>
            </div>
            <p className="text-xs text-[var(--ink-secondary)]">
              Centang opsi ini agar volume SFX bisa diatur dari OBS Mixer.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
