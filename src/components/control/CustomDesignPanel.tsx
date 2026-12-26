"use client";

import { useEffect, useRef, useState } from "react";
import { Layers, RotateCcw, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import type { DraftSessionState, SyncMode } from "@/lib/draft-sync";
import {
  deleteStorageFileByUrl,
  uploadRoomAsset,
  type RoomAssetType,
} from "@/lib/supabaseStorage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type OverlayTarget = "draft" | "nocam" | "ingame";

interface CustomDesignPanelProps {
  session: DraftSessionState;
  syncMode: SyncMode;
  onUpdate: (patch: Partial<DraftSessionState>) => void;
}

const TARGET_TABS: { id: OverlayTarget; label: string }[] = [
  { id: "draft", label: "Draft Pick" },
  { id: "nocam", label: "Draft Tanpa Cam" },
  { id: "ingame", label: "In-Game" },
];

export function CustomDesignPanel({
  session,
  syncMode,
  onUpdate,
}: CustomDesignPanelProps) {
  const [target, setTarget] = useState<OverlayTarget>("draft");
  const [errorMsg, setErrorMsg] = useState("");
  const [uploading, setUploading] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const assetType: RoomAssetType =
    target === "draft"
      ? "custom-draft"
      : target === "nocam"
        ? "custom-nocam"
        : "custom-ingame";

  const useCustomKey =
    target === "draft"
      ? "draftUseCustomDesign"
      : target === "nocam"
        ? "nocamUseCustomDesign"
        : "ingameUseCustomDesign";

  const urlKey =
    target === "draft"
      ? "draftCustomDesignUrl"
      : target === "nocam"
        ? "nocamCustomDesignUrl"
        : "ingameCustomDesignUrl";

  const hideFrameKey =
    target === "draft"
      ? "draftHideDefaultFrame"
      : target === "nocam"
        ? "nocamHideDefaultFrame"
        : "ingameHideDefaultFrame";

  const useCustom = session[useCustomKey];
  const customUrl = session[urlKey];
  const hideFrame = session[hideFrameKey];

  useEffect(() => {
    setErrorMsg("");
    setPreviewFailed(false);
  }, [target, customUrl]);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const { url, storedInCloud } = await uploadRoomAsset(
        session.room_code,
        assetType,
        file,
        syncMode === "realtime"
      );
      if (customUrl.trim()) {
        void deleteStorageFileByUrl(customUrl.trim());
      }
      setErrorMsg("");
      setPreviewFailed(false);
      onUpdate({
        [urlKey]: url,
        [useCustomKey]: true,
      });
      toast.success(
        storedInCloud
          ? "Desain diunggah ke Supabase Storage"
          : "Desain tersimpan lokal"
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal memproses file desain."
      );
    } finally {
      setUploading(false);
    }
  }

  function handleClearCustomDesign() {
    const oldUrl = customUrl.trim();
    if (oldUrl) {
      void deleteStorageFileByUrl(oldUrl);
    }
    onUpdate({ [urlKey]: "", [useCustomKey]: false });
  }

  return (
    <Card className="border-white/10 bg-[#0F131C] py-5">
      <CardHeader className="px-5 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#3B82F6]" aria-hidden="true" />
            <CardTitle className="text-xs font-semibold tracking-[0.16em] text-slate-300 uppercase">
              Bagian D · Desain Sendiri (Gantikan Template)
            </CardTitle>
          </div>

          <Tabs
            value={target}
            onValueChange={(v) => setTarget(v as OverlayTarget)}
          >
            <TabsList className="border border-white/10 bg-[#090B10] p-1">
              {TARGET_TABS.map((tab) => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className="text-xs font-semibold data-active:bg-[#2563EB] data-active:text-white dark:data-active:bg-[#2563EB] dark:data-active:text-white"
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>

      <CardContent className="space-y-5 px-5">
        {/* Toggles */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex min-h-[44px] items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#090B10] px-3.5 py-2.5">
            <Label
              htmlFor="use-custom-design-switch"
              className="text-xs font-medium text-slate-200"
            >
              Gunakan Desain Sendiri
            </Label>
            <Switch
              id="use-custom-design-switch"
              checked={useCustom}
              onCheckedChange={(checked) =>
                onUpdate({ [useCustomKey]: checked })
              }
            />
          </div>

          <div className="flex min-h-[44px] items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#090B10] px-3.5 py-2.5">
            <Label
              htmlFor="hide-default-frame-switch"
              className="text-xs font-medium text-slate-200"
            >
              Sembunyikan Bingkai &amp; Latar Bawaan DRAFTER
            </Label>
            <Switch
              id="hide-default-frame-switch"
              checked={hideFrame}
              onCheckedChange={(checked) =>
                onUpdate({ [hideFrameKey]: checked })
              }
            />
          </div>
        </div>

        {/* Upload + URL + 16:9 Checkerboard Preview */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <Label
                htmlFor={`custom-design-url-${target}`}
                className="text-xs font-medium text-slate-300"
              >
                File Desain (PNG/WEBP transparan, disarankan 1920×1080)
              </Label>
              {customUrl.trim() && (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={handleClearCustomDesign}
                  className="text-[11px] text-slate-400 hover:bg-white/[0.06] hover:text-rose-400"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  Hapus
                </Button>
              )}
            </div>

            <div className="flex gap-2">
              <Input
                id={`custom-design-url-${target}`}
                type="text"
                value={customUrl.startsWith("data:") ? "" : customUrl}
                onChange={(e) => onUpdate({ [urlKey]: e.target.value })}
                placeholder={
                  customUrl.startsWith("data:")
                    ? "Desain terupload (Data URL)"
                    : "Tempel URL gambar PNG/WEBP..."
                }
                className="min-h-[40px] border-white/10 bg-[#090B10] text-xs text-white placeholder:text-slate-500"
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/webp"
                onChange={handleFileUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[40px] shrink-0 border-white/15 bg-[#090B10] text-xs font-semibold text-slate-200 hover:border-white/25 hover:text-white"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                {uploading ? "Mengunggah..." : "Upload PNG/WEBP"}
              </Button>
            </div>

            {errorMsg && <p className="text-xs text-amber-400">{errorMsg}</p>}

            {/* Data Layer Offset & Scale */}
            <div className="grid grid-cols-1 gap-4 rounded-lg border border-white/10 bg-[#090B10] p-3.5 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <Label htmlFor="custom-offset-y" className="text-slate-300">
                    Geser Vertikal Data (px)
                  </Label>
                  <span className="font-mono-data text-slate-200">
                    {session.customDataOffsetY}px
                  </span>
                </div>
                <Slider
                  id="custom-offset-y"
                  min={-120}
                  max={120}
                  step={2}
                  value={[session.customDataOffsetY]}
                  onValueChange={(val) =>
                    onUpdate({
                      customDataOffsetY: Array.isArray(val) ? val[0] : val,
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <Label htmlFor="custom-scale" className="text-slate-300">
                    Skala Data
                  </Label>
                  <span className="font-mono-data text-slate-200">
                    {session.customDataScale.toFixed(2)}×
                  </span>
                </div>
                <Slider
                  id="custom-scale"
                  min={0.85}
                  max={1.15}
                  step={0.01}
                  value={[session.customDataScale]}
                  onValueChange={(val) =>
                    onUpdate({
                      customDataScale: Array.isArray(val) ? val[0] : val,
                    })
                  }
                />
              </div>

              {(session.customDataOffsetY !== 0 ||
                session.customDataScale !== 1) && (
                <div className="flex justify-end sm:col-span-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() =>
                      onUpdate({ customDataOffsetY: 0, customDataScale: 1 })
                    }
                    className="text-[11px] text-slate-400 hover:text-white"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    Reset Posisi &amp; Skala
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* 16:9 Checkerboard Preview */}
          <div className="lg:col-span-5">
            <div
              className="relative aspect-video w-full overflow-hidden rounded-lg border border-white/10"
              style={{
                backgroundColor: "#141821",
                backgroundImage:
                  "linear-gradient(45deg, #1d2230 25%, transparent 25%), linear-gradient(-45deg, #1d2230 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1d2230 75%), linear-gradient(-45deg, transparent 75%, #1d2230 75%)",
                backgroundSize: "16px 16px",
                backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0",
              }}
            >
              {customUrl.trim() && !previewFailed ? (
                <img
                  src={customUrl.trim()}
                  alt={`Pratinjau desain ${target}`}
                  onError={() => {
                    setPreviewFailed(true);
                    setErrorMsg("Gambar gagal dimuat dari URL tersebut.");
                  }}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center p-4 text-center text-xs text-slate-400">
                  Belum ada gambar desain untuk{" "}
                  {TARGET_TABS.find((t) => t.id === target)?.label}
                </div>
              )}
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-400">
          Upload file PNG/WEBP transparan 1920×1080. Data draft, timer, dan skor akan tetap berjalan otomatis di atas desainmu.
        </p>
      </CardContent>
    </Card>
  );
}
