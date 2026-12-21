"use client";

import { useEffect, useRef, useState } from "react";
import { Layers, RotateCcw, Trash2, Upload } from "lucide-react";
import { compressOverlayDesignToDataUrl } from "@/lib/imageUtils";
import type { DraftSessionState } from "@/lib/syncChannel";

type OverlayTarget = "draft" | "nocam" | "ingame";

interface CustomDesignPanelProps {
  session: DraftSessionState;
  onUpdate: (patch: Partial<DraftSessionState>) => void;
}

const TARGET_TABS: { id: OverlayTarget; label: string }[] = [
  { id: "draft", label: "Draft Pick" },
  { id: "nocam", label: "Draft Tanpa Cam" },
  { id: "ingame", label: "In-Game" },
];

export function CustomDesignPanel({
  session,
  onUpdate,
}: CustomDesignPanelProps) {
  const [target, setTarget] = useState<OverlayTarget>("draft");
  const [errorMsg, setErrorMsg] = useState("");
  const [previewFailed, setPreviewFailed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

    try {
      const dataUrl = await compressOverlayDesignToDataUrl(file);
      setErrorMsg("");
      setPreviewFailed(false);
      onUpdate({
        [urlKey]: dataUrl,
        [useCustomKey]: true,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal memproses file desain."
      );
    }
  }

  return (
    <section className="rounded-xl border border-white/10 bg-[#0E131D] p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-[#3B82F6]" aria-hidden="true" />
          <h2 className="text-xs font-semibold tracking-[0.16em] text-slate-300 uppercase">
            Bagian D · Desain Sendiri (Gantikan Template)
          </h2>
        </div>

        {/* Sub-selector for Draft Pick / Draft Tanpa Cam / In-Game */}
        <div
          role="tablist"
          aria-label="Pilih overlay untuk desain sendiri"
          className="inline-flex rounded-lg border border-white/10 bg-[#090B10] p-1"
        >
          {TARGET_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={target === tab.id}
              onClick={() => setTarget(tab.id)}
              className={`min-h-[32px] rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                target === tab.id
                  ? "bg-[#2563EB] text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Toggles */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex min-h-[44px] items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#090B10] px-3.5 py-2.5 text-xs font-medium text-slate-200">
          <span>Gunakan Desain Sendiri</span>
          <input
            type="checkbox"
            checked={useCustom}
            onChange={(e) => onUpdate({ [useCustomKey]: e.target.checked })}
            className="h-4 w-4 rounded border-white/20 bg-[#0E131D] accent-[#2563EB]"
          />
        </label>

        <label className="flex min-h-[44px] items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#090B10] px-3.5 py-2.5 text-xs font-medium text-slate-200">
          <span>Sembunyikan Bingkai &amp; Latar Bawaan DRAFTER</span>
          <input
            type="checkbox"
            checked={hideFrame}
            onChange={(e) => onUpdate({ [hideFrameKey]: e.target.checked })}
            className="h-4 w-4 rounded border-white/20 bg-[#0E131D] accent-[#2563EB]"
          />
        </label>
      </div>

      {/* Upload + URL + 16:9 Checkerboard Preview */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`custom-design-url-${target}`}
              className="text-xs font-medium text-slate-300"
            >
              File Desain (PNG/WEBP transparan, disarankan 1920×1080)
            </label>
            {customUrl.trim() && (
              <button
                type="button"
                onClick={() =>
                  onUpdate({ [urlKey]: "", [useCustomKey]: false })
                }
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-rose-400"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                Hapus
              </button>
            )}
          </div>

          <div className="flex gap-2">
            <input
              id={`custom-design-url-${target}`}
              type="text"
              value={customUrl.startsWith("data:") ? "" : customUrl}
              onChange={(e) => onUpdate({ [urlKey]: e.target.value })}
              placeholder={
                customUrl.startsWith("data:")
                  ? "Desain terupload (Data URL)"
                  : "Tempel URL gambar PNG/WEBP..."
              }
              className="min-h-[40px] w-full min-w-0 rounded-md border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#2563EB] focus:outline-none"
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/webp"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-md border border-white/15 bg-[#090B10] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-white/25 hover:text-white"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Upload PNG/WEBP
            </button>
          </div>

          {errorMsg && <p className="text-xs text-amber-400">{errorMsg}</p>}

          {/* Data Layer Offset & Scale */}
          <div className="grid grid-cols-1 gap-3 rounded-lg border border-white/10 bg-[#090B10] p-3.5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="custom-offset-y" className="text-slate-300">
                  Geser Vertikal Data (px)
                </label>
                <span className="font-mono-data text-slate-200">
                  {session.customDataOffsetY}px
                </span>
              </div>
              <input
                id="custom-offset-y"
                type="range"
                min={-120}
                max={120}
                step={2}
                value={session.customDataOffsetY}
                onChange={(e) =>
                  onUpdate({ customDataOffsetY: Number(e.target.value) })
                }
                className="w-full accent-[#2563EB]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="custom-scale" className="text-slate-300">
                  Skala Data
                </label>
                <span className="font-mono-data text-slate-200">
                  {session.customDataScale.toFixed(2)}×
                </span>
              </div>
              <input
                id="custom-scale"
                type="range"
                min={0.85}
                max={1.15}
                step={0.01}
                value={session.customDataScale}
                onChange={(e) =>
                  onUpdate({ customDataScale: Number(e.target.value) })
                }
                className="w-full accent-[#2563EB]"
              />
            </div>

            {(session.customDataOffsetY !== 0 ||
              session.customDataScale !== 1) && (
              <div className="sm:col-span-2 flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    onUpdate({ customDataOffsetY: 0, customDataScale: 1 })
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Reset Posisi &amp; Skala
                </button>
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
                Belum ada gambar desain untuk {TARGET_TABS.find((t) => t.id === target)?.label}
              </div>
            )}
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-400">
        Upload file PNG/WEBP transparan 1920×1080. Data draft, timer, dan skor akan tetap berjalan otomatis di atas desainmu.
      </p>
    </section>
  );
}
