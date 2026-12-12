import React from 'react';
import { Check, MousePointer, Paintbrush, PenTool, Type, Wrench } from 'lucide-react';
import type { AgentId, InteractionState } from '../agents/types';
import type { OrchestratorUIState } from '../agents/useAgentOrchestrator';

interface AgentCursorLayerProps {
  uiState: OrchestratorUIState;
  registerCursorRef: (id: AgentId) => (el: HTMLDivElement | null) => void;
  trailCanvasRef: React.RefObject<HTMLCanvasElement | null>;
}

const StateBadgeIcon: React.FC<{ state: InteractionState; color: string }> = ({
  state,
  color,
}) => {
  if (state === 'drawing') return <PenTool className="h-2.5 w-2.5" style={{ color }} />;
  if (state === 'typing') return <Type className="h-2.5 w-2.5" style={{ color }} />;
  if (state === 'styling') return <Paintbrush className="h-2.5 w-2.5" style={{ color }} />;
  if (state === 'building') return <Wrench className="h-2.5 w-2.5" style={{ color }} />;
  if (state === 'completed' || state === 'inspecting') {
    return <Check className="h-2.5 w-2.5" style={{ color }} />;
  }
  if (state === 'hovering' || state === 'clicking') {
    return <MousePointer className="h-2.5 w-2.5" style={{ color }} />;
  }
  return null;
};

export const AgentCursorLayer: React.FC<AgentCursorLayerProps> = ({
  uiState,
  registerCursorRef,
  trailCanvasRef,
}) => {
  return (
    <>
      {/* Live Alignment Guides during structural container creation */}
      {!uiState.isComplete && uiState.alignmentGuides.length > 0 && (
        <div
          aria-hidden="true"
          data-testid="alignment-guides"
          className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
        >
          {uiState.alignmentGuides.map((guide, idx) =>
            guide.axis === 'x' ? (
              <div
                key={`x-${idx}`}
                className="absolute inset-y-0 w-px opacity-55"
                style={{
                  left: `${guide.position}px`,
                  backgroundImage: `repeating-linear-gradient(to bottom, ${guide.color} 0px, ${guide.color} 4px, transparent 4px, transparent 8px)`,
                }}
              />
            ) : (
              <div
                key={`y-${idx}`}
                className="absolute inset-x-0 h-px opacity-55"
                style={{
                  top: `${guide.position}px`,
                  backgroundImage: `repeating-linear-gradient(to right, ${guide.color} 0px, ${guide.color} 4px, transparent 4px, transparent 8px)`,
                }}
              />
            ),
          )}
        </div>
      )}

      {/* Tapered curved cursor trails & click ripples */}
      <canvas
        ref={trailCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 h-full w-full"
      />

      {/* Collaborative Tool Pointer Cursors */}
      <div
        aria-hidden="true"
        data-testid="agent-cursors-layer"
        className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      >
        {uiState.agentsMeta.map((agent) => {
          const isClicking = agent.interactionState === 'clicking';
          const isWorking =
            agent.interactionState !== 'idle' && agent.interactionState !== 'completed';

          return (
            <div
              key={agent.id}
              ref={registerCursorRef(agent.id)}
              data-agent-cursor={agent.id}
              data-agent-state={agent.interactionState}
              className="absolute left-0 top-0 will-change-transform transition-opacity duration-300"
              style={{
                opacity: agent.visible && !uiState.reducedMotion ? 1 : 0,
                transform: 'translate3d(-120px, -120px, 0)',
              }}
            >
              <div
                className="relative transition-transform duration-100"
                style={{
                  transform: isClicking ? 'scale(0.88)' : isWorking ? 'scale(1.04)' : 'scale(1)',
                }}
              >
                {/* Crisp ambient glow behind pointer */}
                <div
                  className="pointer-events-none absolute -left-3 -top-3 h-8 w-8 rounded-full blur-md"
                  style={{ backgroundColor: agent.glowColor }}
                />

                {/* Precision collaborative tool pointer SVG */}
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="relative drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
                >
                  <path
                    d="M4.5 3.5L19.5 10.6L12.6 13.1L10.1 20L4.5 3.5Z"
                    fill={agent.color}
                    stroke="#09090B"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M6.2 5.4L16.8 10.5L11.7 12.3L9.9 17.4L6.2 5.4Z"
                    fill="white"
                    fillOpacity="0.18"
                  />
                </svg>

                {/* Compact tool tag with specialized role + live handoff activity */}
                <div
                  data-cursor-label="true"
                  className="ml-4 -mt-1.5 flex items-center gap-1.5 border px-1.5 py-0.5 sm:px-2 shadow-xl backdrop-blur-md transition-transform duration-150"
                  style={{
                    backgroundColor: 'rgba(10, 10, 14, 0.92)',
                    borderColor: `${agent.color}88`,
                    boxShadow: `0 4px 16px -2px ${agent.glowColor}`,
                  }}
                >
                  <StateBadgeIcon state={agent.interactionState} color={agent.color} />
                  <span
                    className="font-mono text-[9px] sm:text-[10px] font-semibold tracking-wider whitespace-nowrap"
                    style={{ color: agent.color }}
                  >
                    {agent.shortLabel}
                  </span>
                  {!uiState.isComplete && agent.taskLabel !== 'Standing by' && (
                    <>
                      <span className="text-zinc-600">·</span>
                      <span className="font-mono text-[9px] sm:text-[10px] text-zinc-200 whitespace-nowrap max-w-[175px] sm:max-w-none truncate">
                        {agent.taskLabel}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Optional real multiplayer human visitors */}
        {uiState.remoteVisitors.map((visitor) => (
          <div
            key={visitor.sessionId}
            className="absolute left-0 top-0 transition-transform duration-100"
            style={{
              transform: `translate3d(${visitor.position.x * 100}vw, ${visitor.position.y * 100}vh, 0)`,
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M4.5 3.5L19.5 10.6L12.6 13.1L10.1 20L4.5 3.5Z"
                fill={visitor.color}
                stroke="#ffffff"
                strokeWidth="1.4"
              />
            </svg>
            <div
              className="ml-4 -mt-1 border px-2 py-0.5 font-mono text-[10px] text-white whitespace-nowrap"
              style={{ backgroundColor: '#09090b', borderColor: visitor.color }}
            >
              Visitor · {visitor.label}
            </div>
          </div>
        ))}
      </div>
    </>
  );
};
