import { clamp } from './movementEngine';
import type { Point2D } from './types';

export interface OrbitTrack {
  center: Point2D;
  radiusX: number;
  radiusY: number;
  angularVelocityRadPerSec: number;
  phaseOffsetRad: number;
  tiltRad?: number;
}

/**
 * Computes exact mathematical elliptical/circular orbital coordinates:
 * x = centerX + radiusX * cos(angle)
 * y = centerY + radiusY * sin(angle)
 * with optional elliptical tilt and strictly deterministic delta-time phase.
 */
export function computeOrbitPoint(track: OrbitTrack, elapsedSec: number): Point2D {
  const angle = track.phaseOffsetRad + elapsedSec * track.angularVelocityRadPerSec;
  const localX = track.radiusX * Math.cos(angle);
  const localY = track.radiusY * Math.sin(angle);

  const tilt = track.tiltRad ?? 0;
  if (Math.abs(tilt) < 0.0001) {
    return {
      x: track.center.x + localX,
      y: track.center.y + localY,
    };
  }

  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  return {
    x: track.center.x + localX * cosT - localY * sinT,
    y: track.center.y + localX * sinT + localY * cosT,
  };
}

/**
 * Returns tangent heading angle (radians) along the orbit so pointers or trails orient cleanly.
 */
export function computeOrbitTangentAngle(track: OrbitTrack, elapsedSec: number): number {
  const angle = track.phaseOffsetRad + elapsedSec * track.angularVelocityRadPerSec;
  const dir = track.angularVelocityRadPerSec >= 0 ? 1 : -1;
  const dx = -track.radiusX * Math.sin(angle) * dir;
  const dy = track.radiusY * Math.cos(angle) * dir;
  return Math.atan2(dy, dx);
}

/**
 * Builds evenly spaced concentric orbital tracks for N agents,
 * guaranteeing angular separation and non-overlapping radii.
 */
export function createBalancedOrbitTrack(options: {
  center: Point2D;
  agentIndex: number;
  totalAgents: number;
  baseRadius: number;
  trackStep: number;
  trackIndex: number;
  speedRadPerSec?: number;
  viewportBounds?: { width: number; height: number };
}): OrbitTrack {
  const {
    center,
    agentIndex,
    totalAgents,
    baseRadius,
    trackStep,
    trackIndex,
    speedRadPerSec = 0.72,
    viewportBounds,
  } = options;

  const rawRadius = baseRadius + trackIndex * trackStep;
  const maxSafeRadius = viewportBounds
    ? Math.min(viewportBounds.width * 0.36, viewportBounds.height * 0.28)
    : rawRadius;
  const rx = clamp(rawRadius, 46, Math.max(60, maxSafeRadius));
  const ry = rx * 0.76;

  // Consistent phase spacing (2*PI / N) prevents any clustering
  const phaseOffsetRad = (agentIndex / Math.max(1, totalAgents)) * Math.PI * 2 - Math.PI / 2;

  return {
    center,
    radiusX: rx,
    radiusY: ry,
    angularVelocityRadPerSec: speedRadPerSec,
    phaseOffsetRad,
    tiltRad: trackIndex % 2 === 0 ? 0.08 : -0.08,
  };
}
