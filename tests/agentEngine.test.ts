import test from 'node:test';
import assert from 'node:assert/strict';
import { AgentManager } from '../src/agents/AgentManager';
import { AGENT_PROFILES, CHOREOGRAPHY_TASKS } from '../src/agents/choreography';
import { CONSTRUCTIBLE_COMPONENTS } from '../src/agents/constructionState';
import { evaluateHeroCoreDrawingPoint, evaluateRectPerimeterPoint } from '../src/agents/drawingEngine';
import { evaluateInspectionState } from '../src/agents/inspectionEngine';
import { moveAlongCurvedPath, smoothFollow } from '../src/agents/movementEngine';
import { computeOrbitPoint, createBalancedOrbitTrack } from '../src/agents/orbitEngine';
import { evaluateStylingState } from '../src/agents/stylingEngine';
import { evaluateSegmentTyping, evaluateTypingState } from '../src/agents/typingEngine';

function seekUntil(
  manager: AgentManager,
  predicate: (snap: ReturnType<AgentManager['step']>) => boolean,
  maxMs = 60000,
) {
  let elapsed = 0;
  let snap = manager.step(0);
  while (elapsed < maxMs && !predicate(snap)) {
    snap = manager.step(40);
    elapsed += 40;
  }
  return snap;
}

test('movementEngine produces curved cubic Bezier trajectories rather than straight lines', () => {
  const from = { x: 100, y: 100 };
  const to = { x: 500, y: 100 };
  const start = moveAlongCurvedPath(from, to, 0, 1);
  const mid = moveAlongCurvedPath(from, to, 0.5, 1);
  const end = moveAlongCurvedPath(from, to, 1, 1);

  assert.deepEqual(start, from);
  assert.deepEqual(end, to);
  assert.ok(Math.abs(mid.y - 100) > 10);

  const followed = smoothFollow({ x: 0, y: 0 }, { x: 100, y: 0 }, 100, 14);
  assert.ok(followed.x > 50 && followed.x < 100);
});

test('orbitEngine maintains balanced non-clustering angular spacing across tracks over time', () => {
  const center = { x: 500, y: 400 };
  for (const tSec of [1.5, 12.0, 25.0]) {
    const points = AGENT_PROFILES.map((profile, idx) => {
      const track = createBalancedOrbitTrack({
        center,
        agentIndex: idx,
        totalAgents: AGENT_PROFILES.length,
        baseRadius: 90,
        trackStep: 30,
        trackIndex: profile.orbitTrackIndex,
        speedRadPerSec: profile.orbitSpeedRadPerSec,
      });
      return computeOrbitPoint(track, tSec);
    });

    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        const dist = Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y);
        assert.ok(dist > 65, `Expected agents ${i} and ${j} separated at t=${tSec}s, got ${dist}`);
      }
    }
  }
});

test('typingEngine writes strictly sequentially across multi-field segments with zero premature text', () => {
  const full = "LET'S BUILD\nSOMETHING\nIMPOSSIBLE.";
  const early = evaluateTypingState('hero-frame', full, 0.2, 120);
  const done = evaluateTypingState('hero-frame', full, 1.0, 2000);
  assert.ok(early.visibleText.length > 0 && early.visibleText.length < full.length);
  assert.equal(done.visibleText, full);

  const segs = [
    { field: 'title' as const, text: 'PDF STUDIO', weight: 0.3 },
    { field: 'description' as const, text: 'Privacy-first local PDF toolkit.', weight: 0.5 },
    { field: 'button' as const, text: 'Inspect Project', weight: 0.2 },
  ];

  const duringTitle = evaluateSegmentTyping({
    componentId: 'project-0',
    segments: segs,
    taskProgress: 0.15,
    elapsedMs: 300,
  });
  assert.ok(duringTitle.fields.get('project-0:title')!.visibleText.length > 0);
  assert.equal(duringTitle.fields.get('project-0:description')!.visibleText, '');
  assert.equal(duringTitle.fields.get('project-0:button')!.visibleText, '');
  assert.equal(duringTitle.activeCaretKey, 'project-0:title');

  const duringDesc = evaluateSegmentTyping({
    componentId: 'project-0',
    segments: segs,
    taskProgress: 0.55,
    elapsedMs: 900,
  });
  assert.equal(duringDesc.fields.get('project-0:title')!.visibleText, 'PDF STUDIO');
  assert.ok(duringDesc.fields.get('project-0:description')!.visibleText.length > 0);
  assert.equal(duringDesc.fields.get('project-0:button')!.visibleText, '');
  assert.equal(duringDesc.activeCaretKey, 'project-0:description');
});

