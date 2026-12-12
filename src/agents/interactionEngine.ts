import { clamp, easeInOutCubic, easeOutSettle, lerp } from './movementEngine';
import type { AlignmentGuide, AgentId, DragVisualState, Point2D, RectBox, TargetId } from './types';

/**
 * Simulates genuine element selection, mousedown grab, gradual drag movement,
 * alignment guide snap, and clean release:
 * 0.00 - 0.18: hover & selection frame appears with handles
 * 0.18 - 0.28: mousedown click anticipation
 * 0.28 - 0.78: drag element smoothly toward target (0,0) with alignment guides active
 * 0.78 - 0.90: snap settle at (0,0)
 * 0.90 - 1.00: release & dismiss selection frame
 */
export function evaluateDragInteraction(options: {
  targetId: TargetId;
  agentId: AgentId;
  initialOffset: Point2D;
  targetRect: RectBox;
  progress: number;
  agentColor: string;
}): {
  dragState: DragVisualState;
  cursorPoint: Point2D;
  showSelection: boolean;
  showHandles: boolean;
  isClicking: boolean;
  guides: AlignmentGuide[];
} {
  const { targetId, agentId, initialOffset, targetRect, progress, agentColor } = options;
  const p = clamp(progress, 0, 1);

  const grabAnchorX = targetRect.x + targetRect.width * 0.5;
  const grabAnchorY = targetRect.y + Math.min(36, targetRect.height * 0.24);

  if (p < 0.18) {
    return {
      dragState: {
        targetId,
        agentId,
        offsetX: initialOffset.x,
        offsetY: initialOffset.y,
        isDragging: false,
        showGuides: false,
        snapped: false,
      },
      cursorPoint: {
        x: grabAnchorX + initialOffset.x,
        y: grabAnchorY + initialOffset.y,
      },
      showSelection: p > 0.04,
      showHandles: p > 0.08,
      isClicking: false,
      guides: [],
    };
  }

  if (p < 0.28) {
    return {
      dragState: {
        targetId,
        agentId,
        offsetX: initialOffset.x,
        offsetY: initialOffset.y,
        isDragging: true,
        showGuides: false,
        snapped: false,
      },
      cursorPoint: {
        x: grabAnchorX + initialOffset.x,
        y: grabAnchorY + initialOffset.y,
      },
      showSelection: true,
      showHandles: true,
      isClicking: true,
      guides: [],
    };
  }

  if (p < 0.82) {
    const dragT = easeInOutCubic((p - 0.28) / 0.54);
    const offsetX = lerp(initialOffset.x, 0, dragT);
    const offsetY = lerp(initialOffset.y, 0, dragT);

    const guides: AlignmentGuide[] = [];
    if (dragT > 0.35) {
      guides.push({
        axis: 'x',
        position: targetRect.x,
        color: agentColor,
        label: 'ALIGN X',
      });
      guides.push({
        axis: 'y',
        position: targetRect.y,
        color: agentColor,
        label: 'SNAP 0px',
      });
    }

    return {
      dragState: {
        targetId,
        agentId,
        offsetX,
        offsetY,
        isDragging: true,
        showGuides: dragT > 0.35,
        snapped: false,
      },
      cursorPoint: {
        x: grabAnchorX + offsetX,
        y: grabAnchorY + offsetY,
      },
      showSelection: true,
      showHandles: true,
      isClicking: false,
      guides,
    };
  }

  // Final settle & clean release
  const settleT = easeOutSettle((p - 0.82) / 0.18);
  const showSelection = p < 0.94;
  return {
    dragState: {
      targetId,
      agentId,
      offsetX: 0,
      offsetY: 0,
      isDragging: false,
      showGuides: p < 0.9,
      snapped: true,
    },
    cursorPoint: {
      x: grabAnchorX,
      y: grabAnchorY + (1 - settleT) * 2,
    },
    showSelection,
    showHandles: showSelection && p < 0.9,
    isClicking: false,
    guides: p < 0.9
      ? [
          {
            axis: 'x',
            position: targetRect.x,
            color: '#22C55E',
            label: 'LOCKED',
          },
        ]
      : [],
  };
}
