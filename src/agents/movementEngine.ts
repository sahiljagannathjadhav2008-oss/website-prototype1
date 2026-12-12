import type { Point2D } from './types';

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

/**
 * Subtle controlled overshoot easing for realistic pointer landing & snap settle.
 */
export function easeOutSettle(t: number): number {
  const x = clamp(t, 0, 1);
  if (x < 0.82) {
    return lerp(0, 1.018, easeOutCubic(x / 0.82));
  }
  const settleT = (x - 0.82) / 0.18;
  return lerp(1.018, 1.0, easeInOutCubic(settleT));
}

/**
 * Evaluates a cubic Bézier curve between p0 and p3 with control points p1 and p2.
 */
export function evaluateCubicBezier(
  p0: Point2D,
  p1: Point2D,
  p2: Point2D,
  p3: Point2D,
  t: number,
): Point2D {
  const u = clamp(t, 0, 1);
  const inv = 1 - u;
  const inv2 = inv * inv;
  const u2 = u * u;
  return {
    x: inv2 * inv * p0.x + 3 * inv2 * u * p1.x + 3 * inv * u2 * p2.x + u2 * u * p3.x,
    y: inv2 * inv * p0.y + 3 * inv2 * u * p1.y + 3 * inv * u2 * p2.y + u2 * u * p3.y,
  };
}

/**
 * Generates natural curved control points between two points so cursors arc
 * like human designers rather than sliding along rigid straight lines.
 */
export function computeCurvedControlPoints(
  from: Point2D,
  to: Point2D,
  curvatureSign = 1,
): { cp1: Point2D; cp2: Point2D } {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 12) {
    return { cp1: from, cp2: to };
  }

  const nx = -dy / dist;
  const ny = dx / dist;
  const arcOffset = Math.min(85, dist * 0.22) * curvatureSign;

  return {
    cp1: {
      x: from.x + dx * 0.28 + nx * arcOffset,
      y: from.y + dy * 0.28 + ny * arcOffset,
    },
    cp2: {
      x: from.x + dx * 0.72 + nx * arcOffset * 0.55,
      y: from.y + dy * 0.72 + ny * arcOffset * 0.55,
    },
  };
}

export function moveAlongCurvedPath(
  from: Point2D,
  to: Point2D,
  rawProgress: number,
  curvatureSign = 1,
): Point2D {
  const eased = easeInOutCubic(rawProgress);
  const { cp1, cp2 } = computeCurvedControlPoints(from, to, curvatureSign);
  return evaluateCubicBezier(from, cp1, cp2, to, eased);
}

/**
 * Frame-rate-independent exponential smoothing toward a dynamic moving point
 * (such as an active typing caret or SVG stroke pen tip).
 */
export function smoothFollow(
  current: Point2D,
  target: Point2D,
  deltaMs: number,
  responsiveness = 14,
): Point2D {
  const factor = 1 - Math.exp((-responsiveness * Math.max(0, deltaMs)) / 1000);
  return {
    x: lerp(current.x, target.x, factor),
    y: lerp(current.y, target.y, factor),
  };
}
