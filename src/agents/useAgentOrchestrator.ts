import { useCallback, useEffect, useRef, useState } from 'react';
import { AgentManager, type DomRectMap } from './AgentManager';
import { renderCursorCanvas, type TrailHistoryMap } from './cursorRenderer';
import {
  isSupabaseRealtimeConfigured,
  SupabaseCursorRoom,
  type RemoteVisitorCursor,
} from './realtime';
import { agentSound } from './sound';
import type {
  AgentId,
  AgentRuntimeView,
  AlignmentGuide,
  BuildPhase,
  ComponentBuildState,
  InspectionVisualState,
  Point2D,
  SelectionBoxState,
  StylingVisualState,
  TargetId,
  TypingRuntimeState,
} from './types';

export interface OrchestratorUIState {
  phase: BuildPhase;
  activeComponentId: TargetId | null;
  progress: number;
  isPaused: boolean;
  isComplete: boolean;
  reducedMotion: boolean;
  soundEnabled: boolean;
  agentsMeta: AgentRuntimeView[];
  componentStates: Map<TargetId, ComponentBuildState>;
  fieldTyping: Map<string, TypingRuntimeState>;
  stylingStates: Map<TargetId, StylingVisualState>;
  inspectionStates: Map<TargetId, InspectionVisualState>;
  selectionBoxes: Map<TargetId, SelectionBoxState>;
  alignmentGuides: AlignmentGuide[];
  remoteVisitors: RemoteVisitorCursor[];
  realtimeActive: boolean;
}

const STORAGE_SKIP_KEY = 'sahil_portfolio_skip_intro';
const STORAGE_SOUND_KEY = 'sahil_portfolio_sound';

function shouldAutoSkipIntro(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1' || params.get('skip') === '1') {
    return true;
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return true;
  }
  return window.localStorage.getItem(STORAGE_SKIP_KEY) === 'true';
}

