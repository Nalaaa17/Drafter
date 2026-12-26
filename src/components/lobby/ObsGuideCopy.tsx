"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ObsGuideCopy() {
  const [copied, setCopied] = useState(false);

  async function handleCopyConfig() {
    const configText =
      "URL: https://domain-anda/overlay/mpl-match-01 | Width: 1920 | Height: 1080 | Custom CSS: (kosong) | Audio: Control audio via OBS";
    try {
      await navigator.clipboard.writeText(configText);
      setCopied(true);
      toast.success("Konfigurasi OBS 1920×1080 tersalin");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handleCopyConfig}
      className="min-h-[40px] border-white/15 bg-[#0F131C] text-xs font-medium text-slate-100 hover:border-white/25 hover:bg-white/[0.05]"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          Konfigurasi OBS Tersalin
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          Salin Konfigurasi OBS (1920×1080)
        </>
      )}
    </Button>
  );
}
