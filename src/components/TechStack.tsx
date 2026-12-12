import React from 'react';
import { createInitialComponentState } from '../agents/constructionState';
import type { OrchestratorUIState } from '../agents/useAgentOrchestrator';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { ComponentShell } from './ComponentBuilder';

interface TechStackProps {
  uiState: OrchestratorUIState;
}

export const TechStack: React.FC<TechStackProps> = ({ uiState }) => {
  const compState =
    uiState.componentStates.get('stack-section') ?? createInitialComponentState('stack-section');
  const stylingState = uiState.stylingStates.get('stack-section');
  const selectionBox = uiState.selectionBoxes.get('stack-section');

  const titleTyping = uiState.fieldTyping.get('stack-section:title');
  const descTyping = uiState.fieldTyping.get('stack-section:description');

  return (
    <section
      id="toolkit"
      className="scroll-mt-20 border-b border-zinc-900 bg-[#070709] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ComponentShell
          targetId="stack-section"
          componentState={compState}
          stylingState={stylingState}
          selectionBox={selectionBox}
          isComplete={uiState.isComplete}
          emptyMinHeightClass="min-h-[380px]"
          className="p-2"
        >
          {({ canType, canStyle, canBuildComponents, isApproved, styleProgress }) => {
            const titleText = isApproved ? PORTFOLIO_DATA.techStack.headline : (titleTyping?.visibleText ?? '');
            const splitIdx = titleText.indexOf(' ');
            const firstWord = splitIdx > -1 ? titleText.slice(0, splitIdx) : titleText;
            const secondWord = splitIdx > -1 ? titleText.slice(splitIdx + 1) : '';

            return (
              <>
                <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                  <div>
                    <div className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">
                      {canType ? '04. Tech Stack' : '04 · TOOLKIT FRAME'}
                    </div>
                    {!canType ? (
                      <div className="mt-3 h-14 w-64 border border-dashed border-zinc-800" aria-hidden="true" />
                    ) : (
                      <h2 className="mt-3 min-h-[3.5rem] font-display text-5xl font-extrabold uppercase leading-[0.9] tracking-tight sm:text-6xl">
                        <span className={canStyle || isApproved ? 'text-white' : 'text-zinc-200'}>
                          {firstWord}{' '}
                        </span>
                        <span
                          className={
                            isApproved || (canStyle && styleProgress > 0.4)
                              ? 'text-red-500'
                              : 'text-zinc-300'
                          }
                        >
                          {secondWord}
                        </span>
                        {!isApproved && titleTyping?.caretVisible && (
                          <span
                            data-typing-caret-target="stack-section:title"
                            aria-hidden="true"
                            className="ml-0.5 inline-block h-[0.82em] w-[3px] bg-purple-400 align-baseline"
                          />
                        )}
                      </h2>
                    )}
                  </div>

                  {!canType ? (
                    <div className="h-10 w-80 border border-dashed border-zinc-800/70" aria-hidden="true" />
                  ) : (
                    <p className="min-h-[2.5rem] max-w-md text-sm leading-relaxed text-zinc-400">
                      {isApproved
                        ? PORTFOLIO_DATA.techStack.subtitle
                        : (descTyping?.visibleText ?? '')}
                      {!isApproved && descTyping?.caretVisible && (
                        <span
                          data-typing-caret-target="stack-section:description"
                          aria-hidden="true"
                          className="ml-0.5 inline-block h-[0.9em] w-[2px] bg-purple-400 align-baseline"
                        />
                      )}
                    </p>
                  )}
                </div>

                {canBuildComponents || isApproved ? (
                  <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {PORTFOLIO_DATA.techStack.groups.map((group) => (
                      <article
                        key={group.id}
                        className="flex flex-col justify-between border border-zinc-800/90 bg-[#0A0A0D] p-6 transition-colors duration-150 hover:border-zinc-700"
                      >
                        <div>
                          <div className="flex items-center justify-between font-mono text-xs text-zinc-500">
                            <span className="text-orange-400">{group.index}.</span>
                            <span>Focus Area</span>
                          </div>
                          <h3 className="mt-3 font-display text-2xl font-bold uppercase tracking-tight text-white">
                            {group.title}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-zinc-400">{group.summary}</p>
                        </div>

                        <div className="mt-6 border-t border-zinc-800/80 pt-3 font-mono text-xs leading-relaxed text-zinc-300">
                          {group.items.join(' · ')}
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
                    {[0, 1, 2, 3, 4, 5].map((slot) => (
                      <div key={slot} className="h-44 border border-dashed border-zinc-800/80" />
                    ))}
                  </div>
                )}
              </>
            );
          }}
        </ComponentShell>
      </div>
    </section>
  );
};
