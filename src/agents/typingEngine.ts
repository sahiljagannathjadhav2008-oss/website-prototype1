import type { TargetId, TypingRuntimeState, TypingSegmentSpec } from './types';

interface CharTiming {
  cumulativeMs: number;
}

const scheduleCache = new Map<string, { timings: CharTiming[]; totalMs: number }>();

/**
 * Builds a deterministic character-by-character typing schedule with realistic
 * cadence pauses at spaces, line breaks, and punctuation.
 */
export function buildTypingSchedule(text: string): { timings: CharTiming[]; totalMs: number } {
  const cached = scheduleCache.get(text);
  if (cached) return cached;

  const timings: CharTiming[] = [];
  let acc = 0;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    let stepMs = 34;
    if (ch === '\n') {
      stepMs = 140;
    } else if (ch === '.' || ch === '!' || ch === '?') {
      stepMs = 170;
    } else if (ch === ',' || ch === ';') {
      stepMs = 110;
    } else if (ch === ' ') {
      stepMs = 56;
    } else if (i > 0 && text[i - 1] === ch) {
      stepMs = 26;
    }
    acc += stepMs;
    timings.push({ cumulativeMs: acc });
  }

  const result = { timings, totalMs: Math.max(1, acc) };
  scheduleCache.set(text, result);
  return result;
}

export function evaluateTypingState(
  targetId: TargetId,
  fullText: string,
  taskProgress: number,
  elapsedMs: number,
): TypingRuntimeState {
  const { timings, totalMs } = buildTypingSchedule(fullText);

  const typePhaseProgress = Math.min(1, Math.max(0, taskProgress / 0.92));
  const virtualTypedMs = typePhaseProgress * totalMs;

  let charIndex = 0;
  for (let i = 0; i < timings.length; i++) {
    if (virtualTypedMs >= timings[i].cumulativeMs) {
      charIndex = i + 1;
    } else {
      break;
    }
  }

  const isComplete = taskProgress >= 0.92 || charIndex >= fullText.length;
  const visibleText = isComplete ? fullText : fullText.slice(0, charIndex);
  const blinkPhase = Math.floor(elapsedMs / 400) % 2 === 0;

  return {
    targetId,
    fullText,
    visibleText,
    charIndex: isComplete ? fullText.length : charIndex,
    isTyping: taskProgress > 0 && !isComplete,
    isComplete,
    caretVisible: taskProgress > 0 && taskProgress < 0.98 && (isComplete ? blinkPhase : true),
    highlightActive: taskProgress >= 0.92,
  };
}

/**
 * Sequential multi-field typing evaluator.
 * Text in field N stays strictly empty ('') until field N-1 finishes typing.
 */
export function evaluateSegmentTyping(options: {
  componentId: TargetId;
  segments: TypingSegmentSpec[];
  taskProgress: number;
  elapsedMs: number;
}): {
  fields: Map<string, TypingRuntimeState>;
  activeCaretKey: string | null;
  activeSegmentIndex: number;
} {
  const { componentId, segments, taskProgress, elapsedMs } = options;
  const fields = new Map<string, TypingRuntimeState>();
  const p = Math.min(1, Math.max(0, taskProgress));

  const totalWeight = segments.reduce((sum, s) => sum + Math.max(0.01, s.weight), 0);
  let cursorP = 0;
  let activeCaretKey: string | null = null;
  let activeSegmentIndex = 0;

  segments.forEach((seg, idx) => {
    const span = Math.max(0.01, seg.weight) / totalWeight;
    const startP = cursorP;
    const endP = idx === segments.length - 1 ? 1 : cursorP + span;
    cursorP = endP;

    const fieldKey = `${componentId}:${seg.field}`;

    if (p <= startP && p < 1) {
      fields.set(fieldKey, {
        targetId: componentId,
        fullText: seg.text,
        visibleText: '',
        charIndex: 0,
        isTyping: false,
        isComplete: false,
        caretVisible: false,
        highlightActive: false,
      });
    } else if (p >= endP) {
      fields.set(fieldKey, {
        targetId: componentId,
        fullText: seg.text,
        visibleText: seg.text,
        charIndex: seg.text.length,
        isTyping: false,
        isComplete: true,
        caretVisible: false,
        highlightActive: true,
      });
    } else {
      const localP = (p - startP) / Math.max(0.001, endP - startP);
      const state = evaluateTypingState(componentId, seg.text, localP, elapsedMs);
      fields.set(fieldKey, {
        ...state,
        caretVisible: true,
      });
      activeCaretKey = fieldKey;
      activeSegmentIndex = idx;
    }
  });

  return { fields, activeCaretKey, activeSegmentIndex };
}
