"use client";

import { useEffect, useRef, useState } from "react";
import { Trash2, Upload } from "lucide-react";
import { compressImageToDataUrl, getTeamInitials } from "@/lib/imageUtils";
import { CustomDesignPanel } from "@/components/control/CustomDesignPanel";
import type { DraftSessionState } from "@/lib/syncChannel";

interface LogoFieldProps {
  id: string;
  label: string;
  value: string;
  fallbackText: string;
  onChange: (nextValue: string) => void;
}

function LogoField({
  id,
  label,
  value,
  fallbackText,
  onChange,
}: LogoFieldProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [imgFailed, setImgFailed] = useState<boolean>(false);

  useEffect(() => {
    setImgFailed(false);
    setErrorMsg("");
  }, [value]);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      const dataUrl = await compressImageToDataUrl(file, 256);
      setErrorMsg("");
      setImgFailed(false);
      onChange(dataUrl);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal memproses gambar."
      );
    }
  }

  const trimmed = value.trim();

  return (
    <div className="rounded-lg border border-white/10 bg-[#090B10] p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-slate-300">
          {label}
        </label>
        {trimmed && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-rose-400"
          >
            <Trash2 className="h-3 w-3" aria-hidden="true" />
            Hapus
          </button>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-white/10 bg-[#0E131D]">
          {trimmed && !imgFailed ? (
            <img
              src={trimmed}
              alt={label}
              onError={() => {
                setImgFailed(true);
                setErrorMsg("Gambar gagal dimuat.");
              }}
              className="h-9 w-9 object-contain"
            />
          ) : (
            <span className="text-xs font-bold text-slate-400">
              {getTeamInitials(fallbackText, "LG")}
            </span>
          )}
        </div>

        <input
          id={id}
          type="text"
          value={value.startsWith("data:") ? "" : value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            value.startsWith("data:")
              ? "Logo terupload (Data URL)"
              : "Tempel URL gambar..."
          }
          className="min-h-[38px] w-full min-w-0 rounded-md border border-white/10 bg-[#0E131D] px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-[#2563EB] focus:outline-none"
        />

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-md border border-white/15 bg-[#0E131D] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-white/25 hover:text-white"
        >
          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
          Upload
        </button>
      </div>

      {errorMsg && <p className="text-[11px] text-amber-400">{errorMsg}</p>}
    </div>
  );
}

interface TournamentSettingsPanelProps {
  session: DraftSessionState;
  onUpdate: (patch: Partial<DraftSessionState>) => void;
}

export function TournamentSettingsPanel({
  session,
  onUpdate,
}: TournamentSettingsPanelProps) {
  return (
    <div className="space-y-6">
      {/* Bagian B — Branding Umum */}
      <section className="rounded-xl border border-white/10 bg-[#0E131D] p-5 space-y-4">
        <h2 className="text-xs font-semibold tracking-[0.16em] text-slate-400 uppercase">
          Bagian B · Branding Umum (Dipakai di Semua Overlay)
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="tournament-name-input"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Nama Turnamen
            </label>
            <input
              id="tournament-name-input"
              type="text"
              value={session.tournamentName}
              onChange={(e) => onUpdate({ tournamentName: e.target.value })}
              placeholder="mis. TURNAMEN MOBA INDONESIA"
              className="min-h-[40px] w-full rounded-md border border-white/10 bg-[#090B10] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="match-stage-input"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Babak / Match
            </label>
            <input
              id="match-stage-input"
              type="text"
              value={session.matchStage}
              onChange={(e) => onUpdate({ matchStage: e.target.value })}
              placeholder="mis. Playoff · Match 1 (BO5)"
              className="min-h-[40px] w-full rounded-md border border-white/10 bg-[#090B10] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="best-of-select"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Format Seri (Indikator Pip)
            </label>
            <select
              id="best-of-select"
              value={session.bestOf}
              onChange={(e) =>
                onUpdate({ bestOf: Number(e.target.value) === 3 ? 3 : 5 })
              }
              className="min-h-[40px] w-full rounded-md border border-white/10 bg-[#090B10] px-3 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            >
              <option value={3}>BO3 (2 Strip Kemenangan)</option>
              <option value={5}>BO5 (3 Strip Kemenangan)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          <LogoField
            id="blue-logo-input"
            label="Logo Tim Biru (Tim A)"
            value={session.blueTeamLogo}
            fallbackText={session.blue_team_name}
            onChange={(val) => onUpdate({ blueTeamLogo: val })}
          />
          <LogoField
            id="red-logo-input"
            label="Logo Tim Merah (Tim B)"
            value={session.redTeamLogo}
            fallbackText={session.red_team_name}
            onChange={(val) => onUpdate({ redTeamLogo: val })}
          />
          <LogoField
            id="tournament-logo-input"
            label="Logo Turnamen"
            value={session.tournamentLogo}
            fallbackText={session.tournamentName || "TR"}
            onChange={(val) => onUpdate({ tournamentLogo: val })}
          />
        </div>
      </section>

      {/* Bagian C — Pengaturan Khusus In-Game */}
      <section className="rounded-xl border border-white/10 bg-[#0E131D] p-5 space-y-4">
        <h2 className="text-xs font-semibold tracking-[0.16em] text-slate-400 uppercase">
          Bagian C · Pengaturan Khusus In-Game
        </h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <LogoField
            id="sponsor-1-input"
            label="Logo Sponsor 1"
            value={session.sponsorLogo1}
            fallbackText="S1"
            onChange={(val) => onUpdate({ sponsorLogo1: val })}
          />
          <LogoField
            id="sponsor-2-input"
            label="Logo Sponsor 2"
            value={session.sponsorLogo2}
            fallbackText="S2"
            onChange={(val) => onUpdate({ sponsorLogo2: val })}
          />
        </div>

        <div className="flex flex-col gap-4 rounded-lg border border-white/10 bg-[#090B10] p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <label className="inline-flex items-center gap-2.5 text-xs font-medium text-slate-200">
            <input
              type="checkbox"
              checked={session.showMinimapFrame}
              onChange={(e) =>
                onUpdate({ showMinimapFrame: e.target.checked })
              }
              className="h-4 w-4 rounded border-white/20 bg-[#0E131D] accent-[#2563EB]"
            />
            <span>Tampilkan Bingkai Minimap (In-Game)</span>
          </label>

          <div className="flex items-center gap-3">
            <label
              htmlFor="hud-gap-range"
              className="text-xs font-medium text-slate-300"
            >
              Tinggi Celah HUD Atas:
            </label>
            <input
              id="hud-gap-range"
              type="range"
              min={0}
              max={80}
              step={2}
              value={session.hudGapHeight}
              onChange={(e) =>
                onUpdate({ hudGapHeight: Number(e.target.value) })
              }
              className="w-28 accent-[#2563EB]"
            />
            <span className="w-12 text-right font-mono-data text-xs text-slate-300">
              {session.hudGapHeight}px
            </span>
          </div>
        </div>
      </section>

      {/* Bagian D — Desain Sendiri */}
      <CustomDesignPanel session={session} onUpdate={onUpdate} />
    </div>
  );
}
