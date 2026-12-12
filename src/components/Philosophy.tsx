import React from 'react';
import { createInitialComponentState } from '../agents/constructionState';
import type { OrchestratorUIState } from '../agents/useAgentOrchestrator';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { ComponentShell } from './ComponentBuilder';

interface PhilosophyProps {
  uiState: OrchestratorUIState;
}

export const Philosophy: React.FC<PhilosophyProps> = ({ uiState }) => {
  const compState =
    uiState.componentStates.get('philosophy-section') ??
    createInitialComponentState('philosophy-section');
  const stylingState = uiState.stylingStates.get('philosophy-section');
  const selectionBox = uiState.selectionBoxes.get('philosophy-section');

  const titleTyping = uiState.fieldTyping.get('philosophy-section:title');
  const bodyTyping = uiState.fieldTyping.get('philosophy-section:description');
  const quoteTyping = uiState.fieldTyping.get('philosophy-section:extra');

  return (
    <section
      id="philosophy"
      className="scroll-mt-20 border-b border-zinc-900 bg-[#050505] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ComponentShell
          targetId="philosophy-section"
          componentState={compState}
          stylingState={stylingState}
          selectionBox={selectionBox}
          isComplete={uiState.isComplete}
          emptyMinHeightClass="min-h-[320px]"
          className="p-2"
        >
          {({ canType, canStyle, canBuildComponents, isApproved, styleProgress }) => {
            const visibleLines = (
              isApproved
                ? PORTFOLIO_DATA.philosophy.headlineLines.join('\n')
                : (titleTyping?.visibleText ?? '')
            ).split('\n');
            const activeIdx = Math.max(0, visibleLines.length - 1);

            return (
              <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-6">
                  <div className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">
                    {canType ? '05. Building Philosophy' : '05 · PHILOSOPHY SLOT'}
                  </div>

                  {!canType ? (
                    <div className="space-y-3" aria-hidden="true">
                      <div className="h-16 w-4/5 border border-dashed border-zinc-800" />
                      <div className="h-16 w-3/4 border border-dashed border-zinc-800" />
                      <div className="h-10 w-5/6 border border-dashed border-zinc-800/70" />
                    </div>
                  ) : (
                    <>
                      <h2
                        aria-label={PORTFOLIO_DATA.philosophy.headlineLines.join(' ')}
                        className="font-display text-6xl font-extrabold uppercase leading-[0.88] tracking-tight sm:text-7xl lg:text-8xl"
                        style={{ textWrap: 'balance' }}
                      >
                        {PORTFOLIO_DATA.philosophy.headlineLines.map((line, idx) => (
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
                                  data-typing-caret-target="philosophy-section:title"
                                  aria-hidden="true"
                                  className="ml-0.5 inline-block h-[0.82em] w-[3px] bg-purple-400 align-baseline"
                                />
                              )}
                            </span>
                          </span>
                        ))}
                      </h2>
                      <p className="min-h-[3rem] max-w-lg text-base leading-relaxed text-zinc-400 sm:text-lg">
                        {isApproved
                          ? PORTFOLIO_DATA.philosophy.body
                          : (bodyTyping?.visibleText ?? '')}
                        {!isApproved && bodyTyping?.caretVisible && (
                          <span
                            data-typing-caret-target="philosophy-section:description"
                            aria-hidden="true"
                            className="ml-0.5 inline-block h-[0.9em] w-[2px] bg-purple-400 align-baseline"
                          />
                        )}
                      </p>
                    </>
                  )}
                </div>

                <div className="lg:col-span-6">
                  {!canType ? (
                    <div className="h-64 border border-dashed border-zinc-800/80" aria-hidden="true" />
                  ) : (
                    <div
                      className={`relative overflow-hidden border p-8 transition-all duration-300 sm:p-12 ${
                        isApproved || (canStyle && styleProgress > 0.35)
                          ? 'border-red-500/40 bg-gradient-to-br from-red-600 via-red-600/90 to-orange-600 shadow-[0_0_80px_rgba(239,68,68,0.22)]'
                          : 'border-zinc-800 bg-[#070709]'
                      }`}
                    >
                      {(canBuildComponents || isApproved) && (
                        <>
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full border border-white/20"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full border border-white/15"
                          />
                        </>
                      )}

                      <blockquote
                        className={`relative min-h-[5.5rem] font-display text-4xl font-extrabold uppercase leading-[0.94] tracking-tight sm:text-5xl ${
                          canStyle || isApproved ? 'text-white' : 'text-zinc-300'
                        }`}
                      >
                        {isApproved
                          ? PORTFOLIO_DATA.philosophy.calloutQuote
                          : (quoteTyping?.visibleText ?? '')}
                        {!isApproved && quoteTyping?.caretVisible && (
                          <span
                            data-typing-caret-target="philosophy-section:extra"
                            aria-hidden="true"
                            className="ml-0.5 inline-block h-[0.82em] w-[3px] bg-purple-400 align-baseline"
                          />
                        )}
                      </blockquote>

                      {(canBuildComponents || isApproved) && (
                        <p className="relative mt-6 font-mono text-xs uppercase tracking-wider text-red-100">
                          {PORTFOLIO_DATA.philosophy.calloutCaption}
                        </p>
                      )}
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
