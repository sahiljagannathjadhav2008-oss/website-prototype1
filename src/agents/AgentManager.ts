import { Agent } from './Agent';
import { AGENT_PROFILES, CHOREOGRAPHY_TASKS } from './choreography';
import {
  evaluateHeroCoreDrawingPoint,
  evaluateLinePoint,
  evaluateRectPerimeterPoint,
} from './drawingEngine';
import { evaluateInspectionState } from './inspectionEngine';
import { clamp } from './movementEngine';
import { computeOrbitPoint, createBalancedOrbitTrack } from './orbitEngine';
import { evaluateStylingState } from './stylingEngine';
import { TaskManager } from './TaskManager';
import { evaluateSegmentTyping } from './typingEngine';
import type {
  AgentId,
  AlignmentGuide,
  InspectionVisualState,
  OrchestratorSnapshot,
  Point2D,
  RectBox,
  SelectionBoxState,
  StylingVisualState,
  TargetId,
  TypingRuntimeState,
} from './types';

export interface ViewportSize {
  width: number;
  height: number;
}

export type DomRectMap = Partial<Record<TargetId, RectBox>>;

const DEFAULT_FALLBACK_RECTS: Record<TargetId, { nx: number; ny: number; nw: number; nh: number }> = {
  'hero-orbit-core': { nx: 0.58, ny: 0.24, nw: 0.26, nh: 0.36 },
  'hero-frame': { nx: 0.08, ny: 0.14, nw: 0.84, nh: 0.68 },
  'hero-kicker': { nx: 0.11, ny: 0.18, nw: 0.34, nh: 0.04 },
  'hero-headline': { nx: 0.11, ny: 0.25, nw: 0.42, nh: 0.26 },
  'hero-cta': { nx: 0.11, ny: 0.58, nw: 0.32, nh: 0.07 },
  'hero-artwork': { nx: 0.56, ny: 0.2, nw: 0.32, nh: 0.48 },
  'hero-stats': { nx: 0.11, ny: 0.72, nw: 0.78, nh: 0.09 },
  'hero-marquee': { nx: 0.0, ny: 0.88, nw: 1.0, nh: 0.06 },
  'about-section': { nx: 0.08, ny: 0.26, nw: 0.84, nh: 0.48 },
  'about-headline': { nx: 0.08, ny: 0.3, nw: 0.26, nh: 0.22 },
  'about-cards': { nx: 0.38, ny: 0.46, nw: 0.54, nh: 0.28 },
  'stats-section': { nx: 0.08, ny: 0.26, nw: 0.84, nh: 0.44 },
  'projects-header': { nx: 0.08, ny: 0.18, nw: 0.84, nh: 0.14 },
  'projects-list': { nx: 0.08, ny: 0.36, nw: 0.84, nh: 0.56 },
  'project-0': { nx: 0.08, ny: 0.36, nw: 0.84, nh: 0.28 },
  'project-1': { nx: 0.08, ny: 0.52, nw: 0.84, nh: 0.28 },
  'project-2': { nx: 0.08, ny: 0.66, nw: 0.84, nh: 0.28 },
  'stack-section': { nx: 0.08, ny: 0.24, nw: 0.84, nh: 0.52 },
  'philosophy-section': { nx: 0.08, ny: 0.24, nw: 0.84, nh: 0.48 },
  'contact-panel': { nx: 0.08, ny: 0.22, nw: 0.5, nh: 0.54 },
  'contact-orbit': { nx: 0.6, ny: 0.24, nw: 0.3, nh: 0.4 },
  'footer-wordmark': { nx: 0.08, ny: 0.72, nw: 0.84, nh: 0.16 },
};

export class AgentManager {
  private taskManager: TaskManager;
  private agents: Map<AgentId, Agent> = new Map();
  private viewport: ViewportSize = { width: 1440, height: 900 };
  private domRects: DomRectMap = {};
  private caretKey: string | null = null;
  private caretAnchor: Point2D | null = null;
  private elapsedMs = 0;
  private ambientMs = 0;
  private isPaused = false;
  private isComplete = false;
  private reducedMotion = false;
  private totalEstimatedMs: number;
  private handoffHoldoverByAgent: Map<AgentId, { text: string; untilMs: number }> = new Map();

