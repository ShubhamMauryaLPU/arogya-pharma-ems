export const DEFAULT_FACE_MATCH_THRESHOLD = 0.65;

const SAMPLE_SIZE = 32;
const PROFILE_PHOTO_STORAGE_PREFIX = "pharma-ems:profile-photo:";

export interface FaceMatchResult {
  matched: boolean;
  score: number;
  threshold: number;
  reason?: string;
}

/**
 * Computes a normalized [0, 1] visual similarity score between two equal-length
 * RGBA pixel buffers using luminance cosine similarity and RGB color proximity.
 */
export function computeSimilarityFromPixels(
  pixelsA: Uint8ClampedArray,
  pixelsB: Uint8ClampedArray,
): number {
  if (!pixelsA.length || pixelsA.length !== pixelsB.length) return 0;

  const count = Math.floor(pixelsA.length / 4);
  if (count === 0) return 0;

  let sumLumA = 0;
  let sumLumB = 0;
  const lumA = new Float64Array(count);
  const lumB = new Float64Array(count);
  let colorDiffSum = 0;

  for (let i = 0; i < count; i++) {
    const idx = i * 4;
    const rA = pixelsA[idx] ?? 0;
    const gA = pixelsA[idx + 1] ?? 0;
    const bA = pixelsA[idx + 2] ?? 0;
    const rB = pixelsB[idx] ?? 0;
    const gB = pixelsB[idx + 1] ?? 0;
    const bB = pixelsB[idx + 2] ?? 0;

    const lA = 0.299 * rA + 0.587 * gA + 0.114 * bA;
    const lB = 0.299 * rB + 0.587 * gB + 0.114 * bB;
    lumA[i] = lA;
    lumB[i] = lB;
    sumLumA += lA;
    sumLumB += lB;

    colorDiffSum += (Math.abs(rA - rB) + Math.abs(gA - gB) + Math.abs(bA - bB)) / (3 * 255);
  }

  const meanA = sumLumA / count;
  const meanB = sumLumB / count;

  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < count; i++) {
    const dA = lumA[i] - meanA;
    const dB = lumB[i] - meanB;
    dot += dA * dB;
    normA += dA * dA;
    normB += dB * dB;
  }

  // Uniform flat images have zero variance; fall back to color similarity alone.
  const colorSimilarity = 1 - colorDiffSum / count;
  if (normA === 0 && normB === 0) {
    return Math.max(0, Math.min(1, colorSimilarity));
  }
  if (normA === 0 || normB === 0) {
    return Math.max(0, Math.min(1, colorSimilarity * 0.5));
  }

  const pearson = (dot / Math.sqrt(normA * normB) + 1) / 2;
  const combined = 0.6 * pearson + 0.4 * colorSimilarity;
  return Math.max(0, Math.min(1, combined));
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith("data:")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Unable to load image for verification"));
    img.src = src;
  });
}

interface CropBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

async function detectPrimaryFaceBox(img: HTMLImageElement): Promise<CropBox> {
  const FaceDetectorCtor = (
    window as unknown as {
      FaceDetector?: new (opts?: { fastMode?: boolean; maxDetectedFaces?: number }) => {
        detect: (image: HTMLImageElement) => Promise<Array<{ boundingBox: DOMRectReadOnly }>>;
      };
    }
  ).FaceDetector;

  if (FaceDetectorCtor) {
    try {
      const detector = new FaceDetectorCtor({ fastMode: true, maxDetectedFaces: 1 });
      const faces = await detector.detect(img);
      if (faces[0]?.boundingBox) {
        const box = faces[0].boundingBox;
        return {
          x: Math.max(0, box.x),
          y: Math.max(0, box.y),
          width: Math.max(1, box.width),
          height: Math.max(1, box.height),
        };
      }
    } catch {
      // Fall back to center portrait crop when FaceDetector is unavailable or fails.
    }
  }

  const cropWidth = img.naturalWidth * 0.6;
  const cropHeight = img.naturalHeight * 0.7;
  return {
    x: (img.naturalWidth - cropWidth) / 2,
    y: (img.naturalHeight - cropHeight) / 2,
    width: cropWidth,
    height: cropHeight,
  };
}

async function extractSampledPixels(src: string): Promise<Uint8ClampedArray> {
  const img = await loadImage(src);
  const box = await detectPrimaryFaceBox(img);

  const canvas = document.createElement("canvas");
  canvas.width = SAMPLE_SIZE;
  canvas.height = SAMPLE_SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context is unavailable");
  }

  ctx.drawImage(
    img,
    box.x,
    box.y,
    box.width,
    box.height,
    0,
    0,
    SAMPLE_SIZE,
    SAMPLE_SIZE,
  );
  return ctx.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE).data;
}

export async function compareProfilePhoto(
  referenceSrc: string,
  capturedSrc: string,
  threshold = DEFAULT_FACE_MATCH_THRESHOLD,
): Promise<FaceMatchResult> {
  try {
    const [refPixels, capPixels] = await Promise.all([
      extractSampledPixels(referenceSrc),
      extractSampledPixels(capturedSrc),
    ]);
    const score = computeSimilarityFromPixels(refPixels, capPixels);
    const matched = score >= threshold;
    return {
      matched,
      score,
      threshold,
      reason: matched
        ? undefined
        : "Captured photo does not sufficiently match your profile picture. Ensure good lighting and center your face.",
    };
  } catch (error) {
    return {
      matched: false,
      score: 0,
      threshold,
      reason:
        error instanceof Error
          ? error.message
          : "Unable to compare captured photo with profile picture.",
    };
  }
}

export function getStoredProfilePhoto(userId?: string | null): string | null {
  if (typeof window === "undefined" || !userId) return null;
  try {
    return window.localStorage.getItem(`${PROFILE_PHOTO_STORAGE_PREFIX}${userId}`);
  } catch {
    return null;
  }
}

export function setStoredProfilePhoto(userId: string, dataUrl: string): void {
  if (typeof window === "undefined" || !userId) return;
  try {
    window.localStorage.setItem(`${PROFILE_PHOTO_STORAGE_PREFIX}${userId}`, dataUrl);
  } catch {
    // Ignore storage quota errors.
  }
}
