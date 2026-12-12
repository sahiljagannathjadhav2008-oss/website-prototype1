import { moveAlongCurvedPath, smoothFollow } from './movementEngine';
import type {
  AgentProfile,
  AgentRuntimeView,
  InteractionState,
  MovementState,
  Point2D,
  TargetId,
} from './types';

export class Agent {
  public readonly profile: AgentProfile;
  public position: Point2D;
  public targetPosition: Point2D;
  public velocityAngleRad = 0;
  public movementState: MovementState = 'idle';
  public interactionState: InteractionState = 'idle';
  public currentTaskId: string | null = null;
  public taskLabel = 'Standing by';
  public activeTarget: TargetId | null = null;
  public clickRippleProgress = 0;
  public completionFlashProgress = 0;
  public visible = true;

  private travelStartPos: Point2D;
  private travelElapsedMs = 0;
  private travelDurationMs = 420;
  private isTravelingToTarget = false;
  private curvatureSign = 1;

  constructor(profile: AgentProfile, initialPos: Point2D, index: number) {
    this.profile = profile;
    this.position = { ...initialPos };
    this.targetPosition = { ...initialPos };
    this.travelStartPos = { ...initialPos };
    this.curvatureSign = index % 2 === 0 ? 1 : -1;
  }

  public reset(initialPos: Point2D): void {
    this.position = { ...initialPos };
    this.targetPosition = { ...initialPos };
    this.travelStartPos = { ...initialPos };
    this.velocityAngleRad = 0;
    this.movementState = 'idle';
    this.interactionState = 'idle';
    this.currentTaskId = null;
    this.taskLabel = 'Standing by';
    this.activeTarget = null;
    this.clickRippleProgress = 0;
    this.completionFlashProgress = 0;
    this.isTravelingToTarget = false;
  }

  public beginTravel(destination: Point2D, durationMs = 420): void {
    this.travelStartPos = { ...this.position };
    this.targetPosition = { ...destination };
    this.travelElapsedMs = 0;
    this.travelDurationMs = Math.max(180, durationMs);
    this.isTravelingToTarget = true;
    this.movementState = 'moving';
  }

  public triggerClick(): void {
    this.clickRippleProgress = 0.01;
  }

  public triggerCompletionFlash(): void {
    this.completionFlashProgress = 0.01;
  }

  public stepEffects(deltaMs: number): void {
    if (this.clickRippleProgress > 0) {
      this.clickRippleProgress += deltaMs / 460;
      if (this.clickRippleProgress >= 1) this.clickRippleProgress = 0;
    }
    if (this.completionFlashProgress > 0) {
      this.completionFlashProgress += deltaMs / 700;
      if (this.completionFlashProgress >= 1) this.completionFlashProgress = 0;
    }
  }

  public updatePosition(
    desiredTarget: Point2D,
    deltaMs: number,
    mode: MovementState,
  ): void {
    const prevX = this.position.x;
    const prevY = this.position.y;
    this.movementState = mode;

    if (mode === 'orbiting') {
      // Blend smoothly onto exact orbital coordinates, then track seamlessly
      const dist = Math.hypot(desiredTarget.x - this.position.x, desiredTarget.y - this.position.y);
      if (dist > 6) {
        this.position = smoothFollow(this.position, desiredTarget, deltaMs, 10);
      } else {
        this.position = { ...desiredTarget };
      }
    } else if (this.isTravelingToTarget) {
      this.travelElapsedMs += deltaMs;
      const t = Math.min(1, this.travelElapsedMs / this.travelDurationMs);
      this.position = moveAlongCurvedPath(
        this.travelStartPos,
        desiredTarget,
        t,
        this.curvatureSign,
      );
      if (t >= 1) {
        this.isTravelingToTarget = false;
      }
    } else {
      const responsiveness = mode === 'dragging' || mode === 'tracking' ? 22 : 13;
      this.position = smoothFollow(this.position, desiredTarget, deltaMs, responsiveness);
    }

    const dx = this.position.x - prevX;
    const dy = this.position.y - prevY;
    if (Math.hypot(dx, dy) > 0.35) {
      this.velocityAngleRad = Math.atan2(dy, dx);
    }
  }

  public toView(): AgentRuntimeView {
    return {
      id: this.profile.id,
      name: this.profile.name,
      shortLabel: this.profile.shortLabel,
      role: this.profile.role,
      color: this.profile.color,
      glowColor: this.profile.glowColor,
      position: { ...this.position },
      velocityAngleRad: this.velocityAngleRad,
      movementState: this.movementState,
      interactionState: this.interactionState,
      currentTaskId: this.currentTaskId,
      taskLabel: this.taskLabel,
      activeTarget: this.activeTarget,
      clickRippleProgress: this.clickRippleProgress,
      completionFlashProgress: this.completionFlashProgress,
      visible: this.visible,
    };
  }
}