test('drawingEngine, stylingEngine, and inspectionEngine produce valid progressive coordinates', () => {
  const rect = { x: 100, y: 50, width: 400, height: 200 };
  const topMid = evaluateRectPerimeterPoint(rect, 0.15);
  assert.equal(topMid.y, 50);

  const svgPt = evaluateHeroCoreDrawingPoint({ x: 600, y: 150, width: 320, height: 320 }, 0.4);
  assert.ok(Number.isFinite(svgPt.x) && Number.isFinite(svgPt.y));

  const styleStart = evaluateStylingState({ targetId: 'project-0', rect, progress: 0.1 });
  const styleEnd = evaluateStylingState({ targetId: 'project-0', rect, progress: 0.9 });
  assert.ok(styleStart.visual.surfaceFillOpacity < styleEnd.visual.surfaceFillOpacity);
  assert.ok(styleStart.visual.accentColorProgress < styleEnd.visual.accentColorProgress);

  const inspectStart = evaluateInspectionState({ targetId: 'project-0', rect, progress: 0.1 });
  const inspectEnd = evaluateInspectionState({ targetId: 'project-0', rect, progress: 0.92 });
  assert.equal(inspectStart.visual.isApprovedFlash, false);
  assert.equal(inspectEnd.visual.isApprovedFlash, true);
  assert.equal(inspectEnd.visual.checkpointLabel, 'Component approved');
});