  constructor(options?: {
    viewport?: ViewportSize;
    reducedMotion?: boolean;
    skipImmediately?: boolean;
  }) {
    if (options?.viewport) {
      this.viewport = options.viewport;
    }
    this.reducedMotion = Boolean(options?.reducedMotion);
    this.taskManager = new TaskManager(CHOREOGRAPHY_TASKS, {
      onTaskStart: (task) => {
        const agent = this.agents.get(task.agentId);
        if (!agent) return;
        const rect = this.resolveRect(task.targetId);
        const dest = { x: rect.x + 28, y: rect.y + 24 };
        agent.beginTravel(dest, 320);
        agent.currentTaskId = task.id;
        agent.taskLabel = task.label;
        agent.activeTarget = task.targetId;
        this.handoffHoldoverByAgent.delete(task.agentId);
      },
      onTaskComplete: (task) => {
        const agent = this.agents.get(task.agentId);
        if (!agent) return;
        agent.triggerCompletionFlash();
        if (task.kind === 'build_component' || task.kind === 'inspect_component') {
          agent.triggerClick();
        }
        this.handoffHoldoverByAgent.set(task.agentId, {
          text: task.completionLabel,
          untilMs: this.elapsedMs + 950,
        });
      },
    });
    this.totalEstimatedMs = CHOREOGRAPHY_TASKS.reduce((sum, t) => sum + t.durationMs, 0);

    AGENT_PROFILES.forEach((profile, index) => {
      const startPt = this.computeOrbitPosition(index, 0);
      this.agents.set(profile.id, new Agent(profile, startPt, index));
    });

    if (this.reducedMotion || options?.skipImmediately) {
      this.skip();
    }
  }

  private computeOrbitPosition(
    index: number,
    sec: number,
    centerOverride?: Point2D,
    radiusOverride?: { base: number; step: number },
  ): Point2D {
    const coreRect = this.resolveRect('hero-orbit-core');
    const center = centerOverride ?? {
      x: coreRect.x + coreRect.width * 0.5,
      y: coreRect.y + coreRect.height * 0.5,
    };
    const profile = AGENT_PROFILES[index];
    const track = createBalancedOrbitTrack({
      center,
      agentIndex: index,
      totalAgents: AGENT_PROFILES.length,
      baseRadius: radiusOverride?.base ?? (this.viewport.width < 640 ? 54 : 88),
      trackStep: radiusOverride?.step ?? (this.viewport.width < 640 ? 18 : 28),
      trackIndex: profile.orbitTrackIndex,
      speedRadPerSec: profile.orbitSpeedRadPerSec,
      viewportBounds: this.viewport,
    });
    return computeOrbitPoint(track, sec);
  }

  public setViewport(viewport: ViewportSize): void {
    this.viewport = {
      width: Math.max(320, viewport.width),
      height: Math.max(480, viewport.height),
    };
  }

  public setDomRects(rects: DomRectMap): void {
    this.domRects = rects;
  }

  public setCaretAnchor(caretKey: string | null, pt: Point2D | null): void {
    this.caretKey = caretKey;
    this.caretAnchor = pt;
  }

  public setReducedMotion(enabled: boolean): void {
    this.reducedMotion = enabled;
    if (enabled && !this.isComplete) {
      this.skip();
    }
  }

  public pause(): void {
    this.isPaused = true;
  }

  public resume(): void {
    this.isPaused = false;
  }

  public togglePause(): boolean {
    this.isPaused = !this.isPaused;
    return this.isPaused;
  }

  public skip(): void {
    this.isComplete = true;
    this.isPaused = false;
    this.elapsedMs = this.totalEstimatedMs;
    this.handoffHoldoverByAgent.clear();
    this.taskManager.completeAll(this.elapsedMs);
    AGENT_PROFILES.forEach((profile, index) => {
      const agent = this.agents.get(profile.id)!;
      agent.currentTaskId = null;
      agent.taskLabel = 'Standing by';
      agent.activeTarget = null;
      agent.interactionState = 'idle';
      agent.movementState = 'orbiting';
      agent.position = this.computeOrbitPosition(index, 0);
    });
  }

  public replay(): void {
    this.elapsedMs = 0;
    this.ambientMs = 0;
    this.isComplete = false;
    this.isPaused = false;
    this.handoffHoldoverByAgent.clear();
    this.taskManager.reset();
    AGENT_PROFILES.forEach((profile, index) => {
      const agent = this.agents.get(profile.id)!;
      agent.reset(this.computeOrbitPosition(index, 0));
    });
  }

  public getIsPaused(): boolean {
    return this.isPaused;
  }

