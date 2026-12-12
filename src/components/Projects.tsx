import React, { useEffect, useState } from 'react';
import { ArrowUpRight, ExternalLink, FolderGit2, Layers, X } from 'lucide-react';
import { createInitialComponentState } from '../agents/constructionState';
import type { TargetId } from '../agents/types';
import type { OrchestratorUIState } from '../agents/useAgentOrchestrator';
import { PORTFOLIO_DATA, type ProjectItem } from '../data/portfolio';
import { ComponentShell } from './ComponentBuilder';

interface ProjectsProps {
  uiState: OrchestratorUIState;
}

const PROJECT_TARGET_MAP: Record<string, TargetId> = {
  'pdf-studio': 'project-0',
  'agentic-portfolio': 'project-1',
  'workspace-utilities': 'project-2',
};

const ProjectArtwork: React.FC<{ project: ProjectItem; revealProgress: number }> = ({
  project,
  revealProgress,
}) => {
  const dashOffset = (1 - Math.min(1, revealProgress)) * 100;

  if (project.previewType === 'pdf-studio') {
    return (
      <svg viewBox="0 0 360 210" className="h-full w-full" aria-hidden="true">
        <rect width="360" height="210" fill="#09090C" />
        <path d="M0 42H360M0 105H360M0 168H360" stroke="#18181B" strokeWidth="1" />
        <path d="M90 0V210M180 0V210M270 0V210" stroke="#18181B" strokeWidth="1" />
        <rect
          x="44"
          y="34"
          width="112"
          height="142"
          fill="#111115"
          stroke="#3F3F46"
          strokeWidth="1.2"
          pathLength={100}
          strokeDasharray="100"
          strokeDashoffset={dashOffset}
        />
        {revealProgress > 0.3 && (
          <>
            <rect x="60" y="54" width="54" height="8" fill="#EF4444" />
            <rect x="60" y="74" width="80" height="5" fill="#52525B" />
            <rect x="60" y="86" width="66" height="5" fill="#3F3F46" />
            <rect x="60" y="98" width="74" height="5" fill="#3F3F46" />
          </>
        )}
        <rect
          x="204"
          y="48"
          width="112"
          height="128"
          fill="#141419"
          stroke="#F97316"
          strokeWidth="1.2"
          pathLength={100}
          strokeDasharray="100"
          strokeDashoffset={dashOffset}
        />
        {revealProgress > 0.55 && (
          <>
            <path d="M162 105H198" stroke="#F97316" strokeWidth="1.5" strokeDasharray="4 3" />
            <polygon points="198,105 190,100 190,110" fill="#F97316" />
            <text x="220" y="84" fill="#F4F4F5" fontSize="13" fontFamily="monospace" fontWeight="700">
              OFFLINE PDF
            </text>
            <text x="220" y="106" fill="#A1A1AA" fontSize="10" fontFamily="monospace">
              MERGE · SPLIT
            </text>
            <text x="220" y="124" fill="#A1A1AA" fontSize="10" fontFamily="monospace">
              ZERO UPLOAD
            </text>
          </>
        )}
      </svg>
    );
  }

  if (project.previewType === 'agent-system') {
    return (
      <svg viewBox="0 0 360 210" className="h-full w-full" aria-hidden="true">
        <rect width="360" height="210" fill="#09090C" />
        <circle
          cx="180"
          cy="105"
          r="72"
          fill="none"
          stroke="#27272A"
          strokeWidth="1"
          pathLength={100}
          strokeDasharray="100"
          strokeDashoffset={dashOffset}
        />
        <circle
          cx="180"
          cy="105"
          r="46"
          fill="none"
          stroke="#F97316"
          strokeWidth="1.2"
          pathLength={100}
          strokeDasharray="100"
          strokeDashoffset={dashOffset}
        />
        {revealProgress > 0.45 && (
          <>
            <circle cx="122" cy="72" r="5" fill="#F97316" />
            <circle cx="242" cy="74" r="5" fill="#A855F7" />
            <circle cx="236" cy="144" r="5" fill="#22C55E" />
            <circle cx="126" cy="142" r="5" fill="#3B82F6" />
            <circle cx="180" cy="40" r="5" fill="#EF4444" />
            <circle cx="180" cy="105" r="9" fill="#EF4444" />
          </>
        )}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 210" className="h-full w-full" aria-hidden="true">
      <rect width="360" height="210" fill="#09090C" />
      <rect
        x="42"
        y="40"
        width="276"
        height="130"
        fill="#101014"
        stroke="#27272A"
        strokeWidth="1.2"
        pathLength={100}
        strokeDasharray="100"
        strokeDashoffset={dashOffset}
      />
      {revealProgress > 0.45 && (
        <>
          <rect x="58" y="58" width="120" height="10" fill="#3B82F6" />
          <rect x="58" y="82" width="220" height="6" fill="#3F3F46" />
          <rect x="58" y="96" width="188" height="6" fill="#27272A" />
          <rect x="58" y="122" width="90" height="26" fill="none" stroke="#3B82F6" strokeWidth="1" />
          <text x="73" y="139" fill="#93C5FD" fontSize="10" fontFamily="monospace">
            EDITABLE
          </text>
        </>
      )}
    </svg>
  );
};

export const Projects: React.FC<ProjectsProps> = ({ uiState }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [configNotice, setConfigNotice] = useState<string | null>(null);

  const headerState =
    uiState.componentStates.get('projects-header') ?? createInitialComponentState('projects-header');
  const headerStyle = uiState.stylingStates.get('projects-header');
  const headerSelection = uiState.selectionBoxes.get('projects-header');

  const categories = ['All', ...Array.from(new Set(PORTFOLIO_DATA.projects.map((p) => p.category)))];
  const filteredProjects =
    selectedCategory === 'All'
      ? PORTFOLIO_DATA.projects
      : PORTFOLIO_DATA.projects.filter((p) => p.category === selectedCategory);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleOpenExternal = (url: string | null, label: string) => {
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
      setConfigNotice(null);
    } else {
      setConfigNotice(`${label} URL is not configured yet. Add it in src/data/portfolio.ts.`);
    }
  };

  return (
    <section
      id="projects"
      className="scroll-mt-20 border-b border-zinc-900 bg-[#050505] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ComponentShell
          targetId="projects-header"
          componentState={headerState}
          stylingState={headerStyle}
          selectionBox={headerSelection}
          isComplete={uiState.isComplete}
          emptyMinHeightClass="min-h-[120px]"
          className="p-2"
        >
          {({ canType, canStyle, canBuildComponents, isApproved, styleProgress }) => {
            const kickerTyping = uiState.fieldTyping.get('projects-header:kicker');
            const titleTyping = uiState.fieldTyping.get('projects-header:title');
            const titleLines = (
              isApproved ? "THINGS I'VE\nSHIPPED." : (titleTyping?.visibleText ?? '')
            ).split('\n');

            return (
              <div className="flex flex-col justify-between gap-6 border-b border-zinc-800/90 pb-8 md:flex-row md:items-end">
                <div>
                  {canType ? (
                    <div className="min-h-[1rem] font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">
                      {isApproved ? '03. Selected Work' : (kickerTyping?.visibleText ?? '')}
                      {!isApproved && kickerTyping?.caretVisible && (
                        <span
                          data-typing-caret-target="projects-header:kicker"
                          aria-hidden="true"
                          className="ml-0.5 inline-block h-[1em] w-[2px] bg-purple-400 align-baseline"
                        />
                      )}
                    </div>
                  ) : (
                    <div className="h-4 w-36 border border-dashed border-zinc-800" aria-hidden="true" />
                  )}

                  {canType ? (
                    <h2
                      aria-label="Things I've shipped"
                      className="mt-3 font-display text-5xl font-extrabold uppercase leading-[0.9] tracking-tight sm:text-7xl"
                      style={{ textWrap: 'balance' }}
                    >
                      <span className={canStyle || isApproved ? 'text-white' : 'text-zinc-200'}>
                        {titleLines[0] ?? ''}{' '}
                      </span>
                      <span
                        className={
                          isApproved || (canStyle && styleProgress > 0.4)
                            ? 'text-red-500'
                            : 'text-zinc-300'
                        }
                      >
                        {titleLines[1] ?? ''}
                      </span>
                      {!isApproved && titleTyping?.caretVisible && (
                        <span
                          data-typing-caret-target="projects-header:title"
                          aria-hidden="true"
                          className="ml-0.5 inline-block h-[0.82em] w-[3px] bg-purple-400 align-baseline"
                        />
                      )}
                    </h2>
                  ) : (
                    <div className="mt-3 h-14 w-80 border border-dashed border-zinc-800" aria-hidden="true" />
                  )}
                </div>

                {canBuildComponents || isApproved ? (
                  <div
                    role="group"
                    aria-label="Filter projects by category"
                    className="flex flex-wrap gap-1 border border-zinc-800/90 bg-[#0B0B0E] p-1 md:shrink-0 lg:flex-nowrap"
                  >
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-2.5 py-1.5 text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          selectedCategory === cat
                            ? 'bg-zinc-100 text-black'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="h-10 w-64 border border-dashed border-zinc-800/80" aria-hidden="true" />
                )}
              </div>
            );
          }}
        </ComponentShell>

        {/* Project Cards: each stays COMPLETELY UNMOUNTED ('hidden') until the previous card is APPROVED */}
        <div data-agent-target="projects-list" className="mt-10 min-h-[260px] space-y-6">
          {filteredProjects.map((project) => {
            const targetId = PROJECT_TARGET_MAP[project.id] ?? 'project-0';
            const cardState =
              uiState.componentStates.get(targetId) ?? createInitialComponentState(targetId);
            const cardStyle = uiState.stylingStates.get(targetId);
            const cardSelection = uiState.selectionBoxes.get(targetId);

            const titleTyping = uiState.fieldTyping.get(`${targetId}:title`);
            const descTyping = uiState.fieldTyping.get(`${targetId}:description`);
            const metaTyping = uiState.fieldTyping.get(`${targetId}:meta`);
            const metricTyping = uiState.fieldTyping.get(`${targetId}:metric`);
            const buttonTyping = uiState.fieldTyping.get(`${targetId}:button`);

            return (
              <ComponentShell
                key={project.id}
                targetId={targetId}
                componentState={cardState}
                stylingState={cardStyle}
                selectionBox={cardSelection}
                isComplete={uiState.isComplete}
                unmountWhenHidden={true}
              >
                {({
                  canType,
                  canStyle,
                  canBuildComponents,
                  isApproved,
                  styleProgress,
                  componentProgress,
                }) => {
                  const bgColor =
                    canStyle || isApproved
                      ? `rgba(9, 9, 12, ${(cardStyle?.surfaceFillOpacity ?? 1).toFixed(2)})`
                      : '#050505';
                  const borderColor =
                    canStyle || isApproved
                      ? `rgba(63, 63, 70, ${(0.35 + (cardStyle?.borderEmphasisProgress ?? 1) * 0.65).toFixed(2)})`
                      : '#27272A';
                  const artReveal = isApproved ? 1 : canBuildComponents ? Math.min(1, componentProgress / 0.62) : 0;

                  return (
                    <article
                      data-project-id={project.id}
                      data-project-stage={isApproved ? 'approved' : cardState.stage}
                      className="group grid grid-cols-1 gap-6 border p-6 transition-colors duration-200 lg:grid-cols-12 lg:items-center lg:p-8"
                      style={{
                        backgroundColor: bgColor,
                        borderColor,
                      }}
                    >
                      {/* Left Column: Structural Wireframe -> Progressive SVG Artwork */}
                      <div
                        className={`overflow-hidden border aspect-[16/10] lg:col-span-4 ${
                          canBuildComponents || isApproved
                            ? 'border-zinc-800 bg-[#050507]'
                            : 'border-dashed border-zinc-800/80 bg-transparent'
                        }`}
                      >
                        {artReveal > 0 ? (
                          <ProjectArtwork project={project} revealProgress={artReveal} />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center font-mono text-[10px] uppercase tracking-widest text-zinc-700">
                            {canType ? 'ARTWORK SLOT' : '01 · FRAME'}
                          </div>
                        )}
                      </div>

                      {/* Middle Column: Empty Wireframe -> Monochrome Typing -> Visual Styling -> Interactive Button */}
                      <div className="space-y-4 lg:col-span-6">
                        {!canType ? (
                          <div className="space-y-3 py-1" aria-hidden="true">
                            <div className="h-3.5 w-2/3 border border-dashed border-zinc-800/80" />
                            <div className="h-9 w-1/2 border border-dashed border-zinc-800/80" />
                            <div className="h-12 w-full border border-dashed border-zinc-800/70" />
                            <div className="h-9 w-36 border border-dashed border-zinc-800/70" />
                          </div>
                        ) : (
                          <>
                            {/* Category & Stack Meta */}
                            <div className="flex min-h-[1.25rem] flex-wrap items-center gap-2 font-mono text-xs text-zinc-400">
                              {isApproved ? (
                                <>
                                  <span style={{ color: project.accentColor }}>{project.category}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{project.stack.join(' · ')}</span>
                                  {project.isPlaceholder && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="text-zinc-500">Editable slot</span>
                                    </>
                                  )}
                                </>
                              ) : canStyle ? (
                                <>
                                  <span
                                    style={{
                                      color: styleProgress > 0.35 ? project.accentColor : '#A1A1AA',
                                    }}
                                  >
                                    {project.category}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-zinc-400">{project.stack.join(' · ')}</span>
                                </>
                              ) : (
                                <span className="text-zinc-400">
                                  {metaTyping?.visibleText ?? ''}
                                  {metaTyping?.caretVisible && (
                                    <span
                                      data-typing-caret-target={`${targetId}:meta`}
                                      aria-hidden="true"
                                      className="ml-0.5 inline-block h-[1em] w-[2px] bg-purple-400 align-baseline"
                                    />
                                  )}
                                </span>
                              )}
                            </div>

                            {/* Project Heading */}
                            <h3
                              className={`min-h-[2.5rem] font-display text-4xl font-extrabold uppercase tracking-tight sm:text-5xl ${
                                canStyle || isApproved ? 'text-white' : 'text-zinc-200'
                              }`}
                            >
                              <span>
                                {isApproved
                                  ? project.name
                                  : canStyle
                                    ? project.name
                                    : (titleTyping?.visibleText ?? '')}
                              </span>
                              {!isApproved && titleTyping?.caretVisible && (
                                <span
                                  data-typing-caret-target={`${targetId}:title`}
                                  aria-hidden="true"
                                  className="ml-0.5 inline-block h-[0.8em] w-[3px] bg-purple-400 align-baseline"
                                />
                              )}
                            </h3>

                            {/* Description */}
                            <p
                              className={`min-h-[3.25rem] text-sm leading-relaxed sm:text-base ${
                                canStyle || isApproved ? 'text-zinc-300' : 'text-zinc-400'
                              }`}
                            >
                              {isApproved ? project.description : (descTyping?.visibleText ?? '')}
                              {!isApproved && descTyping?.caretVisible && (
                                <span
                                  data-typing-caret-target={`${targetId}:description`}
                                  aria-hidden="true"
                                  className="ml-0.5 inline-block h-[0.9em] w-[2px] bg-purple-400 align-baseline"
                                />
                              )}
                            </p>

                            {/* Button Region (text label during typing -> styled button frame during styling -> live interactive button during component-building) */}
                            <div className="flex min-h-[2.75rem] flex-wrap items-center gap-4 pt-1">
                              {canBuildComponents || isApproved ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setConfigNotice(null);
                                      setActiveProject(project);
                                    }}
                                    className="inline-flex h-10 items-center gap-2 border border-zinc-700 bg-zinc-900/70 px-4 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:border-orange-500 hover:text-orange-400 whitespace-nowrap shrink-0 cursor-pointer"
                                  >
                                    <Layers className="h-3.5 w-3.5" />
                                    <span>Inspect Project</span>
                                  </button>

                                  {project.githubUrl && (
                                    <a
                                      href={project.githubUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-white whitespace-nowrap shrink-0"
                                    >
                                      <FolderGit2 className="h-3.5 w-3.5" />
                                      <span>Source Code</span>
                                      <ArrowUpRight className="h-3.5 w-3.5" />
                                    </a>
                                  )}
                                </>
                              ) : (
                                (buttonTyping?.visibleText || canStyle) && (
                                  <span
                                    className={`inline-flex h-10 items-center border px-4 font-mono text-xs uppercase tracking-wider ${
                                      canStyle && styleProgress > 0.6
                                        ? 'border-zinc-700 bg-zinc-900/50 text-zinc-200'
                                        : 'border-dashed border-zinc-800 text-zinc-400'
                                    }`}
                                  >
                                    {canStyle ? 'Inspect Project' : buttonTyping?.visibleText}
                                    {buttonTyping?.caretVisible && (
                                      <span
                                        data-typing-caret-target={`${targetId}:button`}
                                        aria-hidden="true"
                                        className="ml-0.5 inline-block h-[0.9em] w-[2px] bg-purple-400 align-baseline"
                                      />
                                    )}
                                  </span>
                                )
                              )}
                            </div>
                          </>
                        )}
                      </div>

                      {/* Right Column: Metric */}
                      <div className="flex flex-row items-baseline justify-between border-t border-zinc-800/80 pt-4 lg:col-span-2 lg:flex-col lg:items-end lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                        {!canType ? (
                          <div className="h-12 w-24 border border-dashed border-zinc-800/70" aria-hidden="true" />
                        ) : isApproved || canStyle ? (
                          <>
                            <span className="font-mono text-xs uppercase tracking-wider text-zinc-500">
                              {project.metricLabel}
                            </span>
                            <span
                              className="font-display text-3xl font-extrabold uppercase tracking-tight tabular-nums"
                              style={{ color: styleProgress > 0.5 || isApproved ? '#FFFFFF' : '#A1A1AA' }}
                            >
                              {project.metricValue}
                            </span>
                          </>
                        ) : (
                          <span className="font-mono text-xs text-zinc-400">
                            {metricTyping?.visibleText ?? ''}
                            {metricTyping?.caretVisible && (
                              <span
                                data-typing-caret-target={`${targetId}:metric`}
                                aria-hidden="true"
                                className="ml-0.5 inline-block h-[0.9em] w-[2px] bg-purple-400 align-baseline"
                              />
                            )}
                          </span>
                        )}
                      </div>
                    </article>
                  );
                }}
              </ComponentShell>
            );
          })}
        </div>
      </div>

      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="w-full max-w-2xl border border-zinc-700 bg-[#0A0A0D] p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-zinc-800 pb-4">
              <div>
                <div className="font-mono text-xs text-orange-400">
                  {activeProject.category} · {activeProject.metricValue}
                </div>
                <h3
                  id="project-modal-title"
                  className="mt-1 font-display text-4xl font-extrabold uppercase tracking-tight text-white"
                >
                  {activeProject.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close project details"
                className="flex h-10 w-10 items-center justify-center border border-zinc-800 text-zinc-400 transition-colors hover:border-zinc-600 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              <div className="overflow-hidden border border-zinc-800 aspect-[16/9]">
                <ProjectArtwork project={activeProject} revealProgress={1} />
              </div>

              <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
                {activeProject.description}
              </p>

              <div>
                <h4 className="font-mono text-xs uppercase tracking-wider text-zinc-400">
                  Key Capabilities
                </h4>
                <ul className="mt-2.5 space-y-2 text-sm text-zinc-300">
                  {activeProject.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-orange-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-zinc-800 pt-4">
                <div className="font-mono text-xs text-zinc-400">
                  Stack: {activeProject.stack.join(' · ')}
                </div>

                {configNotice && (
                  <p className="mt-3 border border-orange-500/40 bg-orange-500/10 px-3 py-2 font-mono text-xs text-orange-300">
                    {configNotice}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => handleOpenExternal(activeProject.liveUrl, 'Live project')}
                    className="inline-flex h-10 items-center gap-2 bg-gradient-to-r from-red-600 to-orange-500 px-4 text-xs font-semibold uppercase tracking-wider text-white cursor-pointer"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>{activeProject.liveUrl ? 'Open Live Build' : 'Live URL Pending'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenExternal(activeProject.githubUrl, 'GitHub repository')}
                    className="inline-flex h-10 items-center gap-2 border border-zinc-700 bg-zinc-900 px-4 text-xs font-semibold uppercase tracking-wider text-zinc-200 hover:border-zinc-500 cursor-pointer"
                  >
                    <FolderGit2 className="h-3.5 w-3.5" />
                    <span>{activeProject.githubUrl ? 'View Repository' : 'Repo URL Pending'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
