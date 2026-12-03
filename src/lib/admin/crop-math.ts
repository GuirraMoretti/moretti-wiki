export interface CropTransform {
  scale: number;
  renderedWidth: number;
  renderedHeight: number;
  clampedOffsetX: number;
  clampedOffsetY: number;
  maxOffsetX: number;
  maxOffsetY: number;
  sourceRect: {
    sx: number;
    sy: number;
    sWidth: number;
    sHeight: number;
  };
}

/**
 * Computes cover-fit scaling, clamped pan offsets, and the exact source
 * rectangle in natural image pixels for HTML5 canvas drawImage().
 */
export function computeCropTransform(
  naturalWidth: number,
  naturalHeight: number,
  frameWidth: number,
  frameHeight: number,
  zoom: number,
  offsetX: number,
  offsetY: number
): CropTransform {
  const safeZoom = Math.min(3, Math.max(1, zoom));
  const coverScale = Math.max(
    frameWidth / naturalWidth,
    frameHeight / naturalHeight
  );
  const scale = coverScale * safeZoom;

  const renderedWidth = naturalWidth * scale;
  const renderedHeight = naturalHeight * scale;

  const maxOffsetX = Math.max(0, (renderedWidth - frameWidth) / 2);
  const maxOffsetY = Math.max(0, (renderedHeight - frameHeight) / 2);

  const clampedOffsetX = Math.min(maxOffsetX, Math.max(-maxOffsetX, offsetX));
  const clampedOffsetY = Math.min(maxOffsetY, Math.max(-maxOffsetY, offsetY));

  // Top-left of the image relative to the frame's top-left corner
  const imageLeft = (frameWidth - renderedWidth) / 2 + clampedOffsetX;
  const imageTop = (frameHeight - renderedHeight) / 2 + clampedOffsetY;

  const sx = Math.max(0, -imageLeft / scale);
  const sy = Math.max(0, -imageTop / scale);
  const sWidth = Math.min(naturalWidth - sx, frameWidth / scale);
  const sHeight = Math.min(naturalHeight - sy, frameHeight / scale);

  return {
    scale,
    renderedWidth,
    renderedHeight,
    clampedOffsetX,
    clampedOffsetY,
    maxOffsetX,
    maxOffsetY,
    sourceRect: {
      sx,
      sy,
      sWidth,
      sHeight,
    },
  };
}