  public getIsComplete(): boolean {
    return this.isComplete;
  }

  public getTaskManager(): TaskManager {
    return this.taskManager;
  }

  public resolveRect(targetId: TargetId): RectBox {
    const measured = this.domRects[targetId];
    if (measured) return measured;

    // For project-1 and project-2 before they mount, position just below previous slot inside projects-list
    if ((targetId === 'project-1' || targetId === 'project-2') && this.domRects['projects-list']) {
      const listRect = this.domRects['projects-list'];
      const slotOffset = targetId === 'project-1' ? Math.min(260, listRect.height * 0.45) : Math.min(480, listRect.height * 0.8);
      return {
        x: listRect.x,
        y: Math.min(this.viewport.height - 160, listRect.y + slotOffset),
        width: listRect.width,
        height: 220,
      };
    }

    const fb = DEFAULT_FALLBACK_RECTS[targetId];
    return {
      x: fb.nx * this.viewport.width,
      y: fb.ny * this.viewport.height,
      width: fb.nw * this.viewport.width,
      height: fb.nh * this.viewport.height,
    };
  }

  public step(deltaMs: number): OrchestratorSnapshot {
    const safeDelta = clamp(deltaMs, 0, 250);

    if (!this.isPaused) {
      if (!this.isComplete) {
        this.elapsedMs += safeDelta;
        this.taskManager.tick(this.elapsedMs);
        if (this.taskManager.isAllComplete()) {
          this.isComplete = true;
        }
      } else {
        this.ambientMs += safeDelta;
      }
    }

    return this.buildSnapshot(safeDelta);
  }

  public seekTo(targetMs: number): OrchestratorSnapshot {
    this.replay();
    const stepMs = 40;
    let remaining = Math.max(0, targetMs);
    while (remaining > 0) {
      const chunk = Math.min(stepMs, remaining);
      this.step(chunk);
      remaining -= chunk;
      if (this.isComplete) break;
    }
    return this.buildSnapshot(16);
  }

