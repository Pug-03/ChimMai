import { describe, expect, it } from "vitest";
import { measurePixels, photoIssue, type Pixels } from "./photoQuality";

function image(w: number, h: number, value: (x: number, y: number) => number): Pixels {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const v = value(x, y);
      const i = (y * w + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = v;
      data[i + 3] = 255;
    }
  }
  return { data, width: w, height: h };
}

describe("photoIssue", () => {
  it("flags a dark photo", () => {
    expect(photoIssue(measurePixels(image(40, 40, (x, y) => ((x + y) % 2 ? 50 : 10))))).toBe("dark");
  });
  it("flags a blown-out photo", () => {
    expect(photoIssue(measurePixels(image(40, 40, (x, y) => ((x + y) % 2 ? 255 : 235))))).toBe("bright");
  });
  it("flags a flat (out of focus) photo as blurry", () => {
    // Smooth gradient: well lit but no edges.
    expect(photoIssue(measurePixels(image(40, 40, (x) => 100 + x)))).toBe("blurry");
  });
  it("passes a well-lit detailed photo", () => {
    const m = measurePixels(image(40, 40, (x, y) => ((x >> 1) + (y >> 1)) % 2 ? 180 : 60));
    expect(m.brightness).toBeGreaterThan(100);
    expect(photoIssue(m)).toBeNull();
  });
});
