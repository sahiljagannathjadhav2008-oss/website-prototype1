import type { AgentId, ComponentBuildState, ConstructionStage, TargetId } from './types';

export const ORDERED_CONSTRUCTION_STAGES: ConstructionStage[] = [
  'hidden',
  'structure-building',
  'structure-complete',
  'typing',
  'typography-complete',
  'styling',
  'styling-complete',
  'component-building',
  'component-complete',
  'inspecting',
  'approved',
];

export const CONSTRUCTIBLE_COMPONENTS: TargetId[] = [
  'hero-frame',
  'about-section',
  'stats-section',
  'projects-header',
  'project-0',
  'project-1',
  'project-2',
  'stack-section',
  'philosophy-section',
  'contact-panel',
  'footer-wordmark',
];

export function stageRank(stage: ConstructionStage): number {
  return ORDERED_CONSTRUCTION_STAGES.indexOf(stage);
}

export function isStageAtLeast(
  current: ConstructionStage | undefined,
  required: ConstructionStage,
): boolean {
  if (!current) return false;
  return stageRank(current) >= stageRank(required);
}

export function createInitialComponentState(id: TargetId): ComponentBuildState {
  return {
    id,
    stage: 'hidden',
    structureProgress: 0,
    typingProgress: 0,
    styleProgress: 0,
    componentProgress: 0,
    inspectionProgress: 0,
    activeAgentId: null,
    handoffMessage: '',
  };
}

export function createApprovedComponentState(id: TargetId): ComponentBuildState {
  return {
    id,
    stage: 'approved',
    structureProgress: 1,
    typingProgress: 1,
    styleProgress: 1,
    componentProgress: 1,
    inspectionProgress: 1,
    activeAgentId: null,
    handoffMessage: 'Component approved',
  };
}

export class ConstructionStateRegistry {
  private states: Map<TargetId, ComponentBuildState> = new Map();

  constructor(ids: TargetId[] = CONSTRUCTIBLE_COMPONENTS) {
    this.reset(ids);
  }

  public reset(ids: TargetId[] = CONSTRUCTIBLE_COMPONENTS): void {
    this.states.clear();
    for (const id of ids) {
      this.states.set(id, createInitialComponentState(id));
    }
  }

  public approveAll(ids: TargetId[] = CONSTRUCTIBLE_COMPONENTS): void {
    for (const id of ids) {
      this.states.set(id, createApprovedComponentState(id));
    }
  }

  public get(id: TargetId): ComponentBuildState {
    return this.states.get(id) ?? createInitialComponentState(id);
  }

  public setStageProgress(options: {
    id: TargetId;
    stage: ConstructionStage;
    progress: number;
    activeAgentId: AgentId | null;
    handoffMessage: string;
  }): void {
    const current = this.get(options.id);
    // Prevent premature regressions except via explicit reset
    if (stageRank(options.stage) < stageRank(current.stage)) {
      return;
    }

    const next: ComponentBuildState = {
      ...current,
      stage: options.stage,
      activeAgentId: options.activeAgentId,
      handoffMessage: options.handoffMessage,
    };

    if (options.stage === 'structure-building') {
      next.structureProgress = options.progress;
    } else if (options.stage === 'structure-complete') {
      next.structureProgress = 1;
    } else if (options.stage === 'typing') {
      next.structureProgress = 1;
      next.typingProgress = options.progress;
    } else if (options.stage === 'typography-complete') {
      next.structureProgress = 1;
      next.typingProgress = 1;
    } else if (options.stage === 'styling') {
      next.structureProgress = 1;
      next.typingProgress = 1;
      next.styleProgress = options.progress;
    } else if (options.stage === 'styling-complete') {
      next.structureProgress = 1;
      next.typingProgress = 1;
      next.styleProgress = 1;
    } else if (options.stage === 'component-building') {
      next.structureProgress = 1;
      next.typingProgress = 1;
      next.styleProgress = 1;
      next.componentProgress = options.progress;
    } else if (options.stage === 'component-complete') {
      next.structureProgress = 1;
      next.typingProgress = 1;
      next.styleProgress = 1;
      next.componentProgress = 1;
    } else if (options.stage === 'inspecting') {
      next.structureProgress = 1;
      next.typingProgress = 1;
      next.styleProgress = 1;
      next.componentProgress = 1;
      next.inspectionProgress = options.progress;
    } else if (options.stage === 'approved') {
      next.structureProgress = 1;
      next.typingProgress = 1;
      next.styleProgress = 1;
      next.componentProgress = 1;
      next.inspectionProgress = 1;
      next.activeAgentId = null;
    }

    this.states.set(options.id, next);
  }

  public snapshot(): Map<TargetId, ComponentBuildState> {
    const copy = new Map<TargetId, ComponentBuildState>();
    for (const [k, v] of this.states.entries()) {
      copy.set(k, { ...v });
    }
    return copy;
  }
}
