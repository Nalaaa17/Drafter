"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function ObsGuideCopy() {
  const [copied, setCopied] = useState(false);

  async function handleCopyConfig() {
    const configText =
      "URL: https://domain-anda/overlay/mpl-match-01 | Width: 1920 | Height: 1080 | Custom CSS: (kosong) | Audio: Control audio via OBS";
    try {
      await navigator.clipboard.writeText(configText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopyConfig}
      className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-white/10 bg-[#111113] px-4 py-2 text-xs font-medium text-white transition hover:border-white/25"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-[var(--signal-green)]" />
          Konfigurasi OBS Tersalin
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" />
          Salin Konfigurasi OBS (1920×1080)
        </>
      )}
    </button>
  );
}
