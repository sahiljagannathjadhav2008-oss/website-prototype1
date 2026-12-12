import { useEffect } from 'react';
import { useAgentOrchestrator } from './agents/useAgentOrchestrator';
import { About } from './components/About';
import { AgentCursorLayer } from './components/AgentCursorLayer';
import { Contact } from './components/Contact';
import { Hero } from './components/Hero';
import { Navigation } from './components/Navigation';
import { Philosophy } from './components/Philosophy';
import { PlaybackDock } from './components/PlaybackDock';
import { Projects } from './components/Projects';
import { Statistics } from './components/Statistics';
import { TechStack } from './components/TechStack';

export default function App() {
  const {
    uiState,
    registerCursorRef,
    trailCanvasRef,
    togglePause,
    replay,
    skip,
    toggleSound,
  } = useAgentOrchestrator();

  useEffect(() => {
    document.body.setAttribute('data-build-phase', uiState.phase);
  }, [uiState.phase]);

  return (
    <div className="relative min-h-screen bg-[#050505] text-zinc-100">
      <Navigation />

      <main>
        <Hero uiState={uiState} />
        <About uiState={uiState} />
        <Statistics uiState={uiState} />
        <Projects uiState={uiState} />
        <TechStack uiState={uiState} />
        <Philosophy uiState={uiState} />
      </main>

      <Contact uiState={uiState} />

      <AgentCursorLayer
        uiState={uiState}
        registerCursorRef={registerCursorRef}
        trailCanvasRef={trailCanvasRef}
      />

      <PlaybackDock
        uiState={uiState}
        onTogglePause={togglePause}
        onReplay={replay}
        onSkip={skip}
        onToggleSound={toggleSound}
      />
    </div>
  );
}
