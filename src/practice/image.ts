// Browser-side image preparation. The server never sees the original file: it gets one JPEG of at most 1280 px on the long side.
import { MAX_IMAGE_CHARS } from "./core.ts";

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const MAX_EDGE = 1280;
export const ACCEPTED = ["image/png", "image/jpeg", "image/webp"];

export function fitWithin(w: number, h: number, max = MAX_EDGE): { width: number; height: number } {
  const k = Math.min(1, max / Math.max(w, h));
  return { width: Math.max(1, Math.round(w * k)), height: Math.max(1, Math.round(h * k)) };
}

/** Returns an error message for a file we will not read, else null. */
export function imageProblem(file: { type: string; size: number }): string | null {
  if (!ACCEPTED.includes(file.type)) return "Use a PNG, JPG or WebP image.";
  if (file.size > MAX_UPLOAD_BYTES) return "That image is over 4 MB. Crop it or use a smaller screenshot.";
  return null;
}

/** Resize to at most 1280 px and re-encode as JPEG, lowering quality until the payload is small. Everything stays in memory. */
export async function prepareImage(file: Blob): Promise<string> {
  const bad = imageProblem(file);
  if (bad) throw new Error(bad);
  const bmp = await createImageBitmap(file);
  const { width, height } = fitWithin(bmp.width, bmp.height);
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = height;
  const g = canvas.getContext("2d");
  if (!g) throw new Error("This browser cannot resize images. Type the problem instead.");
  g.fillStyle = "#fff"; g.fillRect(0, 0, width, height);   // transparent PNGs become white, not black
  g.drawImage(bmp, 0, 0, width, height);
  bmp.close();
  for (const q of [0.82, 0.7, 0.58, 0.45]) {
    const url = canvas.toDataURL("image/jpeg", q);
    if (url.length <= MAX_IMAGE_CHARS) return url;
  }
  throw new Error("That image is still too large after shrinking. Crop it and try again.");
}
