import React from 'react';
import { createInitialComponentState } from '../agents/constructionState';
import type { OrchestratorUIState } from '../agents/useAgentOrchestrator';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { ComponentShell } from './ComponentBuilder';

interface AboutProps {
  uiState: OrchestratorUIState;
}

function renderHighlightedText(text: string, phrases: string[], highlightOn: boolean): React.ReactNode {
  if (!highlightOn) return text;
  let parts: React.ReactNode[] = [text];
  phrases.forEach((phrase, pIdx) => {
    const nextParts: React.ReactNode[] = [];
    parts.forEach((part, idx) => {
      if (typeof part !== 'string') {
        nextParts.push(part);
        return;
      }
      const split = part.split(phrase);
      split.forEach((chunk, sIdx) => {
        if (chunk) nextParts.push(chunk);
        if (sIdx < split.length - 1) {
          nextParts.push(
            <span key={`${pIdx}-${idx}-${sIdx}`} className="font-semibold text-orange-400">
              {phrase}
            </span>,
          );
        }
      });
    });
    parts = nextParts;
  });
  return parts;
}

export const About: React.FC<AboutProps> = ({ uiState }) => {
  const compState =
    uiState.componentStates.get('about-section') ?? createInitialComponentState('about-section');
  const stylingState = uiState.stylingStates.get('about-section');
  const selectionBox = uiState.selectionBoxes.get('about-section');

  const titleTyping = uiState.fieldTyping.get('about-section:title');
  const leadTyping = uiState.fieldTyping.get('about-section:description');
  const subTyping = uiState.fieldTyping.get('about-section:extra');

  return (
    <section
      id="about"
      className="scroll-mt-20 border-b border-zinc-900 bg-[#050505] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ComponentShell
          targetId="about-section"
          componentState={compState}
          stylingState={stylingState}
          selectionBox={selectionBox}
          isComplete={uiState.isComplete}
          emptyMinHeightClass="min-h-[340px]"
          className="p-2"
        >
          {({ canType, canStyle, canBuildComponents, isApproved, styleProgress }) => {
            const visibleLines = (
              isApproved ? PORTFOLIO_DATA.about.headlineLines.join('\n') : (titleTyping?.visibleText ?? '')
            ).split('\n');
            const activeIdx = Math.max(0, visibleLines.length - 1);

            return (
              <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
                {/* Left Column */}
                <div className="lg:col-span-4">
                  <div className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">
                    {canType ? '01. About & Approach' : '01 · STRUCTURAL SLOT'}
                  </div>

                  {!canType ? (
                    <div className="mt-4 space-y-2" aria-hidden="true">
                      <div className="h-12 w-3/4 border border-dashed border-zinc-800" />
                      <div className="h-12 w-2/3 border border-dashed border-zinc-800" />
                    </div>
                  ) : (
                    <h2
                      aria-label={PORTFOLIO_DATA.about.headlineLines.join(' ')}
                      className="mt-4 font-display text-5xl font-extrabold uppercase leading-[0.92] tracking-tight sm:text-6xl"
                      style={{ textWrap: 'balance' }}
                    >
                      {PORTFOLIO_DATA.about.headlineLines.map((line, idx) => (
                        <span key={line} className="relative block">
                          <span aria-hidden="true" className="invisible select-none">
                            {line}
                          </span>
                          <span
                            className={`absolute inset-0 ${
                              idx === 1 && (isApproved || (canStyle && styleProgress > 0.35))
                                ? 'text-red-500'
                                : canStyle || isApproved
                                  ? 'text-white'
                                  : 'text-zinc-200'
                            }`}
                          >
                            {visibleLines[idx] ?? ''}
                            {!isApproved && titleTyping?.caretVisible && idx === activeIdx && (
                              <span
                                data-typing-caret-target="about-section:title"
                                aria-hidden="true"
                                className="ml-0.5 inline-block h-[0.82em] w-[3px] bg-purple-400 align-baseline"
                              />
                            )}
                          </span>
                        </span>
                      ))}
                    </h2>
                  )}
                </div>

                {/* Right Column */}
                <div className="space-y-12 lg:col-span-8">
                  {!canType ? (
                    <div className="space-y-4" aria-hidden="true">
                      <div className="h-20 w-full border border-dashed border-zinc-800/80" />
                      <div className="h-10 w-4/5 border border-dashed border-zinc-800/70" />
                    </div>
                  ) : (
                    <div className="space-y-5">
                      <p
                        className={`min-h-[4.5rem] text-xl leading-relaxed sm:text-2xl ${
                          canStyle || isApproved ? 'text-zinc-200' : 'text-zinc-300'
                        }`}
                      >
                        {renderHighlightedText(
                          isApproved
                            ? PORTFOLIO_DATA.about.leadParagraph
                            : (leadTyping?.visibleText ?? ''),
                          PORTFOLIO_DATA.about.highlightedPhrases,
                          isApproved || (canStyle && styleProgress > 0.45),
                        )}
                        {!isApproved && leadTyping?.caretVisible && (
                          <span
                            data-typing-caret-target="about-section:description"
                            aria-hidden="true"
                            className="ml-0.5 inline-block h-[0.9em] w-[2px] bg-purple-400 align-baseline"
                          />
                        )}
                      </p>
                      <p className="min-h-[2.75rem] max-w-2xl text-base leading-relaxed text-zinc-400">
                        {isApproved
                          ? PORTFOLIO_DATA.about.secondaryParagraph
                          : (subTyping?.visibleText ?? '')}
                        {!isApproved && subTyping?.caretVisible && (
                          <span
                            data-typing-caret-target="about-section:extra"
                            aria-hidden="true"
                            className="ml-0.5 inline-block h-[0.9em] w-[2px] bg-purple-400 align-baseline"
                          />
                        )}
                      </p>
                    </div>
                  )}

                  {canBuildComponents || isApproved ? (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                      {PORTFOLIO_DATA.about.principles.map((item) => (
                        <article
                          key={item.index}
                          className="border border-zinc-800/90 bg-[#0A0A0D] p-6 transition-colors duration-150 hover:border-zinc-700"
                        >
                          <div className="font-mono text-xs font-medium text-orange-400 tabular-nums">
                            {item.index}.
                          </div>
                          <h3 className="mt-3 font-display text-2xl font-bold uppercase tracking-tight text-white">
                            {item.title}
                          </h3>
                          <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                            {item.description}
                          </p>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-3" aria-hidden="true">
                      {[0, 1, 2].map((slot) => (
                        <div key={slot} className="h-44 border border-dashed border-zinc-800/80" />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          }}
        </ComponentShell>
      </div>
    </section>
  );
};
