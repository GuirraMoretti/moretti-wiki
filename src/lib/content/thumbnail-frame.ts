import type { CSSProperties } from "react";
import type { ThumbnailFrame } from "./types";

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export const DEFAULT_THUMBNAIL_FRAME: ThumbnailFrame = {
  x: 50,
  y: 50,
  zoom: 1,
};

export function normalizeThumbnailFrame(
  raw?: Partial<ThumbnailFrame> | null
): ThumbnailFrame | undefined {
  if (!raw) return undefined;
  const x = typeof raw.x === "number" ? clamp(raw.x, 0, 100) : 50;
  const y = typeof raw.y === "number" ? clamp(raw.y, 0, 100) : 50;
  const zoom = typeof raw.zoom === "number" ? clamp(raw.zoom, 1, 3) : 1;
  return {
    x: Math.round(x * 10) / 10,
    y: Math.round(y * 10) / 10,
    zoom: Math.round(zoom * 100) / 100,
  };
}

/**
 * Computes non-destructive CSS object-position & zoom transform for card thumbnails,
 * leaving the underlying original image file untouched for full-view modals.
 */
export function getThumbnailImageStyle(
  frame?: ThumbnailFrame | null
): CSSProperties | undefined {
  const normalized = normalizeThumbnailFrame(frame);
  if (!normalized) return undefined;

  return {
    objectPosition: `${normalized.x}% ${normalized.y}%`,
    ...(normalized.zoom > 1
      ? {
          transform: `scale(${normalized.zoom})`,
          transformOrigin: `${normalized.x}% ${normalized.y}%`,
        }
      : {}),
  };
}
