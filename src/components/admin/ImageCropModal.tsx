"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { RotateCcw, X } from "lucide-react";
import { computeCropTransform } from "@/lib/admin/crop-math";
import type { ThumbnailFrame } from "@/lib/content/types";
import { normalizeThumbnailFrame } from "@/lib/content/thumbnail-frame";

interface ImageCropModalProps {
  imageSrc: string;
  fileName: string;
  aspectWidth: number;
  aspectHeight: number;
  roundedPreview?: boolean;
  /** "crop" exports a new cropped File; "frame" saves non-destructive focal point + zoom */
  mode?: "crop" | "frame";
  initialFrame?: ThumbnailFrame;
  onCancel: () => void;
  onApply?: (croppedFile: File) => void;
  onApplyFrame?: (frame: ThumbnailFrame) => void;
}

const FRAME_MAX_WIDTH = 320;

export function ImageCropModal({
  imageSrc,
  fileName,
  aspectWidth,
  aspectHeight,
  roundedPreview = false,
  mode = "crop",
  initialFrame,
  onCancel,
  onApply,
  onApplyFrame,
}: ImageCropModalProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const dragStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    startOffsetX: number;
    startOffsetY: number;
  } | null>(null);

  const [naturalSize, setNaturalSize] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [zoom, setZoom] = useState(initialFrame?.zoom ?? 1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [initializedFromFrame, setInitializedFromFrame] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const frameWidth = FRAME_MAX_WIDTH;
  const frameHeight = Math.round((FRAME_MAX_WIDTH * aspectHeight) / aspectWidth);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onCancel]);

  const transform = naturalSize
    ? computeCropTransform(
        naturalSize.width,
        naturalSize.height,
        frameWidth,
        frameHeight,
        zoom,
        offset.x,
        offset.y
      )
    : null;

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!transform) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      startOffsetX: transform.clampedOffsetX,
      startOffsetY: transform.clampedOffsetY,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current || !naturalSize) return;
    const dx = e.clientX - dragStartRef.current.pointerX;
    const dy = e.clientY - dragStartRef.current.pointerY;

    const next = computeCropTransform(
      naturalSize.width,
      naturalSize.height,
      frameWidth,
      frameHeight,
      zoom,
      dragStartRef.current.startOffsetX + dx,
      dragStartRef.current.startOffsetY + dy
    );

    setOffset({ x: next.clampedOffsetX, y: next.clampedOffsetY });
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
  };

  const handleReset = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleApply = async () => {
    if (mode === "frame") {
      if (!transform || !naturalSize) {
        onApplyFrame?.(
          normalizeThumbnailFrame({ x: 50, y: 50, zoom }) ?? {
            x: 50,
            y: 50,
            zoom: 1,
          }
        );
        return;
      }
      const { sx, sy, sWidth, sHeight } = transform.sourceRect;
      const centerX = ((sx + sWidth / 2) / naturalSize.width) * 100;
      const centerY = ((sy + sHeight / 2) / naturalSize.height) * 100;
      const nextFrame = normalizeThumbnailFrame({
        x: centerX,
        y: centerY,
        zoom,
      }) ?? { x: 50, y: 50, zoom: 1 };
      onApplyFrame?.(nextFrame);
      return;
    }

    const img = imgRef.current;
    if (!img || !transform) return;

    setIsExporting(true);
    try {
      const outputScale = 2; // 2x retina output (e.g., 640px wide)
      const canvas = document.createElement("canvas");
      canvas.width = frameWidth * outputScale;
      canvas.height = frameHeight * outputScale;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const { sx, sy, sWidth, sHeight } = transform.sourceRect;
      ctx.drawImage(
        img,
        sx,
        sy,
        sWidth,
        sHeight,
        0,
        0,
        canvas.width,
        canvas.height
      );

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.92)
      );

      if (!blob) return;

      const baseName = fileName.replace(/\.[^.]+$/, "") || "cropped";
      const croppedFile = new File([blob], `${baseName}-cropped.jpg`, {
        type: "image/jpeg",
      });
      onApply?.(croppedFile);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="crop-modal-title"
      onClick={onCancel}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg border border-[var(--color-border)] bg-white p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
          <div>
            <h3
              id="crop-modal-title"
              className="text-lg font-bold text-[var(--color-heading)]"
            >
              {mode === "frame" ? "Frame Thumbnail" : "Crop Photo"}
            </h3>
            <p className="text-xs text-[var(--color-muted)]">
              {mode === "frame"
                ? "Choose which part of the photo shows in compact cards. The full original image stays intact in the Story Modal."
                : "Drag the image to position and use the slider to zoom."}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close crop modal"
            className="inline-flex h-8 w-8 items-center justify-center border border-[var(--color-border)] text-[var(--color-muted)] hover:bg-[var(--color-surface)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Interactive Crop Viewport */}
        <div className="mt-5 flex justify-center">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ width: frameWidth, height: frameHeight }}
            className={`relative cursor-grab touch-none select-none overflow-hidden border-2 border-[var(--color-primary)] bg-slate-100 active:cursor-grabbing ${
              roundedPreview ? "rounded-xl" : ""
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={imgRef}
              src={imageSrc}
              crossOrigin="anonymous"
              alt="Crop preview"
              draggable={false}
              onLoad={(e) => {
                const el = e.currentTarget;
                const natW = el.naturalWidth || frameWidth;
                const natH = el.naturalHeight || frameHeight;
                setNaturalSize({ width: natW, height: natH });
                if (initialFrame && !initializedFromFrame) {
                  const base = computeCropTransform(
                    natW,
                    natH,
                    frameWidth,
                    frameHeight,
                    initialFrame.zoom,
                    0,
                    0
                  );
                  const desiredOffsetX =
                    (0.5 - initialFrame.x / 100) * base.renderedWidth;
                  const desiredOffsetY =
                    (0.5 - initialFrame.y / 100) * base.renderedHeight;
                  const clamped = computeCropTransform(
                    natW,
                    natH,
                    frameWidth,
                    frameHeight,
                    initialFrame.zoom,
                    desiredOffsetX,
                    desiredOffsetY
                  );
                  setOffset({
                    x: clamped.clampedOffsetX,
                    y: clamped.clampedOffsetY,
                  });
                  setInitializedFromFrame(true);
                }
              }}
              style={
                transform
                  ? {
                      width: transform.renderedWidth,
                      height: transform.renderedHeight,
                      left:
                        (frameWidth - transform.renderedWidth) / 2 +
                        transform.clampedOffsetX,
                      top:
                        (frameHeight - transform.renderedHeight) / 2 +
                        transform.clampedOffsetY,
                    }
                  : { width: "100%", height: "100%", objectFit: "cover" }
              }
              className="pointer-events-none absolute max-w-none"
            />
          </div>
        </div>

        {/* Zoom Controls */}
        <div className="mt-5 flex items-center gap-3">
          <label
            htmlFor="crop-zoom-slider"
            className="text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]"
          >
            Zoom
          </label>
          <input
            id="crop-zoom-slider"
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="flex-1 accent-[var(--color-primary)]"
          />
          <span className="w-10 text-right font-mono text-xs text-[var(--color-muted)]">
            {zoom.toFixed(1)}×
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 border border-slate-300 px-2.5 py-1 text-xs font-medium text-[var(--color-text)] hover:bg-[var(--color-surface)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        {/* Actions */}
        <div className="mt-6 flex items-center justify-end gap-3 border-t border-[var(--color-border)] pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[var(--color-text)] hover:bg-[var(--color-surface)]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isExporting || (mode === "crop" && !transform)}
            onClick={handleApply}
            className="bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)] disabled:opacity-60"
          >
            {isExporting
              ? "Applying..."
              : mode === "frame"
                ? "Save Framing"
                : "Apply Crop"}
          </button>
        </div>
      </div>
    </div>
  );
}
