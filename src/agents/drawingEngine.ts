import { clamp, easeInOutCubic, lerp } from './movementEngine';
import type { Point2D, RectBox } from './types';

/**
 * Evaluates the exact pen-tip point along a rectangle perimeter (clockwise from top-left)
 * so the Designer cursor visibly traces borders as stroke-dashoffset draws them.
 */
export function evaluateRectPerimeterPoint(rect: RectBox, progress: number): Point2D {
  const p = clamp(progress, 0, 1);
  const w = Math.max(1, rect.width);
  const h = Math.max(1, rect.height);
  const perimeter = 2 * (w + h);
  const dist = p * perimeter;

  if (dist <= w) {
    return { x: rect.x + dist, y: rect.y };
  }
  if (dist <= w + h) {
    return { x: rect.x + w, y: rect.y + (dist - w) };
  }
  if (dist <= 2 * w + h) {
    return { x: rect.x + w - (dist - w - h), y: rect.y + h };
  }
  return { x: rect.x, y: rect.y + h - (dist - 2 * w - h) };
}

/**
 * Evaluates the exact pen-tip point along the Hero Geometric Core SVG sequence:
 * 0.00 - 0.25: horizontal + vertical crosshair axes
 * 0.25 - 0.55: outer architectural circle
 * 0.55 - 0.82: accent orbital ring
 * 0.82 - 1.00: inner hexagon
 */
export function evaluateHeroCoreDrawingPoint(
  svgContainerRect: RectBox,
  rawProgress: number,
): Point2D {
  const p = clamp(rawProgress, 0, 1);
  const cx = svgContainerRect.x + svgContainerRect.width * 0.5;
  const cy = svgContainerRect.y + svgContainerRect.height * 0.5;
  const scale = Math.min(svgContainerRect.width, svgContainerRect.height) / 320;

  if (p < 0.25) {
    const t = easeInOutCubic(p / 0.25);
    return {
      x: lerp(cx - 120 * scale, cx + 120 * scale, t),
      y: cy,
    };
  }
  if (p < 0.55) {
    const t = (p - 0.25) / 0.3;
    const angle = -Math.PI / 2 + t * Math.PI * 2;
    const r = 116 * scale;
    return {
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
    };
  }
  if (p < 0.82) {
    const t = (p - 0.55) / 0.27;
    const angle = -Math.PI / 2 + t * Math.PI * 2;
    const r = 90 * scale;
    return {
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
    };
  }
  const hexT = (p - 0.82) / 0.18;
  const angle = -Math.PI / 2 + hexT * Math.PI * 2;
  const r = 56 * scale;
  return {
    x: cx + Math.cos(angle) * r,
    y: cy + Math.sin(angle) * r,
  };
}

/**
 * Evaluates left-to-right drawing along a horizontal section separator line.
 */
export function evaluateLinePoint(start: Point2D, end: Point2D, progress: number): Point2D {
  const t = easeInOutCubic(progress);
  return {
    x: lerp(start.x, end.x, t),
    y: lerp(start.y, end.y, t),
  };
}
