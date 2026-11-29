/** A point already projected to screen pixels. */
export interface ScreenPin<T> {
  x: number;
  y: number;
  item: T;
}

/**
 * Greedy screen-space clustering: each pin joins the first cluster whose
 * centre is within `radius` px, otherwise it starts a new one. Small enough
 * for a few hundred shops; no dependency needed.
 */
export function clusterPins<T>(pins: ScreenPin<T>[], radius = 44): { x: number; y: number; items: T[] }[] {
  const clusters: { x: number; y: number; items: T[] }[] = [];
  for (const p of pins) {
    const hit = clusters.find((c) => Math.hypot(c.x - p.x, c.y - p.y) < radius);
    if (hit) {
      hit.items.push(p.item);
      // Keep the centre at the average so the bubble sits among its pins.
      hit.x += (p.x - hit.x) / hit.items.length;
      hit.y += (p.y - hit.y) / hit.items.length;
    } else {
      clusters.push({ x: p.x, y: p.y, items: [p.item] });
    }
  }
  return clusters;
}
