import JSZip from "jszip";
import { CapturedImage } from "@/types/capture";

// PoC branch only (feature/anysplat-poc): captured images normally live only
// in memory as compressed blobs. For the AnySplat validation we also need the
// pre-compression originals (anysplat-specification.md §5.2 method A), so the
// capture path stashes them here keyed by CapturedImage.id.
const rawImageStore = new Map<string, Blob>();

export function storeRawImage(id: string, blob: Blob): void {
  rawImageStore.set(id, blob);
}

export function clearRawImages(): void {
  rawImageStore.clear();
}

const RING_NAMES: Record<number, string> = {
  0: "horiz",
  1: "up",
  2: "down",
};

function buildBaseName(image: CapturedImage, seq: number): string {
  const num = String(seq).padStart(2, "0");
  if (!image.dotPosition) return `${num}_additional`;
  const { cornerIndex, azimuth, pitch } = image.dotPosition;
  const ring = RING_NAMES[cornerIndex] ?? `ring${cornerIndex}`;
  return `${num}_${ring}_yaw${Math.round(azimuth)}_pitch${Math.round(pitch)}`;
}

export async function downloadCaptureZip(
  capturedImages: CapturedImage[]
): Promise<void> {
  const zip = new JSZip();
  const compressedDir = zip.folder("compressed")!;
  const originalDir = zip.folder("original")!;

  const metadata = capturedImages.map((image, i) => {
    const baseName = buildBaseName(image, i);
    compressedDir.file(`${baseName}.jpg`, image.blob);

    const raw = rawImageStore.get(image.id);
    if (raw) originalDir.file(`${baseName}.jpg`, raw);

    return {
      filename: `${baseName}.jpg`,
      id: image.id,
      dotPosition: image.dotPosition,
      capturedAt: image.capturedAt,
      hasOriginal: raw !== undefined,
    };
  });

  zip.file("metadata.json", JSON.stringify(metadata, null, 2));

  // JPEGs are already compressed; STORE avoids pointless deflate work on mobile
  const blob = await zip.generateAsync({ type: "blob", compression: "STORE" });

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `capture_${new Date().toISOString().replace(/[:.]/g, "-")}.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
