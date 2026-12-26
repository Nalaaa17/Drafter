/**
 * Client-side image validation and compression helper.
 * Resizes uploaded PNG/JPG/WEBP images to a max dimension (default 256px)
 * and encodes as WebP (with PNG fallback) to keep localStorage & sync payloads small.
 */

export const MAX_IMAGE_FILE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
]);

export function compressImageToDataUrl(
  file: File,
  maxSize = 256
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
      reject(new Error("Format harus PNG, JPG, atau WEBP."));
      return;
    }
    if (file.size > MAX_IMAGE_FILE_BYTES) {
      reject(new Error("Ukuran file maksimal 5 MB."));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("File bukan gambar yang valid."));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Browser tidak mendukung kompresi gambar."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        const webpUrl = canvas.toDataURL("image/webp", 0.88);
        if (webpUrl.startsWith("data:image/webp")) {
          resolve(webpUrl);
          return;
        }
        resolve(canvas.toDataURL("image/png"));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function getTeamInitials(name: string, fallback = "TM"): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return fallback;
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

/**
 * Compresses a 1920x1080 custom overlay image (PNG/WEBP) while preserving
 * alpha transparency. Caps dimensions to 1920x1080 and warns if too large
 * for localStorage.
 */
export function compressOverlayDesignToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
      reject(new Error("Format desain harus PNG atau WEBP (transparan)."));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      reject(new Error("Ukuran file desain maksimal 10 MB."));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file desain."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("File bukan gambar yang valid."));
      img.onload = () => {
        const scale = Math.min(1, 1920 / img.width, 1080 / img.height);
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Browser tidak mendukung pemrosesan kanvas."));
          return;
        }
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const webpUrl = canvas.toDataURL("image/webp", 0.85);
        const result = webpUrl.startsWith("data:image/webp")
          ? webpUrl
          : canvas.toDataURL("image/png");

        // Warn if encoded Data URL is > 2.5 MB (localStorage quota is ~5 MB)
        if (result.length > 2.5 * 1024 * 1024) {
          reject(
            new Error(
              "Hasil kompresi masih > 2,5 MB untuk penyimpanan lokal. Gunakan WEBP lebih ringan atau tempel URL gambar."
            )
          );
          return;
        }
        resolve(result);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Compresses an image File to a WebP Blob (maxWidth x maxHeight) for upload
 * to Supabase Storage while preserving alpha transparency.
 */
export function compressImageToWebpBlob(
  file: File,
  maxWidth = 256,
  maxHeight = 256
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
      reject(new Error("Format harus PNG, JPG, atau WEBP."));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      reject(new Error("Ukuran file maksimal 10 MB."));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("File bukan gambar yang valid."));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width, maxHeight / img.height);
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Browser tidak mendukung pemrosesan kanvas."));
          return;
        }
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Gagal mengonversi gambar ke WebP."));
              return;
            }
            resolve(blob);
          },
          "image/webp",
          0.86
        );
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
