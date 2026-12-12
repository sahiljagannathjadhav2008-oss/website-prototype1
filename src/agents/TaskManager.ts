import { CHOREOGRAPHY_TASKS } from './choreography';
import { ConstructionStateRegistry } from './constructionState';
import type { AgentId, BuildPhase, ConstructionStage, TargetId, TaskDefinition, TaskRuntimeState } from './types';

export interface TaskLifecycleCallbacks {
  onTaskStart?: (task: TaskDefinition) => void;
  onTaskComplete?: (task: TaskDefinition) => void;
}

export class TaskManager {
  private definitions: TaskDefinition[];
  private states: Map<string, TaskRuntimeState> = new Map();
  private completedOrder: string[] = [];
  private constructionRegistry: ConstructionStateRegistry;
  private callbacks: TaskLifecycleCallbacks;

  constructor(
    tasks: TaskDefinition[] = CHOREOGRAPHY_TASKS,
    callbacks: TaskLifecycleCallbacks = {},
  ) {
    this.definitions = tasks;
    this.callbacks = callbacks;
    this.constructionRegistry = new ConstructionStateRegistry();
    this.reset();
  }

  public setCallbacks(callbacks: TaskLifecycleCallbacks): void {
    this.callbacks = callbacks;
  }

  public reset(): void {
    this.states.clear();
    this.completedOrder = [];
    this.constructionRegistry.reset();
    for (const task of this.definitions) {
      this.states.set(task.id, {
        id: task.id,
        status: 'pending',
        startedAtMs: null,
        completedAtMs: null,
        progress: 0,
      });
    }
  }

  public completeAll(atMs: number): void {
    for (const task of this.definitions) {
      this.states.set(task.id, {
        id: task.id,
        status: 'done',
        startedAtMs: 0,
        completedAtMs: atMs,
        progress: 1,
      });
    }
    this.constructionRegistry.approveAll();
  }

  public isAllComplete(): boolean {
    for (const state of this.states.values()) {
      if (state.status !== 'done') return false;
    }
    return true;
  }

  public getTaskState(taskId: string): TaskRuntimeState | undefined {
    return this.states.get(taskId);
  }

  public getDefinition(taskId: string): TaskDefinition | undefined {
    return this.definitions.find((t) => t.id === taskId);
  }

  public getConstructionRegistry(): ConstructionStateRegistry {
    return this.constructionRegistry;
  }

  public getActiveTasks(): { def: TaskDefinition; state: TaskRuntimeState }[] {
    const active: { def: TaskDefinition; state: TaskRuntimeState }[] = [];
    for (const def of this.definitions) {
      const state = this.states.get(def.id);
      if (state && state.status === 'active') {
        active.push({ def, state });
      }
    }
    return active;
  }

  public getActiveTaskForAgent(
    agentId: AgentId,
  ): { def: TaskDefinition; state: TaskRuntimeState } | null {
    for (const def of this.definitions) {
      if (def.agentId !== agentId) continue;
      const state = this.states.get(def.id);
      if (state && state.status === 'active') {
        return { def, state };
      }
    }
    return null;
  }

  public getActiveTaskForComponent(
    componentId: TargetId,
  ): { def: TaskDefinition; state: TaskRuntimeState } | null {
    for (const def of this.definitions) {
      if (def.componentId !== componentId) continue;
      const state = this.states.get(def.id);
      if (state && state.status === 'active') {
        return { def, state };
      }
    }
    return null;
  }

  private mapTaskActiveStage(task: TaskDefinition): ConstructionStage {
    switch (task.kind) {
      case 'build_structure':
        return 'structure-building';
      case 'type_content':
        return 'typing';
      case 'apply_styling':
        return 'styling';
      case 'build_component':
        return 'component-building';
      case 'inspect_component':
        return 'inspecting';
      case 'orbit_gather':
      default:
        return 'hidden';
    }
  }

  private mapTaskCompletedStage(task: TaskDefinition): ConstructionStage {
    switch (task.kind) {
      case 'build_structure':
        return 'structure-complete';
      case 'type_content':
        return 'typography-complete';
      case 'apply_styling':
        return 'styling-complete';
      case 'build_component':
        return 'component-complete';
      case 'inspect_component':
        return 'approved';
      case 'orbit_gather':
      default:
        return 'hidden';
    }
  }

