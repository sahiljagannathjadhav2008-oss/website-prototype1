import React from 'react';
import { FastForward, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { OrchestratorUIState } from '../agents/useAgentOrchestrator';

interface PlaybackDockProps {
  uiState: OrchestratorUIState;
  onTogglePause: () => void;
  onReplay: () => void;
  onSkip: () => void;
  onToggleSound: () => void;
}

export const PlaybackDock: React.FC<PlaybackDockProps> = ({
  uiState,
  onTogglePause,
  onReplay,
  onSkip,
  onToggleSound,
}) => {
  const pct = Math.round(uiState.progress * 100);

  return (
    <aside
      aria-label="Agent build playback controls"
      className="fixed bottom-3 right-3 z-40 flex items-center gap-1 border border-zinc-800 bg-[#0B0B0E]/95 p-1 shadow-2xl backdrop-blur-md"
    >
      <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 font-mono text-[11px] text-zinc-400 tabular-nums whitespace-nowrap">
        <span>{uiState.isComplete ? 'Build Ready' : `Building ${pct}%`}</span>
      </div>

      {!uiState.isComplete && !uiState.reducedMotion && (
        <>
          <button
            type="button"
            onClick={onTogglePause}
            aria-label={uiState.isPaused ? 'Resume agent build' : 'Pause agent build'}
            className="flex h-8 items-center gap-1.5 px-2.5 font-mono text-[11px] text-zinc-200 transition-colors hover:bg-zinc-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {uiState.isPaused ? <Play className="h-3.5 w-3.5 text-emerald-400" /> : <Pause className="h-3.5 w-3.5 text-orange-400" />}
            <span>{uiState.isPaused ? 'Resume' : 'Pause'}</span>
          </button>

          <button
            type="button"
            onClick={onSkip}
            aria-label="Skip build animation"
            className="flex h-8 items-center gap-1.5 px-2.5 font-mono text-[11px] text-zinc-300 transition-colors hover:bg-zinc-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FastForward className="h-3.5 w-3.5" />
            <span>Skip</span>
          </button>
        </>
      )}

      {uiState.isComplete && (
        <button
          type="button"
          onClick={onTogglePause}
          aria-label={uiState.isPaused ? 'Resume ambient agents' : 'Pause ambient agents'}
          className="flex h-8 items-center gap-1.5 px-2.5 font-mono text-[11px] text-zinc-300 transition-colors hover:bg-zinc-800 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {uiState.isPaused ? <Play className="h-3.5 w-3.5 text-emerald-400" /> : <Pause className="h-3.5 w-3.5 text-orange-400" />}
          <span>{uiState.isPaused ? 'Resume' : 'Pause'}</span>
        </button>
      )}

      <button
        type="button"
        onClick={onReplay}
        aria-label="Replay build sequence"
        className="flex h-8 items-center gap-1.5 px-2.5 font-mono text-[11px] text-zinc-200 transition-colors hover:bg-zinc-800 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <RotateCcw className="h-3.5 w-3.5 text-red-400" />
        <span>Replay</span>
      </button>

      <button
        type="button"
        onClick={onToggleSound}
        aria-label={uiState.soundEnabled ? 'Mute sound effects' : 'Enable subtle sound effects'}
        aria-pressed={uiState.soundEnabled}
        className="flex h-8 items-center gap-1.5 px-2.5 font-mono text-[11px] text-zinc-300 transition-colors hover:bg-zinc-800 whitespace-nowrap shrink-0 cursor-pointer"
      >
        {uiState.soundEnabled ? (
          <Volume2 className="h-3.5 w-3.5 text-orange-400" />
        ) : (
          <VolumeX className="h-3.5 w-3.5 text-zinc-500" />
        )}
        <span className="hidden sm:inline">{uiState.soundEnabled ? 'Sound On' : 'Sound Off'}</span>
      </button>
    </aside>
  );
};
