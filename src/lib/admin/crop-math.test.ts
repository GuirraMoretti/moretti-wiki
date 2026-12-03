import { describe, expect, it } from "vitest";
import { computeCropTransform } from "./crop-math";

describe("computeCropTransform", () => {
  it("computes cover scale and centered source rectangle at 1x zoom", () => {
    // 1000x500 landscape image into 200x200 square frame -> coverScale = 200/500 = 0.4
    const result = computeCropTransform(1000, 500, 200, 200, 1, 0, 0);

    expect(result.scale).toBeCloseTo(0.4);
    expect(result.renderedWidth).toBeCloseTo(400);
    expect(result.renderedHeight).toBeCloseTo(200);
    expect(result.maxOffsetX).toBeCloseTo(100);
    expect(result.maxOffsetY).toBeCloseTo(0);
    expect(result.sourceRect.sx).toBeCloseTo(250);
    expect(result.sourceRect.sy).toBeCloseTo(0);
    expect(result.sourceRect.sWidth).toBeCloseTo(500);
    expect(result.sourceRect.sHeight).toBeCloseTo(500);
  });

  it("clamps pan offsets and zoom so crop never exposes blank edges", () => {
    const result = computeCropTransform(800, 800, 200, 200, 2, 9999, -9999);

    expect(result.clampedOffsetX).toBeCloseTo(result.maxOffsetX);
    expect(result.clampedOffsetY).toBeCloseTo(-result.maxOffsetY);
    expect(result.sourceRect.sx).toBeGreaterThanOrEqual(0);
    expect(result.sourceRect.sy).toBeGreaterThanOrEqual(0);
    expect(result.sourceRect.sx + result.sourceRect.sWidth).toBeLessThanOrEqual(
      800.01
    );
    expect(
      result.sourceRect.sy + result.sourceRect.sHeight
    ).toBeLessThanOrEqual(800.01);
  });
});