test('Strict 5-agent sequential lifecycle & zero premature visibility across Hero, lower sections, and Project 01->02->03', () => {
  const manager = new AgentManager({ viewport: { width: 1440, height: 900 } });

  // While Hero is constructing, About, Stats, Projects, Stack, Philosophy, Contact MUST all remain strictly 'hidden'
  const heroTypingSnap = seekUntil(
    manager,
    (s) => s.componentStates.get('hero-frame')?.stage === 'typing',
  );
  assert.equal(heroTypingSnap.componentStates.get('about-section')?.stage, 'hidden');
  assert.equal(heroTypingSnap.componentStates.get('stats-section')?.stage, 'hidden');
  assert.equal(heroTypingSnap.componentStates.get('project-0')?.stage, 'hidden');
  assert.equal(heroTypingSnap.componentStates.get('project-1')?.stage, 'hidden');
  assert.equal(heroTypingSnap.componentStates.get('project-2')?.stage, 'hidden');
  assert.equal(heroTypingSnap.componentStates.get('stack-section')?.stage, 'hidden');

  // TEST B: Reach Project 01 (PDF Studio) during structure-building -> card is empty, Project 02 & 03 are HIDDEN
  const p0Struct = seekUntil(
    manager,
    (s) => s.componentStates.get('project-0')?.stage === 'structure-building',
  );
  assert.equal(p0Struct.componentStates.get('project-1')?.stage, 'hidden');
  assert.equal(p0Struct.componentStates.get('project-2')?.stage, 'hidden');
  assert.equal(p0Struct.fieldTyping.get('project-0:title')?.visibleText, '');
  assert.equal(p0Struct.stylingStates.has('project-0'), false);

  // Advance to Project 01 typing -> title is progressive, Project 02 still HIDDEN
  const p0Typing = seekUntil(
    manager,
    (s) =>
      s.componentStates.get('project-0')?.stage === 'typing' &&
      (s.fieldTyping.get('project-0:title')?.visibleText.length ?? 0) >= 3,
  );
  const typedSoFar = p0Typing.fieldTyping.get('project-0:title')?.visibleText ?? '';
  assert.ok(typedSoFar.length > 0 && typedSoFar.length <= 'PDF STUDIO'.length);
  assert.equal(p0Typing.componentStates.get('project-1')?.stage, 'hidden');
  assert.equal(p0Typing.componentStates.get('project-2')?.stage, 'hidden');

  // TEST D: Styling -> visual styling progressive, Project 02 still HIDDEN
  const p0Styling = seekUntil(
    manager,
    (s) => s.componentStates.get('project-0')?.stage === 'styling',
  );
  assert.ok(p0Styling.stylingStates.has('project-0'));
  assert.equal(p0Styling.componentStates.get('project-1')?.stage, 'hidden');

  // TEST E: Inspecting -> checkpoint active, Project 02 still HIDDEN until approved
  const p0Inspect = seekUntil(
    manager,
    (s) => s.componentStates.get('project-0')?.stage === 'inspecting',
  );
  assert.ok(p0Inspect.inspectionStates.has('project-0'));
  assert.equal(p0Inspect.componentStates.get('project-1')?.stage, 'hidden');

  // TEST F: Project 02 (Agentic Canvas) starts ONLY AFTER Project 01 is approved; Project 03 still HIDDEN
  const p1Struct = seekUntil(
    manager,
    (s) => s.componentStates.get('project-1')?.stage === 'structure-building',
  );
  assert.equal(p1Struct.componentStates.get('project-0')?.stage, 'approved');
  assert.equal(p1Struct.componentStates.get('project-2')?.stage, 'hidden');

  // TEST G: Project 03 (Local Dev Utilities) starts ONLY AFTER Project 02 is approved
  const p2Struct = seekUntil(
    manager,
    (s) => s.componentStates.get('project-2')?.stage === 'structure-building',
  );
  assert.equal(p2Struct.componentStates.get('project-0')?.stage, 'approved');
  assert.equal(p2Struct.componentStates.get('project-1')?.stage, 'approved');
  assert.equal(p2Struct.componentStates.get('stack-section')?.stage, 'hidden');

  // Skip approves every constructible component and clears all inspection/selection HUD
  manager.skip();
  const doneSnap = manager.step(16);
  assert.equal(doneSnap.isComplete, true);
  assert.equal(doneSnap.selectionBoxes.size, 0);
  for (const id of CONSTRUCTIBLE_COMPONENTS) {
    assert.equal(doneSnap.componentStates.get(id)?.stage, 'approved');
  }

  // Replay resets every component cleanly back to hidden
  manager.replay();
  const resetSnap = manager.step(0);
  assert.equal(resetSnap.isComplete, false);
  assert.equal(resetSnap.componentStates.get('project-0')?.stage, 'hidden');
  assert.equal(resetSnap.componentStates.get('project-1')?.stage, 'hidden');
  assert.equal(resetSnap.componentStates.get('about-section')?.stage, 'hidden');
  assert.ok(CHOREOGRAPHY_TASKS.length > 40);
});

test('AgentManager pause/resume and mobile agent visibility behave deterministically', () => {
  const manager = new AgentManager({ viewport: { width: 390, height: 844 } });
  const mobileSnap = manager.seekTo(2000);
  assert.equal(mobileSnap.agents.filter((a) => a.visible).length, 3);

  manager.pause();
  const pausedA = manager.step(100);
  const pausedB = manager.step(100);
  assert.equal(pausedA.isPaused, true);
  assert.equal(pausedA.elapsedMs, pausedB.elapsedMs);

  manager.resume();
  const resumed = manager.step(100);
  assert.equal(resumed.isPaused, false);
  assert.ok(resumed.elapsedMs > pausedB.elapsedMs);
});
