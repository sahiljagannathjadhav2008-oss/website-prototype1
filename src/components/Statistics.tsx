import React from 'react';
import { createInitialComponentState } from '../agents/constructionState';
import type { OrchestratorUIState } from '../agents/useAgentOrchestrator';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { ComponentShell } from './ComponentBuilder';

interface StatisticsProps {
  uiState: OrchestratorUIState;
}

export const Statistics: React.FC<StatisticsProps> = ({ uiState }) => {
  const compState =
    uiState.componentStates.get('stats-section') ?? createInitialComponentState('stats-section');
  const stylingState = uiState.stylingStates.get('stats-section');
  const selectionBox = uiState.selectionBoxes.get('stats-section');

  const titleTyping = uiState.fieldTyping.get('stats-section:title');
  const descTyping = uiState.fieldTyping.get('stats-section:description');

  return (
    <section
      id="statistics"
      className="scroll-mt-20 border-b border-zinc-900 bg-[#070709] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ComponentShell
          targetId="stats-section"
          componentState={compState}
          stylingState={stylingState}
          selectionBox={selectionBox}
          isComplete={uiState.isComplete}
          emptyMinHeightClass="min-h-[300px]"
          className="p-2"
        >
          {({ canType, canStyle, canBuildComponents, isApproved, styleProgress }) => (
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-5">
                <div className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">
                  {canType ? '02. Snapshot Metrics' : '02 · METRICS FRAME'}
                </div>

                {!canType ? (
                  <div className="space-y-2" aria-hidden="true">
                    <div className="h-14 w-4/5 border border-dashed border-zinc-800" />
                    <div className="h-8 w-full border border-dashed border-zinc-800/70" />
                  </div>
                ) : (
                  <>
                    <h2
                      className={`min-h-[3.5rem] font-display text-5xl font-extrabold uppercase leading-[0.92] tracking-tight sm:text-6xl ${
                        canStyle || isApproved ? 'text-white' : 'text-zinc-200'
                      }`}
                      style={{ textWrap: 'balance' }}
                    >
                      {isApproved
                        ? PORTFOLIO_DATA.statistics.sectionTitle
                        : (titleTyping?.visibleText ?? '')}
                      {!isApproved && titleTyping?.caretVisible && (
                        <span
                          data-typing-caret-target="stats-section:title"
                          aria-hidden="true"
                          className="ml-0.5 inline-block h-[0.82em] w-[3px] bg-purple-400 align-baseline"
                        />
                      )}
                    </h2>
                    <p className="min-h-[2rem] text-xs leading-relaxed text-zinc-500">
                      {isApproved
                        ? PORTFOLIO_DATA.statistics.disclaimer
                        : (descTyping?.visibleText ?? '')}
                      {!isApproved && descTyping?.caretVisible && (
                        <span
                          data-typing-caret-target="stats-section:description"
                          aria-hidden="true"
                          className="ml-0.5 inline-block h-[0.9em] w-[2px] bg-purple-400 align-baseline"
                        />
                      )}
                    </p>
                  </>
                )}
              </div>

              {canBuildComponents || isApproved ? (
                <div
                  className={`divide-y divide-zinc-800/90 border border-zinc-800/90 lg:col-span-7 transition-colors duration-300 ${
                    canStyle || isApproved ? 'bg-[#0A0A0D]' : 'bg-[#050505]'
                  }`}
                >
                  {PORTFOLIO_DATA.statistics.items.map((stat, idx) => (
                    <div
                      key={stat.id}
                      className="flex flex-col gap-2 px-6 py-5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2 text-xs text-zinc-500">
                          <span className="font-mono tabular-nums">0{idx + 1}.</span>
                          <span aria-hidden="true">·</span>
                          <span>{stat.note}</span>
                        </div>
                        <div className="mt-1 text-base font-medium text-zinc-100">{stat.label}</div>
                      </div>
                      <div
                        className="font-display text-4xl font-extrabold tracking-tight tabular-nums sm:text-5xl"
                        style={{
                          color: isApproved || styleProgress > 0.35 ? '#FB923C' : '#E4E4E7',
                        }}
                      >
                        {stat.value}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="divide-y divide-dashed divide-zinc-800/70 border border-dashed border-zinc-800/80 lg:col-span-7" aria-hidden="true">
                  {[0, 1, 2, 3].map((row) => (
                    <div key={row} className="h-20" />
                  ))}
                </div>
              )}
            </div>
          )}
        </ComponentShell>
      </div>
    </section>
  );
};
