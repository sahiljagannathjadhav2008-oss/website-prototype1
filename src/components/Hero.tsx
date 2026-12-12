import React from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { createInitialComponentState } from '../agents/constructionState';
import type { TypingRuntimeState } from '../agents/types';
import type { OrchestratorUIState } from '../agents/useAgentOrchestrator';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { ComponentShell } from './ComponentBuilder';

interface HeroProps {
  uiState: OrchestratorUIState;
}

function renderHeroHeadline(
  lines: string[],
  typing: TypingRuntimeState | undefined,
  isComplete: boolean,
  canStyle: boolean,
  styleProgress: number,
  accentWord: string,
) {
  const visibleText = isComplete ? lines.join('\n') : (typing?.visibleText ?? '');
  const visibleLines = visibleText.split('\n');
  const activeLineIdx = Math.max(0, visibleLines.length - 1);
  const showCaret = !isComplete && typing?.caretVisible;

  return lines.map((fullLine, idx) => {
    const typedPart = visibleLines[idx] ?? '';
    const isAccent = fullLine.includes(accentWord);
    const applyGradient = (isComplete || (canStyle && styleProgress > 0.35)) && isAccent;

    return (
      <span key={fullLine} className="relative block">
        <span aria-hidden="true" className="invisible select-none">
          {fullLine}
        </span>

        <span className="absolute inset-0">
          {applyGradient ? (
            <span className="bg-gradient-to-r from-red-500 via-orange-400 to-amber-400 bg-clip-text text-transparent">
              {typedPart}
            </span>
          ) : (
            <span className={canStyle || isComplete ? 'text-white' : 'text-zinc-200'}>
              {typedPart}
            </span>
          )}
          {showCaret && idx === activeLineIdx && (
            <span
              data-typing-caret-target="hero-frame:title"
              aria-hidden="true"
              className="ml-0.5 inline-block h-[0.82em] w-[3px] bg-purple-400 align-baseline"
            />
          )}
        </span>
      </span>
    );
  });
}

