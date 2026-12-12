export type AgentId = 'structure' | 'typographer' | 'visual' | 'developer' | 'inspector';

export type BuildPhase =
  | 'orbit-intro'
  | 'hero'
  | 'about'
  | 'stats'
  | 'work'
  | 'stack'
  | 'philosophy'
  | 'contact'
  | 'complete';

export type ConstructionStage =
  | 'hidden'
  | 'structure-building'
  | 'structure-complete'
  | 'typing'
  | 'typography-complete'
  | 'styling'
  | 'styling-complete'
  | 'component-building'
  | 'component-complete'
  | 'inspecting'
  | 'approved';

export type MovementState = 'idle' | 'orbiting' | 'moving' | 'tracking' | 'dragging';

export type InteractionState =
  | 'idle'
  | 'hovering'
  | 'clicking'
  | 'dragging'
  | 'drawing'
  | 'typing'
  | 'styling'
  | 'building'
  | 'inspecting'
  | 'completed';

export type TaskKind =
  | 'orbit_gather'
  | 'build_structure'
  | 'type_content'
  | 'apply_styling'
  | 'build_component'
  | 'inspect_component';

export type TargetId =
  | 'hero-orbit-core'
  | 'hero-frame'
  | 'hero-kicker'
  | 'hero-headline'
  | 'hero-cta'
  | 'hero-artwork'
  | 'hero-stats'
  | 'hero-marquee'
  | 'about-section'
  | 'about-headline'
  | 'about-cards'
  | 'stats-section'
  | 'projects-header'
  | 'projects-list'
  | 'project-0'
  | 'project-1'
  | 'project-2'
  | 'stack-section'
  | 'philosophy-section'
  | 'contact-panel'
  | 'contact-orbit'
  | 'footer-wordmark';

export type TextFieldKey =
  | 'kicker'
  | 'title'
  | 'description'
  | 'meta'
  | 'button'
  | 'metric'
  | 'extra';

export interface TypingSegmentSpec {
  field: TextFieldKey;
  text: string;
  weight: number;
  caretSelector?: string;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface RectBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface AgentProfile {
  id: AgentId;
  name: string;
  shortLabel: string;
  role: string;
  color: string;
  glowColor: string;
  orbitTrackIndex: number;
  orbitRadiusFactor: number;
  orbitPhaseRad: number;
  orbitSpeedRadPerSec: number;
}

export interface TaskDefinition {
  id: string;
  phase: BuildPhase;
  agentId: AgentId;
  targetId: TargetId;
  componentId: TargetId;
  kind: TaskKind;
  label: string;
  completionLabel: string;
  dependsOn: string[];
  durationMs: number;
  priority: number;
  typingSegments?: TypingSegmentSpec[];
}

export interface TaskRuntimeState {
  id: string;
  status: 'pending' | 'active' | 'done';
  startedAtMs: number | null;
  completedAtMs: number | null;
  progress: number;
}

export interface StylingVisualState {
  targetId: TargetId;
  progress: number;
  surfaceFillOpacity: number;
  accentColorProgress: number;
  gradientProgress: number;
  borderEmphasisProgress: number;
  highlightZone: 'surface' | 'accent' | 'heading' | 'complete';
}

export interface InspectionVisualState {
  targetId: TargetId;
  progress: number;
  checkpointLabel: string;
  checkpointIndex: number;
  totalCheckpoints: number;
  isApprovedFlash: boolean;
}

export interface ComponentBuildState {
  id: TargetId;
  stage: ConstructionStage;
  structureProgress: number;
  typingProgress: number;
  styleProgress: number;
  componentProgress: number;
  inspectionProgress: number;
  activeAgentId: AgentId | null;
  handoffMessage: string;
}

export interface DragVisualState {
  targetId: TargetId;
  agentId: AgentId;
  offsetX: number;
  offsetY: number;
  isDragging: boolean;
  showGuides: boolean;
  snapped: boolean;
}

export interface AlignmentGuide {
  axis: 'x' | 'y';
  position: number;
  color: string;
  label?: string;
}

export interface SelectionBoxState {
  targetId: TargetId;
  agentId: AgentId;
  color: string;
  agentLabel: string;
  showHandles: boolean;
  actionText: string;
}

export interface TypingRuntimeState {
  targetId: TargetId;
  fullText: string;
  visibleText: string;
  charIndex: number;
  isTyping: boolean;
  isComplete: boolean;
  caretVisible: boolean;
  highlightActive: boolean;
}

export interface AgentRuntimeView {
  id: AgentId;
  name: string;
  shortLabel: string;
  role: string;
  color: string;
  glowColor: string;
  position: Point2D;
  velocityAngleRad: number;
  movementState: MovementState;
  interactionState: InteractionState;
  currentTaskId: string | null;
  taskLabel: string;
  activeTarget: TargetId | null;
  clickRippleProgress: number;
  completionFlashProgress: number;
  visible: boolean;
}

export interface OrchestratorSnapshot {
  elapsedMs: number;
  totalEstimatedMs: number;
  progress: number;
  phase: BuildPhase;
  activeComponentId: TargetId | null;
  isPaused: boolean;
  isComplete: boolean;
  agents: AgentRuntimeView[];
  componentStates: Map<TargetId, ComponentBuildState>;
  fieldTyping: Map<string, TypingRuntimeState>;
  stylingStates: Map<TargetId, StylingVisualState>;
  inspectionStates: Map<TargetId, InspectionVisualState>;
  selectionBoxes: Map<TargetId, SelectionBoxState>;
  alignmentGuides: AlignmentGuide[];
}
