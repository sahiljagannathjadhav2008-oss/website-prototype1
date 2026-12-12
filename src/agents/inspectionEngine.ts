import { clamp, easeInOutCubic, lerp } from './movementEngine';
import type { InspectionVisualState, Point2D, RectBox, TargetId } from './types';

interface CheckpointSpec {
  label: string;
  start: number;
  end: number;
  anchor: (rect: RectBox) => Point2D;
}

const CHECKPOINTS: CheckpointSpec[] = [
  {
    label: 'Checking container & alignment',
    start: 0.0,
    end: 0.22,
    anchor: (r) => ({ x: r.x + 28, y: r.y + 24 }),
  },
  {
    label: 'Checking typography & spacing',
    start: 0.22,
    end: 0.44,
    anchor: (r) => ({ x: r.x + r.width * 0.42, y: r.y + r.height * 0.34 }),
  },
  {
    label: 'Checking contrast & palette',
    start: 0.44,
    end: 0.65,
    anchor: (r) => ({ x: r.x + r.width * 0.22, y: r.y + r.height * 0.56 }),
  },
  {
    label: 'Checking button & interaction',
    start: 0.65,
    end: 0.84,
    anchor: (r) => ({ x: r.x + r.width * 0.48, y: r.y + Math.min(r.height - 28, r.height * 0.78) }),
  },
  {
    label: 'Component approved',
    start: 0.84,
    end: 1.0,
    anchor: (r) => ({ x: r.x + r.width - 32, y: r.y + 26 }),
  },
];

/**
 * Guides Agent 05 (Quality Inspector) across real component inspection checkpoints
 * before granting approval and unlocking the next component in the dependency chain.
 */
export function evaluateInspectionState(options: {
  targetId: TargetId;
  rect: RectBox;
  progress: number;
}): {
  visual: InspectionVisualState;
  cursorPoint: Point2D;
} {
  const p = clamp(options.progress, 0, 1);
  const { rect, targetId } = options;

  let idx = CHECKPOINTS.length - 1;
  for (let i = 0; i < CHECKPOINTS.length; i++) {
    if (p <= CHECKPOINTS[i].end) {
      idx = i;
      break;
    }
  }

  const current = CHECKPOINTS[idx];
  const prev = CHECKPOINTS[Math.max(0, idx - 1)];
  const span = Math.max(0.01, current.end - current.start);
  const localT = easeInOutCubic(clamp((p - current.start) / span, 0, 1));

  const fromPt = prev.anchor(rect);
  const toPt = current.anchor(rect);

  const cursorPoint =
    idx === 0
      ? toPt
      : {
          x: lerp(fromPt.x, toPt.x, Math.min(1, localT * 1.4)),
          y: lerp(fromPt.y, toPt.y, Math.min(1, localT * 1.4)),
        };

  return {
    visual: {
      targetId,
      progress: p,
      checkpointLabel: current.label,
      checkpointIndex: idx,
      totalCheckpoints: CHECKPOINTS.length,
      isApprovedFlash: p >= 0.84,
    },
    cursorPoint,
  };
}
