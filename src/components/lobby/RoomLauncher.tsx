"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Copy,
  Dices,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import type { DraftMode, GameType } from "@/lib/draftOrder";
import { loadOrCreateDraftRoom } from "@/lib/draft-sync";
import { StreamingCompatBar } from "@/components/lobby/StreamingCompatBar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const GAME_LABELS: Record<GameType, string> = {
  mlbb: "Mobile Legends (MLBB)",
  hok: "Honor of Kings (HoK)",
};

const MODE_LABELS: Record<DraftMode, string> = {
  tournament: "Tournament (10-Ban)",
  ranked: "Ranked (6-Ban)",
};

const ROOM_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

function generateUniqueRoomCode(): string {
  let suffix = "";
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const bytes = new Uint8Array(6);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < bytes.length; i += 1) {
      suffix += ROOM_ALPHABET[bytes[i] % ROOM_ALPHABET.length];
    }
  } else {
    for (let i = 0; i < 6; i += 1) {
      suffix += ROOM_ALPHABET[Math.floor(Math.random() * ROOM_ALPHABET.length)];
    }
  }
  return `room-${suffix}`;
}

export function RoomLauncher() {
  const router = useRouter();
  const [roomCode, setRoomCode] = useState("");
  const [gameType, setGameType] = useState<GameType>("mlbb");
  const [draftMode, setDraftMode] = useState<DraftMode>("tournament");
  const [syncMode, setSyncMode] = useState<"realtime" | "offline">("offline");
  const [copiedTarget, setCopiedTarget] = useState<
    "draft" | "nocam" | "ingame" | null
  >(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setRoomCode(generateUniqueRoomCode());
  }, []);

  const sanitizedRoom =
    roomCode
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "-")
      .replace(/-+/g, "-") || "room-01";

  const queryParams = `game=${gameType}&mode=${draftMode}&sync=${syncMode}`;
  const controlPath = `/control/${sanitizedRoom}?${queryParams}`;
  const overlayPath = `/overlay/${sanitizedRoom}?${queryParams}`;
  const nocamOverlayPath = `/overlay/${sanitizedRoom}/nocam?${queryParams}`;
  const ingameOverlayPath = `/overlay/${sanitizedRoom}/ingame?${queryParams}`;

  function handleRandomRoom() {
    setRoomCode(generateUniqueRoomCode());
  }

  async function handleCopyOverlay(target: "draft" | "nocam" | "ingame") {
    const path =
      target === "draft"
        ? overlayPath
        : target === "nocam"
          ? nocamOverlayPath
          : ingameOverlayPath;
    const label =
      target === "draft"
        ? "URL Overlay Draft Pick tersalin"
        : target === "nocam"
          ? "URL Overlay Tanpa Caster tersalin"
          : "URL Overlay In-Game tersalin";
    const fullUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${path}`
        : path;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedTarget(target);
      toast.success(label);
      setTimeout(() => setCopiedTarget(null), 2000);
    } catch {
      setCopiedTarget(null);
    }
  }

  async function handleOpenControl(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      await loadOrCreateDraftRoom(sanitizedRoom, gameType, draftMode, syncMode);
      router.push(controlPath);
    } catch {
      toast.error("Gagal membuka room. Periksa koneksi atau coba lagi.");
      setSubmitting(false);
    }
  }

  const obsLinks = [
    {
      key: "draft" as const,
      label: "Overlay Draft Pick (Dengan Caster)",
      path: overlayPath,
    },
    {
      key: "nocam" as const,
      label: "Overlay Draft Pick (Tanpa Caster)",
      path: nocamOverlayPath,
    },
    {
      key: "ingame" as const,
      label: "Overlay In-Game",
      path: ingameOverlayPath,
    },
  ];

  return (
    <form
      onSubmit={handleOpenControl}
      className="grid grid-cols-1 gap-6 lg:grid-cols-12"
    >
      {/* Left Column: Room Configuration */}
      <Card className="border-white/10 bg-[#0F131C] py-6 lg:col-span-7">
        <CardHeader className="px-6 pb-2">
          <CardTitle className="text-base font-semibold text-white">
            Konfigurasi Room
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6 px-6">
          {/* Room Code */}
          <div>
            <Label
              htmlFor="room-code-input"
              className="mb-2 block text-xs font-medium text-slate-300"
            >
              Kode Room
            </Label>
            <div className="flex gap-2.5">
              <Input
                id="room-code-input"
                type="text"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value)}
                placeholder="mis. room-7x9k2m"
                className="min-h-[44px] border-white/10 bg-[#090B10] font-mono-data text-sm text-white placeholder:text-slate-500"
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleRandomRoom}
                className="min-h-[44px] shrink-0 border-white/15 bg-[#090B10] px-4 text-xs font-semibold text-slate-200 hover:border-white/25 hover:bg-white/[0.04] hover:text-white"
              >
                <Dices className="h-4 w-4" aria-hidden="true" />
                Acak
              </Button>
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              Gunakan huruf kecil, angka, dan tanda hubung.
            </p>
          </div>

          {/* Game MOBA (Tabs) & Draft Mode (Select) */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label className="mb-2 block text-xs font-medium text-slate-300">
                Game MOBA
              </Label>
              <Tabs
                value={gameType}
                onValueChange={(v) => setGameType(v as GameType)}
              >
                <TabsList className="grid h-11 w-full grid-cols-2 border border-white/10 bg-[#090B10] p-1">
                  <TabsTrigger
                    value="mlbb"
                    className="text-xs font-semibold data-active:bg-[#2563EB] data-active:text-white dark:data-active:bg-[#2563EB] dark:data-active:text-white"
                  >
                    MLBB
                  </TabsTrigger>
                  <TabsTrigger
                    value="hok"
                    className="text-xs font-semibold data-active:bg-[#2563EB] data-active:text-white dark:data-active:bg-[#2563EB] dark:data-active:text-white"
                  >
                    Honor of Kings
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div>
              <Label
                htmlFor="mode-select"
                className="mb-2 block text-xs font-medium text-slate-300"
              >
                Mode Draft
              </Label>
              <Select
                value={draftMode}
                onValueChange={(v) => setDraftMode(v as DraftMode)}
              >
                <SelectTrigger
                  id="mode-select"
                  className="min-h-[44px] w-full border-white/10 bg-[#090B10] text-sm text-white"
                >
                  <SelectValue>{MODE_LABELS[draftMode]}</SelectValue>
                </SelectTrigger>
                <SelectContent className="border-white/10 bg-[#11151E] text-white">
                  <SelectItem value="tournament">Tournament (10-Ban)</SelectItem>
                  <SelectItem value="ranked">Ranked (6-Ban)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Sync Mode Radio Cards */}
          <fieldset>
            <legend className="mb-2.5 block text-xs font-medium text-slate-300">
              Mode Sinkronisasi
            </legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                role="radio"
                aria-checked={syncMode === "offline"}
                onClick={() => setSyncMode("offline")}
                className={`flex min-h-[44px] items-start gap-3 rounded-lg border p-3.5 text-left transition-colors ${
                  syncMode === "offline"
                    ? "border-[#2563EB] bg-[#2563EB]/10"
                    : "border-white/10 bg-[#090B10] hover:border-white/20"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                    syncMode === "offline"
                      ? "border-[#2563EB] bg-[#2563EB]"
                      : "border-slate-500"
                  }`}
                >
                  {syncMode === "offline" && (
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  )}
                </span>
                <span className="space-y-1">
                  <span className="block text-sm font-semibold text-white">
                    Mode 1 PC
                  </span>
                  <span className="block text-xs leading-relaxed text-slate-400">
                    Sinkronisasi lokal di browser yang sama (tanpa koneksi server luar).
                  </span>
                </span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={syncMode === "realtime"}
                onClick={() => setSyncMode("realtime")}
                className={`flex min-h-[44px] items-start gap-3 rounded-lg border p-3.5 text-left transition-colors ${
                  syncMode === "realtime"
                    ? "border-[#2563EB] bg-[#2563EB]/10"
                    : "border-white/10 bg-[#090B10] hover:border-white/20"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                    syncMode === "realtime"
                      ? "border-[#2563EB] bg-[#2563EB]"
                      : "border-slate-500"
                  }`}
                >
                  {syncMode === "realtime" && (
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  )}
                </span>
                <span className="space-y-1">
                  <span className="block text-sm font-semibold text-white">
                    Realtime Cloud
                  </span>
                  <span className="block text-xs leading-relaxed text-slate-400">
                    Sinkronisasi lintas perangkat/PC lewat internet secara instan.
                  </span>
                </span>
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Room Realtime Cloud yang tidak aktif lebih dari 48 jam akan dibersihkan otomatis.
            </p>
          </fieldset>
        </CardContent>
      </Card>

      {/* Right Column: Match Summary & OBS Output */}
      <Card className="flex flex-col justify-between border-white/10 bg-[#0F131C] py-6 lg:col-span-5">
        <CardHeader className="px-6 pb-2">
          <CardTitle className="text-base font-semibold text-white">
            Ringkasan &amp; Link Overlay
          </CardTitle>
        </CardHeader>

        <CardContent className="flex flex-1 flex-col justify-between gap-6 px-6">
          <dl className="divide-y divide-white/10 text-sm">
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-slate-400">Kode Room</dt>
              <dd className="truncate font-mono-data font-medium text-white">
                {sanitizedRoom}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-slate-400">Game</dt>
              <dd className="font-medium text-slate-200">
                {GAME_LABELS[gameType]}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-slate-400">Mode</dt>
              <dd className="font-medium text-slate-200">
                {MODE_LABELS[draftMode]}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-slate-400">Sinkronisasi</dt>
              <dd className="font-medium text-slate-200">
                {syncMode === "offline" ? "Mode 1 PC" : "Realtime Cloud"}
              </dd>
            </div>
          </dl>

          <div className="space-y-4">
            <Button
              type="submit"
              size="lg"
              disabled={submitting}
              className="min-h-[44px] w-full bg-[#2563EB] text-sm font-semibold text-white hover:bg-blue-500"
            >
              {submitting ? "Membuka Panel..." : "Buka Panel Operator"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>

            <Separator className="bg-white/10" />

            <div className="space-y-3">
              {obsLinks.map((item) => (
                <div key={item.key} className="space-y-1.5">
                  <span className="block text-xs font-medium text-slate-300">
                    {item.label}
                  </span>
                  <div className="rounded-md border border-white/10 bg-[#090B10] px-3 py-2 font-mono-data text-xs text-slate-300">
                    <p className="truncate">{item.path}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopyOverlay(item.key)}
                      className="min-h-[38px] flex-1 border-white/15 bg-[#090B10] text-xs font-medium text-slate-200 hover:border-white/25 hover:bg-white/[0.04] hover:text-white"
                    >
                      {copiedTarget === item.key ? (
                        <>
                          <Check
                            className="h-3.5 w-3.5 text-emerald-400"
                            aria-hidden="true"
                          />
                          <span>Tersalin ✓</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Salin URL</span>
                        </>
                      )}
                    </Button>

                    <a
                      href={`${item.path}&preview=1`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        buttonVariants({ variant: "outline", size: "sm" }),
                        "min-h-[38px] border-white/15 bg-[#090B10] text-xs font-medium text-slate-200 hover:border-white/25 hover:bg-white/[0.04] hover:text-white"
                      )}
                    >
                      <span>Pratinjau</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              ))}
            </div>

            <StreamingCompatBar label="Siap Pakai di OBS, TikTok Live Studio & lainnya (1920×1080 · FPS 60)" />
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