export function useAgentOrchestrator() {
  const initialReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const initialSkip = shouldAutoSkipIntro();

  const managerRef = useRef<AgentManager | null>(null);
  if (!managerRef.current) {
    managerRef.current = new AgentManager({
      reducedMotion: initialReduced,
      skipImmediately: initialSkip,
      viewport:
        typeof window !== 'undefined'
          ? { width: window.innerWidth, height: window.innerHeight }
          : { width: 1440, height: 900 },
    });
  }

  const cursorRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const trailCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const trailHistoryRef = useRef<TrailHistoryMap>({});
  const lastPhaseRef = useRef<BuildPhase>(managerRef.current.step(0).phase);
  const lastAutoScrolledComponentRef = useRef<TargetId | null>('hero-frame');
  const lastUserScrollMsRef = useRef<number>(0);
  const roomRef = useRef<SupabaseCursorRoom | null>(null);

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(STORAGE_SOUND_KEY) === 'true';
  });

  const [uiState, setUiState] = useState<OrchestratorUIState>(() => {
    const snap = managerRef.current!.step(0);
    return {
      phase: snap.phase,
      activeComponentId: snap.activeComponentId,
      progress: snap.progress,
      isPaused: snap.isPaused,
      isComplete: snap.isComplete,
      reducedMotion: initialReduced,
      soundEnabled: false,
      agentsMeta: snap.agents,
      componentStates: snap.componentStates,
      fieldTyping: snap.fieldTyping,
      stylingStates: snap.stylingStates,
      inspectionStates: snap.inspectionStates,
      selectionBoxes: snap.selectionBoxes,
      alignmentGuides: snap.alignmentGuides,
      remoteVisitors: [],
      realtimeActive: isSupabaseRealtimeConfigured(),
    };
  });

  const reducedMotionRef = useRef(uiState.reducedMotion);
  reducedMotionRef.current = uiState.reducedMotion;

  const registerCursorRef = useCallback((id: AgentId) => {
    return (el: HTMLDivElement | null) => {
      cursorRefs.current[id] = el;
    };
  }, []);

  const measureDom = useCallback((): {
    rects: DomRectMap;
    caretKey: string | null;
    caretPoint: Point2D | null;
  } => {
    if (typeof document === 'undefined') {
      return { rects: {}, caretKey: null, caretPoint: null };
    }
    const rects: DomRectMap = {};
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const elements = document.querySelectorAll<HTMLElement>('[data-agent-target]');

    elements.forEach((el) => {
      const key = el.getAttribute('data-agent-target') as TargetId | null;
      if (!key) return;
      const r = el.getBoundingClientRect();
      const inViewport = r.bottom > 64 && r.top < vh - 40;
      if ((key === 'hero-orbit-core' || key === 'contact-orbit') && !inViewport) {
        return;
      }
      rects[key] = {
        x: Math.max(12, Math.min(vw - 24, r.left)),
        y: Math.max(70, Math.min(vh - 90, r.top)),
        width: Math.max(24, r.width),
        height: Math.max(24, r.height),
      };
    });

    let caretKey: string | null = null;
    let caretPoint: Point2D | null = null;
    const caretEl = document.querySelector<HTMLElement>('[data-typing-caret-target]');
    if (caretEl) {
      const targetAttr = caretEl.getAttribute('data-typing-caret-target');
      const cr = caretEl.getBoundingClientRect();
      if (targetAttr && cr.width >= 0) {
        caretKey = targetAttr;
        caretPoint = { x: cr.left, y: cr.top + cr.height * 0.5 };
      }
    }

    return { rects, caretKey, caretPoint };
  }, []);

  // Optional Supabase Realtime visitor presence (never required by autonomous build agents)
  useEffect(() => {
    if (!isSupabaseRealtimeConfigured()) return;
    const room = new SupabaseCursorRoom((visitors) => {
      setUiState((prev) => ({ ...prev, remoteVisitors: visitors }));
    });
    const connected = room.connect();
    roomRef.current = connected ? room : null;

    let lastSent = 0;
    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastSent < 45) return;
      lastSent = now;
      room.broadcastCursor(
        e.clientX / Math.max(1, window.innerWidth),
        e.clientY / Math.max(1, window.innerHeight),
      );
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      room.disconnect();
      roomRef.current = null;
    };
  }, []);

  // Track deliberate user scrolling so gentle auto-follow never fights visitor control
  useEffect(() => {
    const markUserInteraction = () => {
      lastUserScrollMsRef.current = Date.now();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', 'Home', 'End'].includes(e.code)) {
        markUserInteraction();
      }
    };
    window.addEventListener('wheel', markUserInteraction, { passive: true });
    window.addEventListener('touchstart', markUserInteraction, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    return () => {
      window.removeEventListener('wheel', markUserInteraction);
      window.removeEventListener('touchstart', markUserInteraction);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  // Smoothly scroll once to newly active section/card if out of view and visitor isn't manually scrolling
  useEffect(() => {
    if (uiState.isComplete || uiState.isPaused || uiState.reducedMotion) return;
    const compId = uiState.activeComponentId;
    if (!compId || compId === lastAutoScrolledComponentRef.current) return;
    if (Date.now() - lastUserScrollMsRef.current < 4200) return;

    lastAutoScrolledComponentRef.current = compId;
    const targetEl = document.querySelector<HTMLElement>(`[data-agent-target="${compId}"]`);
    if (!targetEl) return;

    const r = targetEl.getBoundingClientRect();
    const isComfortablyVisible = r.top >= 72 && r.top <= window.innerHeight * 0.68;
    if (!isComfortablyVisible) {
      const docTop = window.scrollY + r.top - 96;
      window.scrollTo({ top: Math.max(0, docTop), behavior: 'smooth' });
    }
  }, [uiState.activeComponentId, uiState.isComplete, uiState.isPaused, uiState.reducedMotion]);

  // Frame-rate-independent 60FPS orchestration loop
  useEffect(() => {
    const manager = managerRef.current!;
    let rafId = 0;
    let lastTs = performance.now();
    let lastMeasureTs = 0;
    let lastUiSyncTs = 0;

    const handleResize = () => {
      manager.setViewport({ width: window.innerWidth, height: window.innerHeight });
      if (trailCanvasRef.current) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        trailCanvasRef.current.width = window.innerWidth * dpr;
        trailCanvasRef.current.height = window.innerHeight * dpr;
      }
      const measured = measureDom();
      manager.setDomRects(measured.rects);
      manager.setCaretAnchor(measured.caretKey, measured.caretPoint);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = (e: MediaQueryListEvent) => {
      manager.setReducedMotion(e.matches);
      setUiState((prev) => ({ ...prev, reducedMotion: e.matches }));
    };
    mediaQuery.addEventListener('change', onMotionChange);

    const onVisibilityChange = () => {
      if (document.hidden) {
        lastTs = performance.now();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden) {
        lastTs = now;
        return;
      }

      const deltaMs = Math.min(250, Math.max(0, now - lastTs));
      lastTs = now;

      if (now - lastMeasureTs > 45) {
        const measured = measureDom();
        manager.setDomRects(measured.rects);
        manager.setCaretAnchor(measured.caretKey, measured.caretPoint);
        lastMeasureTs = now;
      }

      const snap = manager.step(deltaMs);
      const isReduced = reducedMotionRef.current;

      const vw = window.innerWidth;
      for (const agent of snap.agents) {
        const el = cursorRefs.current[agent.id];
        if (el) {
          if (!agent.visible || isReduced) {
            el.style.opacity = '0';
          } else {
            el.style.opacity = snap.isComplete ? '0.86' : '1';
            el.style.transform = `translate3d(${agent.position.x.toFixed(1)}px, ${agent.position.y.toFixed(1)}px, 0)`;
            const labelEl = el.querySelector<HTMLElement>('[data-cursor-label]');
            if (labelEl) {
              const flipThreshold = vw < 640 ? vw - 175 : vw - 310;
              labelEl.style.transform =
                agent.position.x > flipThreshold ? 'translateX(calc(-100% - 22px))' : 'translateX(0px)';
            }
          }
        }
      }

      if (trailCanvasRef.current) {
        renderCursorCanvas({
          canvas: trailCanvasRef.current,
          agents: snap.agents,
          trails: trailHistoryRef.current,
          isComplete: snap.isComplete,
          isPaused: snap.isPaused,
          reducedMotion: isReduced,
        });
      }

      if (snap.phase !== lastPhaseRef.current) {
        lastPhaseRef.current = snap.phase;
        agentSound.playPhaseChord();
      }

      const syncInterval = snap.isComplete ? 180 : 45;
      if (now - lastUiSyncTs >= syncInterval) {
        lastUiSyncTs = now;
        setUiState((prev) => ({
          ...prev,
          phase: snap.phase,
          activeComponentId: snap.activeComponentId,
          progress: snap.progress,
          isPaused: snap.isPaused,
          isComplete: snap.isComplete,
          agentsMeta: snap.agents,
          componentStates: snap.componentStates,
          fieldTyping: snap.fieldTyping,
          stylingStates: snap.stylingStates,
          inspectionStates: snap.inspectionStates,
          selectionBoxes: snap.selectionBoxes,
          alignmentGuides: snap.alignmentGuides,
        }));
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      mediaQuery.removeEventListener('change', onMotionChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [measureDom]);

  const togglePause = useCallback(() => {
    const paused = managerRef.current!.togglePause();
    setUiState((prev) => ({ ...prev, isPaused: paused }));
  }, []);

  const replay = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STORAGE_SKIP_KEY);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    lastUserScrollMsRef.current = 0;
    lastAutoScrolledComponentRef.current = 'hero-frame';
    trailHistoryRef.current = {};
    const manager = managerRef.current!;
    manager.replay();
    const snap = manager.step(0);
    lastPhaseRef.current = snap.phase;
    agentSound.playPhaseChord();
    setUiState((prev) => ({
      ...prev,
      phase: snap.phase,
      activeComponentId: snap.activeComponentId,
      progress: snap.progress,
      isPaused: snap.isPaused,
      isComplete: snap.isComplete,
      agentsMeta: snap.agents,
      componentStates: snap.componentStates,
      fieldTyping: snap.fieldTyping,
      stylingStates: snap.stylingStates,
      inspectionStates: snap.inspectionStates,
      selectionBoxes: snap.selectionBoxes,
      alignmentGuides: snap.alignmentGuides,
    }));
  }, []);

  const skip = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_SKIP_KEY, 'true');
    }
    const manager = managerRef.current!;
    manager.skip();
    const snap = manager.step(0);
    setUiState((prev) => ({
      ...prev,
      phase: snap.phase,
      activeComponentId: null,
      progress: 1,
      isPaused: false,
      isComplete: true,
      agentsMeta: snap.agents,
      componentStates: snap.componentStates,
      fieldTyping: snap.fieldTyping,
      stylingStates: snap.stylingStates,
      inspectionStates: snap.inspectionStates,
      selectionBoxes: snap.selectionBoxes,
      alignmentGuides: [],
    }));
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      agentSound.setEnabled(next);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_SOUND_KEY, String(next));
      }
      if (next) {
        agentSound.playTick(660, 0.06, 0.03);
      }
      return next;
    });
  }, []);

  return {
    uiState: { ...uiState, soundEnabled },
    registerCursorRef,
    trailCanvasRef,
    togglePause,
    replay,
    skip,
    toggleSound,
  };
}
