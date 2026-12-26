"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { BookmarkPlus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { CustomDesignPanel } from "@/components/control/CustomDesignPanel";
import {
  deleteDraftRoom,
  type DraftSessionState,
  type SyncMode,
} from "@/lib/draft-sync";
import { getTeamInitials } from "@/lib/imageUtils";
import {
  deleteStorageFileByUrl,
  uploadRoomAsset,
  type RoomAssetType,
} from "@/lib/supabaseStorage";
import {
  deleteTeamPreset,
  isLogoUsedInPresets,
  listTeamPresets,
  saveTeamPreset,
  type TeamPreset,
} from "@/lib/teamPresets";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

interface LogoFieldProps {
  id: string;
  label: string;
  roomId: string;
  assetType: RoomAssetType;
  syncMode: SyncMode;
  value: string;
  fallbackText: string;
  onChange: (nextValue: string) => void;
}

function LogoField({
  id,
  label,
  roomId,
  assetType,
  syncMode,
  value,
  fallbackText,
  onChange,
}: LogoFieldProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [uploading, setUploading] = useState<boolean>(false);
  const [imgFailed, setImgFailed] = useState<boolean>(false);

  useEffect(() => {
    setImgFailed(false);
    setErrorMsg("");
  }, [value]);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const { url, storedInCloud } = await uploadRoomAsset(
        roomId,
        assetType,
        file,
        syncMode === "realtime"
      );
      if (value.trim() && !isLogoUsedInPresets(value.trim())) {
        void deleteStorageFileByUrl(value.trim());
      }
      setErrorMsg("");
      setImgFailed(false);
      onChange(url);
      toast.success(
        storedInCloud ? `${label} diunggah ke Cloud` : `${label} tersimpan`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal memproses gambar."
      );
    } finally {
      setUploading(false);
    }
  }

  function handleClear() {
    if (value.trim() && !isLogoUsedInPresets(value.trim())) {
      void deleteStorageFileByUrl(value.trim());
    }
    onChange("");
  }

  const trimmed = value.trim();

  return (
    <div className="rounded-lg border border-white/10 bg-[#090B10] p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id} className="text-xs font-medium text-slate-300">
          {label}
        </Label>
        {trimmed && (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={handleClear}
            className="text-[11px] text-slate-400 hover:bg-white/[0.06] hover:text-rose-400"
          >
            <Trash2 className="h-3 w-3" aria-hidden="true" />
            Hapus
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-white/10 bg-[#0F131C]">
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

        <Input
          id={id}
          type="text"
          value={value.startsWith("data:") ? "" : value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            value.startsWith("data:")
              ? "Logo terupload (Data URL)"
              : "Tempel URL gambar..."
          }
          className="min-h-[38px] border-white/10 bg-[#0F131C] text-xs text-white placeholder:text-slate-500"
        />

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="min-h-[38px] shrink-0 border-white/15 bg-[#0F131C] text-xs font-medium text-slate-200 hover:border-white/25 hover:text-white"
        >
          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
          {uploading ? "..." : "Upload"}
        </Button>
      </div>

      {errorMsg && <p className="text-[11px] text-amber-400">{errorMsg}</p>}
    </div>
  );
}

function PresetLogoThumb({
  logoUrl,
  name,
}: {
  logoUrl: string;
  name: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [logoUrl]);

  const trimmed = logoUrl.trim();
  if (trimmed && !failed) {
    return (
      <img
        src={trimmed}
        alt={name}
        onError={() => setFailed(true)}
        className="h-7 w-7 object-contain"
      />
    );
  }

  return (
    <span className="text-[10px] font-bold text-slate-400">
      {getTeamInitials(name, "TM")}
    </span>
  );
}

interface TournamentSettingsPanelProps {
  session: DraftSessionState;
  syncMode: SyncMode;
  onUpdate: (patch: Partial<DraftSessionState>, immediate?: boolean) => void;
}

export function TournamentSettingsPanel({
  session,
  syncMode,
  onUpdate,
}: TournamentSettingsPanelProps) {
  const router = useRouter();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [presets, setPresets] = useState<TeamPreset[]>([]);

  useEffect(() => {
    setPresets(listTeamPresets());
  }, []);

  function handleSavePreset(team: "blue" | "red") {
    const name =
      team === "blue" ? session.blue_team_name : session.red_team_name;
    const logo = team === "blue" ? session.blueTeamLogo : session.redTeamLogo;
    if (!name.trim()) {
      toast.error("Nama tim tidak boleh kosong.");
      return;
    }
    const next = saveTeamPreset(name, logo);
    setPresets(next);
    toast.success(`Preset "${name.trim()}" tersimpan`);
  }

  function handleApplyPreset(preset: TeamPreset, team: "blue" | "red") {
    if (team === "blue") {
      onUpdate({
        blue_team_name: preset.name,
        blueTeamLogo: preset.logoUrl,
      });
    } else {
      onUpdate({
        red_team_name: preset.name,
        redTeamLogo: preset.logoUrl,
      });
    }
    toast.success(
      `Preset "${preset.name}" dipasang ke ${team === "blue" ? "Tim Biru" : "Tim Merah"}`
    );
  }

  function handleDeletePreset(preset: TeamPreset) {
    setPresets(deleteTeamPreset(preset.id));
    toast.success(`Preset "${preset.name}" dihapus`);
  }

  async function handleDeleteRoom() {
    setDeleting(true);
    const result = await deleteDraftRoom(session.room_code, syncMode);
    setDeleting(false);

    if (!result.ok) {
      toast.error(result.error || "Gagal menghapus room dari Supabase.");
      return;
    }

    setDeleteDialogOpen(false);
    toast.success(`Room ${session.room_code} dan asetnya berhasil dihapus`);
    router.push("/studio");
  }

  return (
    <div className="space-y-6">
      {/* Bagian B — Branding Umum */}
      <Card className="border-white/10 bg-[#0F131C] py-5">
        <CardHeader className="px-5 pb-3">
          <CardTitle className="text-xs font-semibold tracking-[0.16em] text-slate-400 uppercase">
            Bagian B · Branding Umum (Dipakai di Semua Overlay)
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4 px-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <Label
                htmlFor="tournament-name-input"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Nama Turnamen
              </Label>
              <Input
                id="tournament-name-input"
                type="text"
                value={session.tournamentName}
                onChange={(e) =>
                  onUpdate({ tournamentName: e.target.value }, false)
                }
                placeholder="mis. TURNAMEN MOBA INDONESIA"
                className="min-h-[40px] border-white/10 bg-[#090B10] text-sm text-white placeholder:text-slate-500"
              />
            </div>

            <div>
              <Label
                htmlFor="match-stage-input"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Babak / Match
              </Label>
              <Input
                id="match-stage-input"
                type="text"
                value={session.matchStage}
                onChange={(e) =>
                  onUpdate({ matchStage: e.target.value }, false)
                }
                placeholder="mis. Playoff · Match 1 (BO5)"
                className="min-h-[40px] border-white/10 bg-[#090B10] text-sm text-white placeholder:text-slate-500"
              />
            </div>

            <div>
              <Label
                htmlFor="best-of-select"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Format Seri (Indikator Pip)
              </Label>
              <Select
                value={String(session.bestOf)}
                onValueChange={(v) => {
                  const nextBestOf = Number(v) === 3 ? 3 : 5;
                  const maxScore = nextBestOf === 3 ? 2 : 3;
                  onUpdate({
                    bestOf: nextBestOf,
                    blue_score: Math.min(session.blue_score, maxScore),
                    red_score: Math.min(session.red_score, maxScore),
                  });
                }}
              >
                <SelectTrigger
                  id="best-of-select"
                  className="min-h-[40px] w-full border-white/10 bg-[#090B10] text-sm text-white"
                >
                  <SelectValue>
                    {session.bestOf === 3
                      ? "BO3 (2 Strip Kemenangan)"
                      : "BO5 (3 Strip Kemenangan)"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="border-white/10 bg-[#11151E] text-white">
                  <SelectItem value="3">BO3 (2 Strip Kemenangan)</SelectItem>
                  <SelectItem value="5">BO5 (3 Strip Kemenangan)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
            <LogoField
              id="blue-logo-input"
              label="Logo Tim Biru (Tim A)"
              roomId={session.room_code}
              assetType="blue-logo"
              syncMode={syncMode}
              value={session.blueTeamLogo}
              fallbackText={session.blue_team_name}
              onChange={(val) => onUpdate({ blueTeamLogo: val })}
            />
            <LogoField
              id="red-logo-input"
              label="Logo Tim Merah (Tim B)"
              roomId={session.room_code}
              assetType="red-logo"
              syncMode={syncMode}
              value={session.redTeamLogo}
              fallbackText={session.red_team_name}
              onChange={(val) => onUpdate({ redTeamLogo: val })}
            />
            <LogoField
              id="tournament-logo-input"
              label="Logo Turnamen"
              roomId={session.room_code}
              assetType="tournament-logo"
              syncMode={syncMode}
              value={session.tournamentLogo}
              fallbackText={session.tournamentName || "TR"}
              onChange={(val) => onUpdate({ tournamentLogo: val })}
            />
          </div>

          {/* Preset Tim Tersimpan */}
          <div className="rounded-lg border border-white/10 bg-[#090B10] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-semibold text-white">
                  Preset Tim Tersimpan
                </h3>
                <p className="text-[11px] text-slate-400">
                  Simpan nama &amp; logo tim agar cepat dipakai lagi saat ganti match atau room.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => handleSavePreset("blue")}
                  className="border-blue-500/30 bg-[#0F131C] text-xs text-blue-300 hover:border-blue-500/60 hover:text-white"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  Simpan Tim Biru
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => handleSavePreset("red")}
                  className="border-rose-500/30 bg-[#0F131C] text-xs text-rose-300 hover:border-rose-500/60 hover:text-white"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  Simpan Tim Merah
                </Button>
              </div>
            </div>

            {presets.length === 0 ? (
              <p className="text-xs text-slate-500">
                Belum ada preset tim tersimpan. Klik tombol simpan di atas untuk menyimpan tim saat ini.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {presets.map((preset) => (
                  <div
                    key={preset.id}
                    className="flex items-center justify-between gap-2 rounded-md border border-white/10 bg-[#0F131C] px-3 py-2"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded border border-white/10 bg-[#090B10]">
                        <PresetLogoThumb
                          logoUrl={preset.logoUrl}
                          name={preset.name}
                        />
                      </div>
                      <span className="truncate text-xs font-semibold text-white">
                        {preset.name}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => handleApplyPreset(preset, "blue")}
                        title="Pasang ke Tim Biru"
                        className="border-blue-500/30 bg-[#090B10] px-2 text-[10px] font-semibold text-blue-300 hover:bg-blue-950/60"
                      >
                        Biru
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => handleApplyPreset(preset, "red")}
                        title="Pasang ke Tim Merah"
                        className="border-rose-500/30 bg-[#090B10] px-2 text-[10px] font-semibold text-rose-300 hover:bg-rose-950/60"
                      >
                        Merah
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => handleDeletePreset(preset)}
                        aria-label={`Hapus preset ${preset.name}`}
                        className="text-slate-400 hover:text-rose-400"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Bagian C — Pengaturan Khusus In-Game */}
      <Card className="border-white/10 bg-[#0F131C] py-5">
        <CardHeader className="px-5 pb-3">
          <CardTitle className="text-xs font-semibold tracking-[0.16em] text-slate-400 uppercase">
            Bagian C · Pengaturan Khusus In-Game
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4 px-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <LogoField
              id="sponsor-1-input"
              label="Logo Sponsor 1"
              roomId={session.room_code}
              assetType="sponsor-1"
              syncMode={syncMode}
              value={session.sponsorLogo1}
              fallbackText="S1"
              onChange={(val) => onUpdate({ sponsorLogo1: val })}
            />
            <LogoField
              id="sponsor-2-input"
              label="Logo Sponsor 2"
              roomId={session.room_code}
              assetType="sponsor-2"
              syncMode={syncMode}
              value={session.sponsorLogo2}
              fallbackText="S2"
              onChange={(val) => onUpdate({ sponsorLogo2: val })}
            />
          </div>

          <div className="flex flex-col gap-4 rounded-lg border border-white/10 bg-[#090B10] p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <Switch
                id="minimap-frame-switch"
                checked={session.showMinimapFrame}
                onCheckedChange={(checked) =>
                  onUpdate({ showMinimapFrame: checked })
                }
              />
              <Label
                htmlFor="minimap-frame-switch"
                className="text-xs font-medium text-slate-200"
              >
                Tampilkan Bingkai Minimap (In-Game)
              </Label>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <div className="flex items-center gap-3">
                <Label
                  htmlFor="hud-gap-range"
                  className="shrink-0 text-xs font-medium text-slate-300"
                >
                  Tinggi Celah HUD Atas:
                </Label>
                <div className="w-36 shrink-0 sm:w-44">
                  <Slider
                    id="hud-gap-range"
                    min={0}
                    max={80}
                    step={2}
                    value={[session.hudGapHeight]}
                    onValueChange={(val) =>
                      onUpdate({
                        hudGapHeight: Array.isArray(val) ? val[0] : val,
                      })
                    }
                    className="w-full"
                  />
                </div>
                <span className="w-12 shrink-0 text-right font-mono-data text-xs text-slate-300">
                  {session.hudGapHeight}px
                </span>
              </div>

              <div className="flex items-center gap-3">
                <Label
                  htmlFor="nocam-width-range"
                  className="shrink-0 text-xs font-medium text-slate-300"
                >
                  Lebar Pita Tanpa Cam:
                </Label>
                <div className="w-36 shrink-0 sm:w-44">
                  <Slider
                    id="nocam-width-range"
                    min={520}
                    max={840}
                    step={10}
                    value={[session.nocamRibbonWidth]}
                    onValueChange={(val) =>
                      onUpdate({
                        nocamRibbonWidth: Array.isArray(val) ? val[0] : val,
                      })
                    }
                    className="w-full"
                  />
                </div>
                <span className="w-14 shrink-0 text-right font-mono-data text-xs text-slate-300">
                  {session.nocamRibbonWidth}px
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bagian D — Desain Sendiri */}
      <CustomDesignPanel
        session={session}
        syncMode={syncMode}
        onUpdate={(patch) => onUpdate(patch)}
      />

      {/* Bagian E — Selesai & Hapus Room (Hemat Storage) */}
      <Card className="border-rose-500/20 bg-[#0F131C] py-5">
        <CardContent className="flex flex-col items-start justify-between gap-4 px-5 sm:flex-row sm:items-center">
          <h3 className="text-sm font-semibold text-white">
            Selesai &amp; Hapus Room
          </h3>

          <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <DialogTrigger
              render={
                <Button
                  type="button"
                  variant="destructive"
                  className="min-h-[40px] shrink-0 text-xs font-semibold"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Selesai &amp; Hapus Room
                </Button>
              }
            />
            <DialogContent className="border-white/10 bg-[#0F131C] text-white">
              <DialogHeader>
                <DialogTitle>Hapus Room &amp; Semua Aset?</DialogTitle>
                <DialogDescription className="text-slate-400">
                  Tindakan ini akan menghapus permanen room{" "}
                  <span className="font-mono-data font-semibold text-white">
                    {session.room_code}
                  </span>{" "}
                  beserta seluruh gambar di folder Storage{" "}
                  <span className="font-mono-data text-slate-300">
                    drafter-assets/{session.room_code}/
                  </span>
                  .
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDeleteDialogOpen(false)}
                  disabled={deleting}
                  className="border-white/15 bg-[#090B10] text-xs"
                >
                  Batal
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleDeleteRoom}
                  disabled={deleting}
                  className="text-xs font-semibold"
                >
                  {deleting ? "Menghapus..." : "Ya, Hapus Room"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  );
}
