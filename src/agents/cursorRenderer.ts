import type { AgentRuntimeView, Point2D } from './types';

export type TrailHistoryMap = Record<string, Point2D[]>;

/**
 * Renders smooth tapered cubic-smoothed trails and click ripples on a fullscreen 2D canvas.
 */
export function renderCursorCanvas(options: {
  canvas: HTMLCanvasElement;
  agents: AgentRuntimeView[];
  trails: TrailHistoryMap;
  isComplete: boolean;
  isPaused: boolean;
  reducedMotion: boolean;
}): void {
  const { canvas, agents, trails, isComplete, isPaused, reducedMotion } = options;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, vw, vh);

  if (reducedMotion) return;

  for (const agent of agents) {
    if (!agent.visible) continue;

    if (!isPaused) {
      const hist = trails[agent.id] || [];
      hist.push({ x: agent.position.x, y: agent.position.y });
      const maxPoints = agent.interactionState === 'drawing' ? 22 : 14;
      while (hist.length > maxPoints) hist.shift();
      trails[agent.id] = hist;
    }

    const pts = trails[agent.id];
    if (pts && pts.length >= 3) {
      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1];
        const p1 = pts[i];
        const ratio = i / pts.length;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.strokeStyle = agent.color;
        ctx.globalAlpha = ratio * (isComplete ? 0.16 : agent.interactionState === 'drawing' ? 0.55 : 0.3);
        ctx.lineWidth = ratio * (agent.interactionState === 'drawing' ? 2.4 : 1.7);
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // Realistic click ripple wave when clicking / snapping
    if (agent.clickRippleProgress > 0 && agent.clickRippleProgress < 1) {
      const r = 4 + agent.clickRippleProgress * 22;
      ctx.beginPath();
      ctx.arc(agent.position.x, agent.position.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = agent.color;
      ctx.globalAlpha = (1 - agent.clickRippleProgress) * 0.65;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Subtle completion verification pulse
    if (agent.completionFlashProgress > 0 && agent.completionFlashProgress < 1) {
      const r = 6 + agent.completionFlashProgress * 28;
      ctx.beginPath();
      ctx.arc(agent.position.x, agent.position.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#22C55E';
      ctx.globalAlpha = (1 - agent.completionFlashProgress) * 0.45;
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
}