  private buildSnapshot(deltaMs: number): OrchestratorSnapshot {
    const selectionBoxes = new Map<TargetId, SelectionBoxState>();
    const fieldTyping = new Map<string, TypingRuntimeState>();
    const stylingStates = new Map<TargetId, StylingVisualState>();
    const inspectionStates = new Map<TargetId, InspectionVisualState>();
    const alignmentGuides: AlignmentGuide[] = [];

    const taskState = (id: string) => this.taskManager.getTaskState(id);
    const activeComponentId = this.taskManager.getActiveComponentId();

    // Build all typing segment states + styling + inspection states from task statuses
    let activeTypingCaretKey: string | null = null;
    for (const def of CHOREOGRAPHY_TASKS) {
      const st = taskState(def.id);
      const progress = this.isComplete ? 1 : st?.status === 'done' ? 1 : st?.progress ?? 0;

      if (def.kind === 'type_content' && def.typingSegments) {
        const segEval = evaluateSegmentTyping({
          componentId: def.componentId,
          segments: def.typingSegments,
          taskProgress: progress,
          elapsedMs: this.elapsedMs,
        });
        for (const [k, v] of segEval.fields.entries()) {
          fieldTyping.set(k, v);
        }
        if (st?.status === 'active' && segEval.activeCaretKey) {
          activeTypingCaretKey = segEval.activeCaretKey;
        }
      } else if (def.kind === 'apply_styling' && st && (st.status === 'active' || st.status === 'done')) {
        const rect = this.resolveRect(def.componentId);
        const styled = evaluateStylingState({
          targetId: def.componentId,
          rect,
          progress: st.status === 'done' ? 1 : st.progress,
        });
        stylingStates.set(def.componentId, styled.visual);
      } else if (def.kind === 'inspect_component' && st && st.status === 'active') {
        const rect = this.resolveRect(def.componentId);
        const inspected = evaluateInspectionState({
          targetId: def.componentId,
          rect,
          progress: st.progress,
        });
        inspectionStates.set(def.componentId, inspected.visual);
      }
    }

    const isMobile = this.viewport.width < 640;
    const standbyCenter = this.getStandbyOrbitCenter();

    AGENT_PROFILES.forEach((profile, index) => {
      const agent = this.agents.get(profile.id)!;
      agent.visible = !(isMobile && index >= 3);
      if (!this.isPaused) {
        agent.stepEffects(deltaMs);
      }

      if (this.isComplete) {
        agent.currentTaskId = null;
        agent.activeTarget = null;
        agent.taskLabel = 'Standing by';
        agent.interactionState = 'idle';
        const orbitPt = this.computeOrbitPosition(
          index,
          this.ambientMs / 1000,
          standbyCenter,
          isMobile ? { base: 38, step: 20 } : undefined,
        );
        if (!this.isPaused) {
          agent.updatePosition(
            {
              x: clamp(orbitPt.x, 28, this.viewport.width - 48),
              y: clamp(orbitPt.y, 76, this.viewport.height - (isMobile ? 165 : 96)),
            },
            deltaMs,
            'orbiting',
          );
        }
        return;
      }

      const active = this.taskManager.getActiveTaskForAgent(profile.id);
      if (!active) {
        const orbitTask = taskState('orbit-gather-all');
        const holdover = this.handoffHoldoverByAgent.get(profile.id);
        const holdoverActive = holdover && this.elapsedMs <= holdover.untilMs;

        agent.currentTaskId = orbitTask?.status === 'active' ? 'orbit-gather-all' : null;
        agent.activeTarget = null;
        agent.taskLabel =
          orbitTask?.status === 'active'
            ? 'Syncing build track'
            : holdoverActive
              ? holdover.text
              : 'Standing by';
        agent.interactionState = holdoverActive ? 'completed' : 'idle';

        const standbyPt = this.computeOrbitPosition(
          index,
          this.elapsedMs / 1000,
          standbyCenter,
          orbitTask?.status === 'active'
            ? undefined
            : { base: isMobile ? 38 : 68, step: isMobile ? 20 : 26 },
        );
        if (!this.isPaused) {
          agent.updatePosition(
            {
              x: clamp(standbyPt.x, 24, Math.max(80, this.viewport.width - 48)),
              y: clamp(standbyPt.y, 78, this.viewport.height - (isMobile ? 165 : 86)),
            },
            deltaMs,
            'orbiting',
          );
        }
        return;
      }

      const { def, state } = active;
      const rect = this.resolveRect(def.componentId);
      agent.currentTaskId = def.id;
      agent.activeTarget = def.componentId;
      agent.taskLabel = def.label;

      let targetPt: Point2D = {
        x: rect.x + rect.width * 0.5,
        y: rect.y + rect.height * 0.5,
      };
      let moveMode: 'orbiting' | 'moving' | 'tracking' | 'dragging' = 'tracking';

      if (def.kind === 'orbit_gather') {
        agent.interactionState = 'idle';
        moveMode = 'orbiting';
        targetPt = this.computeOrbitPosition(index, this.elapsedMs / 1000);
      } else if (def.kind === 'build_structure') {
        agent.interactionState = 'drawing';
        targetPt = evaluateRectPerimeterPoint(rect, state.progress);
        selectionBoxes.set(def.componentId, {
          targetId: def.componentId,
          agentId: profile.id,
          color: profile.color,
          agentLabel: profile.shortLabel,
          showHandles: true,
          actionText: state.progress > 0.86 ? def.completionLabel : def.label,
        });
        if (state.progress > 0.25 && state.progress < 0.85) {
          alignmentGuides.push({
            axis: 'x',
            position: rect.x,
            color: profile.color,
            label: 'CONTAINER X',
          });
          alignmentGuides.push({
            axis: 'y',
            position: rect.y,
            color: profile.color,
          });
        }
      } else if (def.kind === 'type_content') {
        agent.interactionState = 'typing';
        if (activeTypingCaretKey && this.caretKey === activeTypingCaretKey && this.caretAnchor) {
          targetPt = {
            x: this.caretAnchor.x + 8,
            y: this.caretAnchor.y + 8,
          };
        } else {
          const textX = def.componentId.startsWith('project-')
            ? rect.x + rect.width * 0.38
            : rect.x + 48;
          targetPt = {
            x: textX + state.progress * Math.min(220, rect.width * 0.42),
            y: rect.y + 52 + state.progress * Math.min(120, rect.height * 0.45),
          };
        }
      } else if (def.kind === 'apply_styling') {
        agent.interactionState = 'styling';
        const evalStyle = evaluateStylingState({
          targetId: def.componentId,
          rect,
          progress: state.progress,
        });
        targetPt = evalStyle.cursorPoint;
        if (state.progress < 0.92) {
          selectionBoxes.set(def.componentId, {
            targetId: def.componentId,
            agentId: profile.id,
            color: profile.color,
            agentLabel: profile.shortLabel,
            showHandles: false,
            actionText: def.label,
          });
        }
      } else if (def.kind === 'build_component') {
        agent.interactionState = 'building';
        if (def.componentId === 'hero-frame') {
          const coreRect = this.resolveRect('hero-orbit-core');
          if (state.progress < 0.72) {
            targetPt = evaluateHeroCoreDrawingPoint(coreRect, state.progress / 0.72);
          } else {
            const ctaRect = this.resolveRect('hero-cta');
            targetPt = evaluateLinePoint(
              { x: ctaRect.x + 28, y: ctaRect.y + ctaRect.height * 0.5 },
              { x: ctaRect.x + Math.min(240, ctaRect.width - 28), y: ctaRect.y + ctaRect.height * 0.5 },
              (state.progress - 0.72) / 0.28,
            );
          }
        } else if (def.componentId.startsWith('project-')) {
          if (state.progress < 0.62) {
            // Left artwork zone inside the project card
            const artBox: RectBox = {
              x: rect.x + 24,
              y: rect.y + 24,
              width: Math.max(120, rect.width * 0.3),
              height: Math.max(90, rect.height - 48),
            };
            targetPt = evaluateHeroCoreDrawingPoint(artBox, state.progress / 0.62);
          } else {
            // Action button zone inside middle column
            targetPt = {
              x: rect.x + rect.width * 0.44,
              y: rect.y + Math.max(48, rect.height - 46),
            };
          }
        } else {
          targetPt = evaluateLinePoint(
            { x: rect.x + 42, y: rect.y + 42 },
            { x: rect.x + rect.width - 48, y: rect.y + rect.height - 42 },
            state.progress,
          );
        }
      } else if (def.kind === 'inspect_component') {
        agent.interactionState = 'inspecting';
        const evalInspect = evaluateInspectionState({
          targetId: def.componentId,
          rect,
          progress: state.progress,
        });
        targetPt = evalInspect.cursorPoint;
        agent.taskLabel = evalInspect.visual.checkpointLabel;
        selectionBoxes.set(def.componentId, {
          targetId: def.componentId,
          agentId: profile.id,
          color: evalInspect.visual.isApprovedFlash ? '#22C55E' : profile.color,
          agentLabel: profile.shortLabel,
          showHandles: false,
          actionText: evalInspect.visual.checkpointLabel,
        });
      }

      if (!this.isPaused) {
        agent.updatePosition(
          {
            x: clamp(targetPt.x, 18, this.viewport.width - 42),
            y: clamp(targetPt.y, 70, this.viewport.height - 64),
          },
          deltaMs,
          moveMode,
        );
      }
    });

    return {
      elapsedMs: this.elapsedMs,
      totalEstimatedMs: this.totalEstimatedMs,
      progress: this.isComplete ? 1 : this.taskManager.getOverallProgress(),
      phase: this.taskManager.getCurrentPhase(),
      activeComponentId,
      isPaused: this.isPaused,
      isComplete: this.isComplete,
      agents: AGENT_PROFILES.map((p) => this.agents.get(p.id)!.toView()),
      componentStates: this.taskManager.getConstructionRegistry().snapshot(),
      fieldTyping,
      stylingStates,
      inspectionStates,
      selectionBoxes,
      alignmentGuides,
    };
  }

  private getStandbyOrbitCenter(): Point2D {
    const isRectInView = (r?: RectBox) =>
      Boolean(r && r.y + r.height > 90 && r.y < this.viewport.height - 90);

    if (this.isComplete) {
      const contactOrbit = this.domRects['contact-orbit'];
      if (isRectInView(contactOrbit)) {
        return {
          x: contactOrbit!.x + contactOrbit!.width * 0.5,
          y: contactOrbit!.y + contactOrbit!.height * 0.5,
        };
      }
    }
    const heroOrbit = this.domRects['hero-orbit-core'];
    if (isRectInView(heroOrbit)) {
      return {
        x: heroOrbit!.x + heroOrbit!.width * 0.5,
        y: heroOrbit!.y + heroOrbit!.height * 0.5,
      };
    }
    // Keep standby agents gracefully spaced in upper-right viewport margin without clipping labels
    return {
      x: this.viewport.width < 640 ? this.viewport.width * 0.72 : Math.max(360, this.viewport.width - 280),
      y: this.viewport.width < 640 ? 155 : 195,
    };
  }
}
