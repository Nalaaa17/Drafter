import {
  compressImageToDataUrl,
  compressImageToWebpBlob,
  compressOverlayDesignToDataUrl,
} from "./imageUtils";
import { getSupabaseClient, isSupabaseConfigured } from "./supabase";

export const DRAFTER_ASSETS_BUCKET = "drafter-assets";

export type RoomAssetType =
  | "blue-logo"
  | "red-logo"
  | "tournament-logo"
  | "sponsor-1"
  | "sponsor-2"
  | "custom-draft"
  | "custom-nocam"
  | "custom-ingame";

function sanitizeStorageRoomId(roomId: string): string {
  const cleaned = roomId
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return cleaned || "room";
}

function extractStoragePath(publicUrl: string): string | null {
  const marker = `/storage/v1/object/public/${DRAFTER_ASSETS_BUCKET}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  const rawPath = publicUrl.slice(idx + marker.length).split("?")[0];
  return rawPath ? decodeURIComponent(rawPath) : null;
}

/**
 * Uploads a room logo or custom overlay to Supabase Storage (`drafter-assets`)
 * at `${roomId}/${assetType}-${Date.now()}.webp` and returns its public URL.
 * Falls back to a compressed Data URL when Supabase is not configured or offline.
 */
export async function uploadRoomAsset(
  roomId: string,
  assetType: RoomAssetType,
  file: File,
  preferCloud = true
): Promise<{ url: string; storedInCloud: boolean }> {
  const isCustomOverlay = assetType.startsWith("custom-");
  const maxW = isCustomOverlay ? 1920 : 256;
  const maxH = isCustomOverlay ? 1080 : 256;

  const safeRoomId = sanitizeStorageRoomId(roomId);
  if (preferCloud && isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    if (supabase) {
      const blob = await compressImageToWebpBlob(file, maxW, maxH);
      const objectPath = `${safeRoomId}/${assetType}-${Date.now()}.webp`;

      const { error } = await supabase.storage
        .from(DRAFTER_ASSETS_BUCKET)
        .upload(objectPath, blob, {
          contentType: "image/webp",
          cacheControl: "3600",
          upsert: false,
        });

      if (error) {
        throw new Error(`Gagal upload ke Supabase Storage: ${error.message}`);
      }

      const { data } = supabase.storage
        .from(DRAFTER_ASSETS_BUCKET)
        .getPublicUrl(objectPath);

      return { url: data.publicUrl, storedInCloud: true };
    }
  }

  // Fallback for Local Offline Mode or unconfigured Supabase
  const dataUrl = isCustomOverlay
    ? await compressOverlayDesignToDataUrl(file)
    : await compressImageToDataUrl(file, 256);

  return { url: dataUrl, storedInCloud: false };
}

/**
 * Deletes a single asset from Supabase Storage if the URL belongs to `drafter-assets`.
 */
export async function deleteStorageFileByUrl(publicUrl: string): Promise<void> {
  if (!publicUrl || !isSupabaseConfigured()) return;
  const objectPath = extractStoragePath(publicUrl);
  if (!objectPath) return;

  const supabase = getSupabaseClient();
  if (!supabase) return;

  await supabase.storage.from(DRAFTER_ASSETS_BUCKET).remove([objectPath]);
}

/**
 * Deletes all uploaded files inside `${roomId}/` in the `drafter-assets` bucket.
 */
export async function deleteRoomAssetsFolder(roomId: string): Promise<void> {
  if (!roomId || !isSupabaseConfigured()) return;
  const supabase = getSupabaseClient();
  if (!supabase) return;

  const safeRoomId = sanitizeStorageRoomId(roomId);
  const { data: files, error } = await supabase.storage
    .from(DRAFTER_ASSETS_BUCKET)
    .list(safeRoomId, { limit: 100 });

  if (error || !files || files.length === 0) return;

  const paths = files
    .filter((f) => f.name && f.name !== ".emptyFolderPlaceholder")
    .map((f) => `${safeRoomId}/${f.name}`);

  if (paths.length > 0) {
    await supabase.storage.from(DRAFTER_ASSETS_BUCKET).remove(paths);
  }
}
