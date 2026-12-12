import React from 'react';
import { isStageAtLeast } from '../agents/constructionState';
import type {
  ComponentBuildState,
  ConstructionStage,
  SelectionBoxState,
  StylingVisualState,
  TargetId,
} from '../agents/types';

interface ComponentShellProps {
  targetId: TargetId;
  componentState: ComponentBuildState;
  stylingState?: StylingVisualState;
  selectionBox?: SelectionBoxState;
  isComplete: boolean;
  /** If true, returns null completely when hidden (e.g. sequential project cards). */
  unmountWhenHidden?: boolean;
  emptyMinHeightClass?: string;
  className?: string;
  children: (ctx: {
    stage: ConstructionStage;
    structureDone: boolean;
    canType: boolean;
    canStyle: boolean;
    canBuildComponents: boolean;
    isApproved: boolean;
    styleProgress: number;
    componentProgress: number;
  }) => React.ReactNode;
}

export const ComponentShell: React.FC<ComponentShellProps> = ({
  targetId,
  componentState,
  stylingState,
  selectionBox,
  isComplete,
  unmountWhenHidden = false,
  emptyMinHeightClass = 'min-h-[240px]',
  className = '',
  children,
}) => {
  const stage: ConstructionStage = isComplete ? 'approved' : componentState.stage;

  if (stage === 'hidden') {
    if (unmountWhenHidden) {
      return null;
    }
    return (
      <div
        data-agent-target={targetId}
        data-construction-stage="hidden"
        aria-hidden="true"
        inert={true}
        className={`pointer-events-none select-none ${emptyMinHeightClass} ${className}`}
      />
    );
  }

  const structureDone = isStageAtLeast(stage, 'structure-complete');
  const canType = isStageAtLeast(stage, 'typing');
  const canStyle = isStageAtLeast(stage, 'styling');
  const canBuildComponents = isStageAtLeast(stage, 'component-building');
  const isApproved = stage === 'approved';

  const structureProgress = isComplete ? 1 : componentState.structureProgress;
  const styleProgress = isComplete ? 1 : (stylingState?.progress ?? (canStyle ? componentState.styleProgress : 0));
  const componentProgress = isComplete ? 1 : componentState.componentProgress;

  const borderStrokeColor =
    stage === 'inspecting'
      ? selectionBox?.color ?? '#EF4444'
      : canStyle
        ? '#3F3F46'
        : '#27272A';

  return (
    <div
      data-agent-target={targetId}
      data-construction-stage={stage}
      className={`relative ${className}`}
    >
      {/* Progressive clockwise SVG structural perimeter traced by Structure Designer */}
      {!isApproved && (
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          preserveAspectRatio="none"
        >
          <rect
            x="0.5"
            y="0.5"
            width="99.9%"
            height="99.9%"
            fill="none"
            stroke={borderStrokeColor}
            strokeWidth={stage === 'inspecting' ? '1.5' : '1'}
            pathLength={100}
            strokeDasharray="100"
            strokeDashoffset={100 * (1 - structureProgress)}
          />
        </svg>
      )}

      {children({
        stage,
        structureDone,
        canType,
        canStyle,
        canBuildComponents,
        isApproved,
        styleProgress,
        componentProgress,
      })}

      {/* Active Construction / Inspection HUD overlay (vanishes completely when approved) */}
      {!isApproved && selectionBox && (
        <div
          aria-hidden="true"
          data-testid={`selection-box-${targetId}`}
          className="pointer-events-none absolute -inset-1 z-20"
          style={{
            border: `1px dashed ${selectionBox.color}88`,
          }}
        >
          {selectionBox.showHandles && (
            <>
              <span
                className="absolute -left-1 -top-1 h-2 w-2 border border-black"
                style={{ backgroundColor: selectionBox.color }}
              />
              <span
                className="absolute -right-1 -top-1 h-2 w-2 border border-black"
                style={{ backgroundColor: selectionBox.color }}
              />
              <span
                className="absolute -bottom-1 -left-1 h-2 w-2 border border-black"
                style={{ backgroundColor: selectionBox.color }}
              />
              <span
                className="absolute -bottom-1 -right-1 h-2 w-2 border border-black"
                style={{ backgroundColor: selectionBox.color }}
              />
            </>
          )}

          <span
            className="absolute -top-5 left-0 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-black whitespace-nowrap"
            style={{ backgroundColor: selectionBox.color }}
          >
            {selectionBox.agentLabel} · {selectionBox.actionText}
          </span>
        </div>
      )}
    </div>
  );
};
