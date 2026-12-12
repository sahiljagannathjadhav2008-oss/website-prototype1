import { clamp, easeInOutCubic, lerp } from './movementEngine';
import type { Point2D, RectBox, StylingVisualState, TargetId } from './types';

/**
 * Progressive visual styling engine operated by Agent 03 (Visual Designer).
 * 0.00 - 0.35: surface background color & subtle tint
 * 0.35 - 0.70: accent colors & typography contrast / highlight
 * 0.70 - 1.00: border treatments & gradient polish
 */
export function evaluateStylingState(options: {
  targetId: TargetId;
  rect: RectBox;
  progress: number;
}): {
  visual: StylingVisualState;
  cursorPoint: Point2D;
} {
  const p = clamp(options.progress, 0, 1);
  const { rect, targetId } = options;

  const surfaceFillOpacity = clamp(easeInOutCubic(p / 0.38), 0, 1);
  const accentColorProgress = clamp(easeInOutCubic((p - 0.25) / 0.45), 0, 1);
  const gradientProgress = clamp(easeInOutCubic((p - 0.45) / 0.42), 0, 1);
  const borderEmphasisProgress = clamp(easeInOutCubic((p - 0.6) / 0.36), 0, 1);

  let highlightZone: StylingVisualState['highlightZone'] = 'surface';
  let cursorPoint: Point2D;

  if (p < 0.35) {
    highlightZone = 'surface';
    const t = easeInOutCubic(p / 0.35);
    cursorPoint = {
      x: lerp(rect.x + rect.width * 0.16, rect.x + rect.width * 0.65, t),
      y: lerp(rect.y + 24, rect.y + Math.min(72, rect.height * 0.28), t),
    };
  } else if (p < 0.7) {
    highlightZone = 'accent';
    const t = easeInOutCubic((p - 0.35) / 0.35);
    cursorPoint = {
      x: lerp(rect.x + rect.width * 0.36, rect.x + rect.width * 0.72, t),
      y: lerp(rect.y + rect.height * 0.24, rect.y + rect.height * 0.48, t),
    };
  } else if (p < 0.94) {
    highlightZone = 'heading';
    const t = easeInOutCubic((p - 0.7) / 0.24);
    cursorPoint = {
      x: lerp(rect.x + rect.width * 0.72, rect.x + rect.width - 28, t),
      y: lerp(rect.y + rect.height * 0.48, rect.y + rect.height * 0.62, t),
    };
  } else {
    highlightZone = 'complete';
    cursorPoint = {
      x: rect.x + rect.width - 24,
      y: rect.y + 24,
    };
  }

  return {
    visual: {
      targetId,
      progress: p,
      surfaceFillOpacity,
      accentColorProgress,
      gradientProgress,
      borderEmphasisProgress,
      highlightZone,
    },
    cursorPoint,
  };
}
