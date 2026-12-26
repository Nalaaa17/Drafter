"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { StreamingCompatBar } from "@/components/lobby/StreamingCompatBar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

interface OverlaySelectorCardsProps {
  room: string;
  draftOverlayUrl: string;
  nocamOverlayUrl: string;
  ingameOverlayUrl: string;
}

export function OverlaySelectorCards({
  room,
  draftOverlayUrl,
  nocamOverlayUrl,
  ingameOverlayUrl,
}: OverlaySelectorCardsProps) {
  const [copiedTarget, setCopiedTarget] = useState<
    "draft" | "nocam" | "ingame" | null
  >(null);

  async function handleCopy(target: "draft" | "nocam" | "ingame") {
    const path =
      target === "draft"
        ? draftOverlayUrl
        : target === "nocam"
          ? nocamOverlayUrl
          : ingameOverlayUrl;
    const label =
      target === "draft"
        ? "URL OBS (Draft Pick) tersalin"
        : target === "nocam"
          ? "URL OBS (Tanpa Cam) tersalin"
          : "URL OBS (In-Game) tersalin";
    const url = `${window.location.origin}${path}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedTarget(target);
      toast.success(label);
      setTimeout(() => setCopiedTarget(null), 2000);
    } catch {
      setCopiedTarget(null);
    }
  }

  return (
    <section aria-labelledby="bagian-a-heading" className="space-y-4">
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <h2
          id="bagian-a-heading"
          className="text-xs font-semibold tracking-[0.16em] text-slate-400 uppercase"
        >
          Bagian A · Pilih &amp; Salin Link Overlay OBS
        </h2>
        <StreamingCompatBar label="Siap Pakai di OBS, TikTok Live Studio & lainnya" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Card 1: Draft Pick (Dengan Cam Caster) */}
        <Card className="border-white/10 bg-[#0F131C] py-5">
          <CardContent className="flex h-full flex-col justify-between gap-4 px-5">
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full bg-[#3B82F6]"
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-bold text-white">
                    Draft Pick (Dengan Cam Caster)
                  </h3>
                </div>
                <Badge
                  variant="outline"
                  className="border-[#3B82F6]/30 bg-[#3B82F6]/10 font-mono-data text-[10px] font-semibold text-blue-300 uppercase"
                >
                  BAN &amp; PICK PENUH
                </Badge>
              </div>

              <div
                aria-hidden="true"
                className="relative aspect-video w-full overflow-hidden rounded-lg border border-white/10 bg-[#090B10] p-2.5 flex flex-col justify-end gap-1.5"
              >
                <div className="grid grid-cols-[1fr_36px_1fr] items-center gap-1.5">
                  <div className="h-3.5 rounded-sm border-b-2 border-[#3B82F6] bg-[#11141B]" />
                  <div className="h-3.5 rounded-sm border border-white/15 bg-[#11141B]" />
                  <div className="h-3.5 rounded-sm border-b-2 border-[#E11D48] bg-[#11141B]" />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span
                        key={`d-b-${i}`}
                        className={`h-2 w-2 rounded-[2px] border ${
                          i === 0 ? "border-[#3B82F6]" : "border-white/15"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span
                        key={`d-r-${i}`}
                        className="h-2 w-2 rounded-[2px] border border-white/15"
                      />
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="grid grid-cols-5 gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span
                        key={`dp-b-${i}`}
                        className="h-6 rounded-[2px] border border-white/10 bg-[#10131A]"
                      />
                    ))}
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span
                        key={`dp-r-${i}`}
                        className="h-6 rounded-[2px] border border-white/10 bg-[#10131A]"
                      />
                    ))}
                  </div>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-slate-400">
                Menampilkan header turnamen, bar tim, timer, slot ban 1–5, dan kartu pick hero di bagian bawah layar.
              </p>
            </div>

            <div className="space-y-2.5">
              <Separator className="bg-white/10" />
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => handleCopy("draft")}
                  className="min-h-[38px] flex-1 bg-[#2563EB] text-xs font-semibold text-white hover:bg-blue-500"
                >
                  {copiedTarget === "draft" ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Tersalin ✓</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Salin URL OBS</span>
                    </>
                  )}
                </Button>
                <a
                  href={`${draftOverlayUrl}&preview=1`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "min-h-[38px] border-white/15 bg-[#090B10] text-xs font-medium text-slate-200 hover:border-white/25 hover:text-white"
                  )}
                >
                  <span>Buka Pratinjau</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
              <p className="truncate font-mono-data text-[11px] text-slate-400">
                /overlay/{room}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Draft Pick (Tanpa Cam Caster) */}
        <Card className="border-white/10 bg-[#0F131C] py-5">
          <CardContent className="flex h-full flex-col justify-between gap-4 px-5">
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full bg-emerald-400"
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-bold text-white">
                    Draft Pick (Tanpa Cam Caster)
                  </h3>
                </div>
                <Badge
                  variant="outline"
                  className="border-emerald-500/30 bg-emerald-500/10 font-mono-data text-[10px] font-semibold text-emerald-300 uppercase"
                >
                  PITA ATAS SAJA
                </Badge>
              </div>

              <div
                aria-hidden="true"
                className="relative aspect-video w-full overflow-hidden rounded-lg border border-white/10 bg-[#090B10] px-3"
              >
                <div className="flex items-start justify-center">
                  <div className="h-4 w-4 shrink-0 rounded-bl-sm border-b border-l border-white/15 bg-[#11151E]" />
                  <div className="h-4 flex-1 border-b-2 border-b-[#3B82F6] border-l border-white/10 bg-[#0F131C]" />
                  <div className="h-6 w-10 shrink-0 rounded-b-md border border-t-0 border-white/15 bg-[#11151E]" />
                  <div className="h-4 flex-1 border-r border-b-2 border-white/10 border-b-[#E11D48] bg-[#0F131C]" />
                  <div className="h-4 w-4 shrink-0 rounded-br-sm border-r border-b border-white/15 bg-[#11151E]" />
                </div>
              </div>

              <p className="text-xs leading-relaxed text-slate-400">
                Hanya pita atas simetris (logo tim, nama, skor seri, timer &amp; fase) tanpa kotak ban sehingga draft bawaan game terlihat penuh.
              </p>
            </div>

            <div className="space-y-2.5">
              <Separator className="bg-white/10" />
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => handleCopy("nocam")}
                  className="min-h-[38px] flex-1 bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-500"
                >
                  {copiedTarget === "nocam" ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Tersalin ✓</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Salin URL OBS</span>
                    </>
                  )}
                </Button>
                <a
                  href={`${nocamOverlayUrl}&preview=1`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "min-h-[38px] border-white/15 bg-[#090B10] text-xs font-medium text-slate-200 hover:border-white/25 hover:text-white"
                  )}
                >
                  <span>Buka Pratinjau</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
              <p className="truncate font-mono-data text-[11px] text-slate-400">
                /overlay/{room}/nocam
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Card 3: Overlay In-Game */}
        <Card className="border-white/10 bg-[#0F131C] py-5">
          <CardContent className="flex h-full flex-col justify-between gap-4 px-5">
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full bg-[#6366F1]"
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-bold text-white">
                    Overlay In-Game
                  </h3>
                </div>
                <Badge
                  variant="outline"
                  className="border-[#6366F1]/35 bg-[#6366F1]/10 font-mono-data text-[10px] font-semibold text-indigo-300 uppercase"
                >
                  LIVE GAMEPLAY
                </Badge>
              </div>

              <div
                aria-hidden="true"
                className="relative aspect-video w-full overflow-hidden rounded-lg border border-white/10 bg-[#090B10]"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-br-md border-r border-b border-white/20">
                    <span className="font-mono-data text-[6px] text-slate-400">
                      MINIMAP
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-1 items-start">
                    <div className="h-4 w-4 shrink-0 rounded-br-md border-r border-b border-white/15 bg-[#11151E]" />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="h-2.5" />
                      <div className="flex items-start">
                        <div className="h-3 flex-1 rounded-bl-md border-t border-l border-white/10 border-b-2 border-b-[#3B82F6] bg-[#0F131C]" />
                        <div className="h-4 w-4 shrink-0 rounded-b-md border border-t-0 border-white/15 bg-[#11151E]" />
                        <div className="h-3 flex-1 rounded-br-md border-t border-r border-white/10 border-b-2 border-b-[#E11D48] bg-[#0F131C]" />
                      </div>
                    </div>
                    <div className="h-4 w-4 shrink-0 rounded-bl-md border-b border-l border-white/15 bg-[#11151E]" />
                  </div>
                  <div className="flex h-6 w-11 shrink-0 items-center justify-center rounded-bl-md border-b border-l border-white/15 bg-[#0F131C]">
                    <span className="font-mono-data text-[6px] text-slate-400">
                      SPONSOR
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-slate-400">
                Bingkai minimap, celah HUD game transparan, pita nama tim + skor seri BO3/BO5, dan panel sponsor kanan atas.
              </p>
            </div>

            <div className="space-y-2.5">
              <Separator className="bg-white/10" />
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => handleCopy("ingame")}
                  className="min-h-[38px] flex-1 bg-[#4F46E5] text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  {copiedTarget === "ingame" ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Tersalin ✓</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Salin URL OBS</span>
                    </>
                  )}
                </Button>
                <a
                  href={`${ingameOverlayUrl}&preview=1`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "min-h-[38px] border-white/15 bg-[#090B10] text-xs font-medium text-slate-200 hover:border-white/25 hover:text-white"
                  )}
                >
                  <span>Buka Pratinjau</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
              <p className="truncate font-mono-data text-[11px] text-slate-400">
                /overlay/{room}/ingame
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