  /**
   * Advances task graph using real elapsed time.
   * Strictly enforces dependencies, single active owner per component,
   * and updates component construction lifecycles deterministically.
   */
  public tick(elapsedMs: number): {
    newlyStarted: TaskDefinition[];
    newlyCompleted: TaskDefinition[];
  } {
    const newlyStarted: TaskDefinition[] = [];
    const newlyCompleted: TaskDefinition[] = [];

    // 1. Progress active tasks & complete finished tasks
    for (const def of this.definitions) {
      const state = this.states.get(def.id)!;
      if (state.status !== 'active' || state.startedAtMs === null) continue;
      const localElapsed = Math.max(0, elapsedMs - state.startedAtMs);
      const progress = Math.min(1, localElapsed / Math.max(1, def.durationMs));
      state.progress = progress;

      if (def.kind !== 'orbit_gather') {
        this.constructionRegistry.setStageProgress({
          id: def.componentId,
          stage: this.mapTaskActiveStage(def),
          progress,
          activeAgentId: def.agentId,
          handoffMessage: def.label,
        });
      }

      if (progress >= 1) {
        state.status = 'done';
        state.completedAtMs = elapsedMs;
        this.completedOrder.push(def.id);
        newlyCompleted.push(def);

        if (def.kind !== 'orbit_gather') {
          this.constructionRegistry.setStageProgress({
            id: def.componentId,
            stage: this.mapTaskCompletedStage(def),
            progress: 1,
            activeAgentId: null,
            handoffMessage: def.completionLabel,
          });
        }

        this.callbacks.onTaskComplete?.(def);
      }
    }

    // 2. Collect busy agents and locked components
    const busyAgents = new Set<AgentId>();
    const lockedComponents = new Set<TargetId>();
    for (const def of this.definitions) {
      const state = this.states.get(def.id)!;
      if (state.status === 'active') {
        busyAgents.add(def.agentId);
        lockedComponents.add(def.componentId);
      }
    }

    // 3. Start eligible pending tasks sorted by priority
    const eligible = this.definitions
      .filter((def) => {
        const state = this.states.get(def.id)!;
        if (state.status !== 'pending') return false;
        if (busyAgents.has(def.agentId)) return false;
        if (lockedComponents.has(def.componentId)) return false;
        return def.dependsOn.every((depId) => this.states.get(depId)?.status === 'done');
      })
      .sort((a, b) => b.priority - a.priority);

    for (const def of eligible) {
      if (busyAgents.has(def.agentId) || lockedComponents.has(def.componentId)) continue;
      const state = this.states.get(def.id)!;
      state.status = 'active';
      state.startedAtMs = elapsedMs;
      state.progress = 0;
      busyAgents.add(def.agentId);
      lockedComponents.add(def.componentId);
      newlyStarted.push(def);

      if (def.kind !== 'orbit_gather') {
        this.constructionRegistry.setStageProgress({
          id: def.componentId,
          stage: this.mapTaskActiveStage(def),
          progress: 0,
          activeAgentId: def.agentId,
          handoffMessage: def.label,
        });
      }

      this.callbacks.onTaskStart?.(def);
    }

    return { newlyStarted, newlyCompleted };
  }

  public getCurrentPhase(): BuildPhase {
    if (this.isAllComplete()) return 'complete';
    const active = this.getActiveTasks();
    if (active.length > 0) {
      return active[0].def.phase;
    }
    for (const def of this.definitions) {
      if (this.states.get(def.id)?.status === 'pending') {
        return def.phase;
      }
    }
    return 'complete';
  }

  public getActiveComponentId(): TargetId | null {
    const active = this.getActiveTasks();
    if (active.length > 0) {
      return active[0].def.componentId;
    }
    return null;
  }

  public getOverallProgress(): number {
    if (this.definitions.length === 0) return 1;
    let sum = 0;
    for (const def of this.definitions) {
      const state = this.states.get(def.id)!;
      sum += state.status === 'done' ? 1 : state.progress;
    }
    return Math.min(1, sum / this.definitions.length);
  }

  public getCompletedOrder(): string[] {
    return [...this.completedOrder];
  }
}
