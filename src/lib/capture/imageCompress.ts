// Vercel body limit is 4.5MB, but base64 adds ~33% overhead.
// Target: total binary < 3MB → base64 < 4MB with JSON wrapper.
const MAX_TOTAL_SIZE_BINARY = 3 * 1024 * 1024; // 3MB binary (before base64)

export async function compressImage(
  blob: Blob,
  maxLongSide: number = 640,
  quality: number = 0.6
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(blob);

    img.onload = () => {
      URL.revokeObjectURL(url);

      let { width, height } = img;
      const longSide = Math.max(width, height);

      if (longSide > maxLongSide) {
        const scale = maxLongSide / longSide;
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas context not available"));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error("Failed to compress image"));
        },
        "image/jpeg",
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image for compression"));
    };

    img.src = url;
  });
}

export type SizeCheckResult = {
  ok: boolean;
  totalBytes: number;
  recompressed: boolean;
};

export async function checkAndRecompressImages(
  blobs: Blob[]
): Promise<{ blobs: Blob[]; result: SizeCheckResult }> {
  let totalBytes = blobs.reduce((sum, b) => sum + b.size, 0);

  if (totalBytes <= MAX_TOTAL_SIZE_BINARY) {
    return {
      blobs,
      result: { ok: true, totalBytes, recompressed: false },
    };
  }

  // Re-compress at even lower resolution and quality
  const recompressed = await Promise.all(
    blobs.map((b) => compressImage(b, 480, 0.5))
  );
  totalBytes = recompressed.reduce((sum, b) => sum + b.size, 0);

  if (totalBytes <= MAX_TOTAL_SIZE_BINARY) {
    return {
      blobs: recompressed,
      result: { ok: true, totalBytes, recompressed: true },
    };
  }

  return {
    blobs: recompressed,
    result: { ok: false, totalBytes, recompressed: true },
  };
}

export async function blobToBase64DataUri(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Failed to convert blob to base64"));
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