export const Hero: React.FC<HeroProps> = ({ uiState }) => {
  const compState = uiState.componentStates.get('hero-frame') ?? createInitialComponentState('hero-frame');
  const stylingState = uiState.stylingStates.get('hero-frame');
  const selectionBox = uiState.selectionBoxes.get('hero-frame');

  const kickerTyping = uiState.fieldTyping.get('hero-frame:kicker');
  const headlineTyping = uiState.fieldTyping.get('hero-frame:title');
  const descTyping = uiState.fieldTyping.get('hero-frame:description');
  const btnTyping = uiState.fieldTyping.get('hero-frame:button');

  const isOrbitalIntro = !uiState.isComplete && compState.stage === 'hidden';

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-zinc-900 bg-[#050505]"
    >
      <div aria-hidden="true" className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-70" />
      <div
        aria-hidden="true"
        className="hero-floor-grid pointer-events-none absolute inset-x-0 bottom-0 h-56 opacity-45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 h-[420px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-radial from-red-600/18 via-orange-500/5 to-transparent blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-10 sm:px-6 sm:pt-14 lg:px-8 lg:pt-16">
        {isOrbitalIntro ? (
          /* Minimal orbital focal anchor during the 0.7s intro calibration (zero premature Hero text/cards) */
          <div
            data-agent-target="hero-frame"
            data-construction-stage="hidden"
            className="relative flex min-h-[480px] items-center justify-center p-6 sm:p-10 lg:p-12"
          >
            <div
              data-agent-target="hero-orbit-core"
              className="flex h-64 w-64 items-center justify-center"
              aria-hidden="true"
            >
              <div className="h-3 w-3 rounded-full bg-red-500/80 shadow-[0_0_24px_rgba(239,68,68,0.8)]" />
            </div>
          </div>
        ) : (
          <ComponentShell
            targetId="hero-frame"
            componentState={compState}
            stylingState={stylingState}
            selectionBox={selectionBox}
            isComplete={uiState.isComplete}
            className="p-6 sm:p-10 lg:p-12"
          >
            {({ canType, canStyle, canBuildComponents, isApproved, styleProgress, componentProgress }) => {
              const coreProg = isApproved ? 1 : canBuildComponents ? Math.min(1, componentProgress / 0.72) : 0;
              const surfaceBg = canStyle || isApproved
                ? `rgba(8, 8, 10, ${(0.78 * styleProgress).toFixed(2)})`
                : 'transparent';

              return (
                <div
                  className="transition-colors duration-300"
                  style={{ backgroundColor: surfaceBg }}
                >
                  <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-8">
                    {/* Left Column */}
                    <div className="flex flex-col justify-between gap-8 lg:col-span-7">
                      <div className="space-y-6">
                        {/* Kicker */}
                        {!canType ? (
                          <div className="h-5 w-64 border border-dashed border-zinc-800/80" aria-hidden="true" />
                        ) : (
                          <div className="min-h-[1.25rem] font-mono text-xs tracking-wider">
                            {isApproved ? (
                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-zinc-400">
                                <span className="text-orange-400">{PORTFOLIO_DATA.owner.roleLabel}</span>
                                <span className="text-zinc-600" aria-hidden="true">/</span>
                                <span>{PORTFOLIO_DATA.owner.location}</span>
                                <span className="hidden sm:inline text-zinc-600" aria-hidden="true">/</span>
                                <span className="w-full sm:w-auto text-zinc-300">
                                  {PORTFOLIO_DATA.owner.availability}
                                </span>
                              </div>
                            ) : (
                              <span
                                className={
                                  canStyle && styleProgress > 0.25 ? 'text-orange-400' : 'text-zinc-400'
                                }
                              >
                                {kickerTyping?.visibleText ?? ''}
                                {kickerTyping?.caretVisible && (
                                  <span
                                    data-typing-caret-target="hero-frame:kicker"
                                    aria-hidden="true"
                                    className="ml-0.5 inline-block h-[1em] w-[2px] bg-purple-400 align-baseline"
                                  />
                                )}
                              </span>
                            )}
                          </div>
                        )}

                        {/* Display Headline */}
                        {!canType ? (
                          <div className="space-y-3 py-2" aria-hidden="true">
                            <div className="h-12 w-3/4 border border-dashed border-zinc-800/80" />
                            <div className="h-12 w-2/3 border border-dashed border-zinc-800/80" />
                            <div className="h-12 w-4/5 border border-dashed border-zinc-800/80" />
                          </div>
                        ) : (
                          <h1
                            aria-label={PORTFOLIO_DATA.hero.headlineLines.join(' ')}
                            className="font-display text-5xl font-extrabold uppercase leading-[0.9] tracking-tight sm:text-7xl lg:text-[5.25rem]"
                            style={{ textWrap: 'balance' }}
                          >
                            {renderHeroHeadline(
                              PORTFOLIO_DATA.hero.headlineLines,
                              headlineTyping,
                              isApproved,
                              canStyle,
                              styleProgress,
                              PORTFOLIO_DATA.hero.accentWord,
                            )}
                          </h1>
                        )}

                        {/* Hero Tagline */}
                        {!canType ? (
                          <div className="h-10 w-5/6 border border-dashed border-zinc-800/70" aria-hidden="true" />
                        ) : (
                          <p
                            className={`max-w-xl min-h-[2.75rem] text-base leading-relaxed sm:text-lg ${
                              canStyle || isApproved ? 'text-zinc-300' : 'text-zinc-400'
                            }`}
                          >
                            {isApproved ? PORTFOLIO_DATA.hero.description : (descTyping?.visibleText ?? '')}
                            {!isApproved && descTyping?.caretVisible && (
                              <span
                                data-typing-caret-target="hero-frame:description"
                                aria-hidden="true"
                                className="ml-0.5 inline-block h-[0.9em] w-[2px] bg-purple-400 align-baseline"
                              />
                            )}
                          </p>
                        )}
                      </div>

                      {/* Hero CTAs (wireframe -> typed text placeholder -> styled interactive links) */}
                      <div data-agent-target="hero-cta" className="min-h-[3rem]">
                        {!canType ? (
                          <div className="flex gap-4" aria-hidden="true">
                            <div className="h-12 w-44 border border-dashed border-zinc-800" />
                            <div className="h-12 w-40 border border-dashed border-zinc-800" />
                          </div>
                        ) : !canBuildComponents ? (
                          <div className="flex flex-wrap items-center gap-4">
                            <span
                              className={`inline-flex h-12 items-center border px-6 font-mono text-xs uppercase tracking-wider ${
                                canStyle && styleProgress > 0.5
                                  ? 'border-orange-500/60 bg-orange-500/20 text-white'
                                  : 'border-zinc-800 text-zinc-300'
                              }`}
                            >
                              {btnTyping?.visibleText || '\u00A0'}
                              {btnTyping?.caretVisible && (
                                <span
                                  data-typing-caret-target="hero-frame:button"
                                  aria-hidden="true"
                                  className="ml-0.5 inline-block h-[0.9em] w-[2px] bg-purple-400 align-baseline"
                                />
                              )}
                            </span>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center gap-4">
                            <a
                              href="#projects"
                              className="inline-flex h-12 items-center gap-2 bg-gradient-to-r from-red-600 to-orange-500 px-6 text-xs font-bold uppercase tracking-wider text-white transition-all duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0"
                            >
                              <span>{PORTFOLIO_DATA.hero.primaryCta}</span>
                              <ArrowDownRight className="h-4 w-4" />
                            </a>
                            <a
                              href="#contact"
                              className="inline-flex h-12 items-center gap-2 border border-zinc-700 bg-zinc-950/60 px-6 text-xs font-semibold uppercase tracking-wider text-zinc-100 transition-colors duration-150 hover:border-zinc-500 hover:bg-zinc-900 whitespace-nowrap shrink-0"
                            >
                              <span>{PORTFOLIO_DATA.hero.secondaryCta}</span>
                              <ArrowUpRight className="h-4 w-4 text-orange-400" />
                            </a>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right Column: Structural slot -> Geometric Core SVG drawn by Component Developer */}
                    <div className="lg:col-span-5">
                      <div
                        className={`flex h-full min-h-[290px] flex-col justify-between border p-5 transition-colors duration-300 ${
                          canStyle || isApproved
                            ? 'border-zinc-800/80 bg-[#050507]'
                            : 'border-dashed border-zinc-800/90 bg-transparent'
                        }`}
                      >
                        <div className="flex items-center justify-between font-mono text-[11px] text-zinc-500">
                          {canBuildComponents || isApproved ? (
                            <>
                              <span>{PORTFOLIO_DATA.owner.name}</span>
                              <span>01 / Geometric Core</span>
                            </>
                          ) : (
                            <span className="text-zinc-600">01 / GRAPHIC CORE REGION</span>
                          )}
                        </div>

                        <div
                          data-agent-target="hero-orbit-core"
                          className="relative my-4 flex flex-1 items-center justify-center"
                        >
                          {coreProg > 0 && (
                            <svg
                              viewBox="0 0 320 320"
                              className="h-60 w-60 sm:h-68 sm:w-68"
                              aria-hidden="true"
                            >
                              <defs>
                                <radialGradient id="heroCoreGlow" cx="50%" cy="50%" r="50%">
                                  <stop offset="0%" stopColor="#EF4444" stopOpacity="0.48" />
                                  <stop offset="55%" stopColor="#F97316" stopOpacity="0.16" />
                                  <stop offset="100%" stopColor="#050505" stopOpacity="0" />
                                </radialGradient>
                                <linearGradient id="strokeAccent" x1="0%" y1="0%" x2="100%" y2="100%">
                                  <stop offset="0%" stopColor="#EF4444" />
                                  <stop offset="100%" stopColor="#F97316" />
                                </linearGradient>
                              </defs>

                              <circle
                                cx="160"
                                cy="160"
                                r="132"
                                fill="url(#heroCoreGlow)"
                                opacity={0.25 + coreProg * 0.75}
                              />

                              <line
                                x1="20"
                                y1="160"
                                x2="300"
                                y2="160"
                                stroke="#27272A"
                                strokeWidth="1"
                                pathLength={100}
                                strokeDasharray="100"
                                strokeDashoffset={100 * (1 - Math.min(1, coreProg / 0.28))}
                              />
                              <line
                                x1="160"
                                y1="20"
                                x2="160"
                                y2="300"
                                stroke="#27272A"
                                strokeWidth="1"
                                pathLength={100}
                                strokeDasharray="100"
                                strokeDashoffset={100 * (1 - Math.min(1, coreProg / 0.28))}
                              />

                              <circle
                                cx="160"
                                cy="160"
                                r="116"
                                fill="none"
                                stroke="#3F3F46"
                                strokeWidth="1"
                                pathLength={100}
                                strokeDasharray="100"
                                strokeDashoffset={
                                  100 * (1 - Math.min(1, Math.max(0, (coreProg - 0.22) / 0.35)))
                                }
                              />

                              <circle
                                cx="160"
                                cy="160"
                                r="90"
                                fill="none"
                                stroke="url(#strokeAccent)"
                                strokeWidth="1.75"
                                pathLength={100}
                                strokeDasharray="100"
                                strokeDashoffset={
                                  100 * (1 - Math.min(1, Math.max(0, (coreProg - 0.52) / 0.3)))
                                }
                              />

                              <polygon
                                points="160,104 208,132 208,188 160,216 112,188 112,132"
                                fill="rgba(239,68,68,0.06)"
                                stroke="#F97316"
                                strokeWidth="1.2"
                                pathLength={100}
                                strokeDasharray="100"
                                strokeDashoffset={
                                  100 * (1 - Math.min(1, Math.max(0, (coreProg - 0.78) / 0.22)))
                                }
                              />

                              <circle
                                cx="160"
                                cy="160"
                                r="8"
                                fill="#EF4444"
                                opacity={0.4 + coreProg * 0.6}
                              />
                              <circle
                                cx="160"
                                cy="160"
                                r="20"
                                fill="none"
                                stroke="#EF4444"
                                strokeWidth="1"
                                strokeOpacity="0.6"
                              />
                            </svg>
                          )}
                        </div>

                        {canBuildComponents || isApproved ? (
                          <p className="font-mono text-[11px] leading-relaxed text-zinc-400">
                            {PORTFOLIO_DATA.hero.summaryNote}
                          </p>
                        ) : (
                          <div className="h-4 w-3/4 border border-dashed border-zinc-800/70" aria-hidden="true" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Hero Metrics Strip (appears strictly during component-building -> approved) */}
                  <div className="mt-10 border-t border-zinc-800/90 pt-6">
                    {canBuildComponents || isApproved ? (
                      <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
                        {PORTFOLIO_DATA.statistics.items.map((stat) => (
                          <div key={stat.id} className="space-y-1">
                            <div className="font-display text-3xl font-extrabold tracking-tight text-white tabular-nums sm:text-4xl">
                              {stat.value}
                            </div>
                            <div className="text-xs font-medium text-zinc-300">{stat.label}</div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-6 sm:grid-cols-4" aria-hidden="true">
                        {[0, 1, 2, 3].map((slot) => (
                          <div key={slot} className="h-12 border border-dashed border-zinc-800/70" />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            }}
          </ComponentShell>
        )}
      </div>

      {/* Horizontal Marquee Strip (only renders once Hero reaches component-building or approved) */}
      {(uiState.isComplete ||
        compState.stage === 'component-building' ||
        compState.stage === 'component-complete' ||
        compState.stage === 'inspecting' ||
        compState.stage === 'approved') && (
        <div className="border-t border-zinc-900 bg-[#08080A] py-3.5 overflow-hidden">
          <div className="animate-marquee">
            {[...PORTFOLIO_DATA.marqueeItems, ...PORTFOLIO_DATA.marqueeItems].map((item, idx) => (
              <div key={`${item}-${idx}`} className="flex items-center">
                <span className="px-6 font-display text-lg font-bold uppercase tracking-wider text-zinc-200 whitespace-nowrap">
                  {item}
                </span>
                <span aria-hidden="true" className="text-orange-500">
                  ◆
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
