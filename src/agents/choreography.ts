import { PORTFOLIO_DATA } from '../data/portfolio';
import { buildProjectSequenceTasks } from './projectSequence';
import type { AgentProfile, BuildPhase, TargetId, TaskDefinition } from './types';

export const AGENT_PROFILES: AgentProfile[] = [
  {
    id: 'structure',
    name: 'Structure Designer',
    shortLabel: 'STRUCTURE DESIGNER',
    role: 'Containers, Grids & Wireframes',
    color: '#F97316',
    glowColor: 'rgba(249, 115, 22, 0.34)',
    orbitTrackIndex: 0,
    orbitRadiusFactor: 0.78,
    orbitPhaseRad: 0,
    orbitSpeedRadPerSec: 0.54,
  },
  {
    id: 'typographer',
    name: 'Typographer',
    shortLabel: 'TYPOGRAPHER',
    role: 'Progressive Copy & Caret',
    color: '#A855F7',
    glowColor: 'rgba(168, 85, 247, 0.34)',
    orbitTrackIndex: 1,
    orbitRadiusFactor: 0.96,
    orbitPhaseRad: (Math.PI * 2) / 5,
    orbitSpeedRadPerSec: 0.54,
  },
  {
    id: 'visual',
    name: 'Visual Designer',
    shortLabel: 'VISUAL DESIGNER',
    role: 'Color, Contrast & Identity',
    color: '#22C55E',
    glowColor: 'rgba(34, 197, 94, 0.34)',
    orbitTrackIndex: 1,
    orbitRadiusFactor: 0.96,
    orbitPhaseRad: ((Math.PI * 2) / 5) * 2,
    orbitSpeedRadPerSec: 0.54,
  },
  {
    id: 'developer',
    name: 'Component Developer',
    shortLabel: 'COMPONENT DEV',
    role: 'SVG Graphics & Interactions',
    color: '#3B82F6',
    glowColor: 'rgba(59, 130, 246, 0.34)',
    orbitTrackIndex: 2,
    orbitRadiusFactor: 1.16,
    orbitPhaseRad: ((Math.PI * 2) / 5) * 3,
    orbitSpeedRadPerSec: 0.54,
  },
  {
    id: 'inspector',
    name: 'Quality Inspector',
    shortLabel: 'QUALITY INSPECTOR',
    role: 'Visual QA & Signoff',
    color: '#EF4444',
    glowColor: 'rgba(239, 68, 68, 0.36)',
    orbitTrackIndex: 2,
    orbitRadiusFactor: 1.16,
    orbitPhaseRad: ((Math.PI * 2) / 5) * 4,
    orbitSpeedRadPerSec: 0.54,
  },
];

function createSectionPipeline(options: {
  prefix: string;
  phase: BuildPhase;
  componentId: TargetId;
  labelNoun: string;
  dependsOn: string;
  durations: { structure: number; typing: number; styling: number; component: number; inspect: number };
  typingSegments: TaskDefinition['typingSegments'];
}): { tasks: TaskDefinition[]; lastTaskId: string } {
  const { prefix, phase, componentId, labelNoun, dependsOn, durations, typingSegments } = options;
  const sId = `${prefix}-structure`;
  const tId = `${prefix}-typing`;
  const vId = `${prefix}-styling`;
  const dId = `${prefix}-component`;
  const iId = `${prefix}-inspect`;

  const tasks: TaskDefinition[] = [
    {
      id: sId,
      phase,
      agentId: 'structure',
      targetId: componentId,
      componentId,
      kind: 'build_structure',
      label: `Building ${labelNoun} container`,
      completionLabel: 'Container complete',
      dependsOn: [dependsOn],
      durationMs: durations.structure,
      priority: 2,
    },
    {
      id: tId,
      phase,
      agentId: 'typographer',
      targetId: componentId,
      componentId,
      kind: 'type_content',
      label: `Writing ${labelNoun} text`,
      completionLabel: 'Content complete',
      dependsOn: [sId],
      durationMs: durations.typing,
      priority: 2,
      typingSegments,
    },
    {
      id: vId,
      phase,
      agentId: 'visual',
      targetId: componentId,
      componentId,
      kind: 'apply_styling',
      label: `Styling ${labelNoun}`,
      completionLabel: 'Visual identity applied',
      dependsOn: [tId],
      durationMs: durations.styling,
      priority: 2,
    },
    {
      id: dId,
      phase,
      agentId: 'developer',
      targetId: componentId,
      componentId,
      kind: 'build_component',
      label: `Wiring ${labelNoun} components`,
      completionLabel: 'Components ready',
      dependsOn: [vId],
      durationMs: durations.component,
      priority: 2,
    },
    {
      id: iId,
      phase,
      agentId: 'inspector',
      targetId: componentId,
      componentId,
      kind: 'inspect_component',
      label: `Inspecting ${labelNoun}`,
      completionLabel: 'Component approved',
      dependsOn: [dId],
      durationMs: durations.inspect,
      priority: 2,
    },
  ];

  return { tasks, lastTaskId: iId };
}

function buildChoreography(): TaskDefinition[] {
  const tasks: TaskDefinition[] = [
    {
      id: 'orbit-gather-all',
      phase: 'orbit-intro',
      agentId: 'structure',
      targetId: 'hero-orbit-core',
      componentId: 'hero-frame',
      kind: 'orbit_gather',
      label: 'Initializing build crew',
      completionLabel: 'Crew ready',
      dependsOn: [],
      durationMs: 700,
      priority: 1,
    },
  ];

  // HERO: 5-stage pipeline
  const heroPipe = createSectionPipeline({
    prefix: 'hero',
    phase: 'hero',
    componentId: 'hero-frame',
    labelNoun: 'hero',
    dependsOn: 'orbit-gather-all',
    durations: { structure: 1050, typing: 2250, styling: 950, component: 1350, inspect: 850 },
    typingSegments: [
      {
        field: 'kicker',
        text: `${PORTFOLIO_DATA.owner.roleLabel} / ${PORTFOLIO_DATA.owner.location} / ${PORTFOLIO_DATA.owner.availability}`,
        weight: 0.16,
      },
      {
        field: 'title',
        text: PORTFOLIO_DATA.hero.headlineLines.join('\n'),
        weight: 0.44,
      },
      {
        field: 'description',
        text: PORTFOLIO_DATA.hero.description,
        weight: 0.24,
      },
      {
        field: 'button',
        text: `${PORTFOLIO_DATA.hero.primaryCta} · ${PORTFOLIO_DATA.hero.secondaryCta}`,
        weight: 0.16,
      },
    ],
  });
  tasks.push(...heroPipe.tasks);

  // ABOUT SECTION
  const aboutPipe = createSectionPipeline({
    prefix: 'about',
    phase: 'about',
    componentId: 'about-section',
    labelNoun: 'about',
    dependsOn: heroPipe.lastTaskId,
    durations: { structure: 700, typing: 1450, styling: 700, component: 750, inspect: 650 },
    typingSegments: [
      {
        field: 'title',
        text: PORTFOLIO_DATA.about.headlineLines.join('\n'),
        weight: 0.34,
      },
      {
        field: 'description',
        text: PORTFOLIO_DATA.about.leadParagraph,
        weight: 0.46,
      },
      {
        field: 'extra',
        text: PORTFOLIO_DATA.about.secondaryParagraph,
        weight: 0.2,
      },
    ],
  });
  tasks.push(...aboutPipe.tasks);

  // STATISTICS SECTION
  const statsPipe = createSectionPipeline({
    prefix: 'stats',
    phase: 'stats',
    componentId: 'stats-section',
    labelNoun: 'metrics',
    dependsOn: aboutPipe.lastTaskId,
    durations: { structure: 650, typing: 1150, styling: 650, component: 700, inspect: 600 },
    typingSegments: [
      {
        field: 'title',
        text: PORTFOLIO_DATA.statistics.sectionTitle,
        weight: 0.48,
      },
      {
        field: 'description',
        text: PORTFOLIO_DATA.statistics.disclaimer,
        weight: 0.52,
      },
    ],
  });
  tasks.push(...statsPipe.tasks);

  // PROJECTS HEADER
  const projectsHeaderPipe = createSectionPipeline({
    prefix: 'projects-header',
    phase: 'work',
    componentId: 'projects-header',
    labelNoun: 'projects header',
    dependsOn: statsPipe.lastTaskId,
    durations: { structure: 550, typing: 850, styling: 550, component: 600, inspect: 550 },
    typingSegments: [
      {
        field: 'kicker',
        text: '03. Selected Work',
        weight: 0.35,
      },
      {
        field: 'title',
        text: "THINGS I'VE\nSHIPPED.",
        weight: 0.65,
      },
    ],
  });
  tasks.push(...projectsHeaderPipe.tasks);

  // PROJECTS 01 -> 02 -> 03 (STRICTLY SEQUENTIAL)
  const projectSeq = buildProjectSequenceTasks(projectsHeaderPipe.lastTaskId);
  tasks.push(...projectSeq.tasks);

  // TECH STACK SECTION
  const stackPipe = createSectionPipeline({
    prefix: 'stack',
    phase: 'stack',
    componentId: 'stack-section',
    labelNoun: 'tech toolkit',
    dependsOn: projectSeq.lastTaskId,
    durations: { structure: 650, typing: 1050, styling: 650, component: 750, inspect: 600 },
    typingSegments: [
      {
        field: 'title',
        text: PORTFOLIO_DATA.techStack.headline,
        weight: 0.42,
      },
      {
        field: 'description',
        text: PORTFOLIO_DATA.techStack.subtitle,
        weight: 0.58,
      },
    ],
  });
  tasks.push(...stackPipe.tasks);

  // PHILOSOPHY SECTION
  const philosophyPipe = createSectionPipeline({
    prefix: 'philosophy',
    phase: 'philosophy',
    componentId: 'philosophy-section',
    labelNoun: 'philosophy',
    dependsOn: stackPipe.lastTaskId,
    durations: { structure: 600, typing: 1150, styling: 650, component: 700, inspect: 600 },
    typingSegments: [
      {
        field: 'title',
        text: PORTFOLIO_DATA.philosophy.headlineLines.join('\n'),
        weight: 0.42,
      },
      {
        field: 'description',
        text: PORTFOLIO_DATA.philosophy.body,
        weight: 0.33,
      },
      {
        field: 'extra',
        text: PORTFOLIO_DATA.philosophy.calloutQuote,
        weight: 0.25,
      },
    ],
  });
  tasks.push(...philosophyPipe.tasks);

  // CONTACT PANEL
  const contactPipe = createSectionPipeline({
    prefix: 'contact',
    phase: 'contact',
    componentId: 'contact-panel',
    labelNoun: 'contact',
    dependsOn: philosophyPipe.lastTaskId,
    durations: { structure: 680, typing: 1250, styling: 650, component: 850, inspect: 650 },
    typingSegments: [
      {
        field: 'title',
        text: PORTFOLIO_DATA.contact.headlineLines.join('\n'),
        weight: 0.55,
      },
      {
        field: 'description',
        text: PORTFOLIO_DATA.contact.description,
        weight: 0.45,
      },
    ],
  });
  tasks.push(...contactPipe.tasks);

  // FOOTER WORDMARK
  const footerPipe = createSectionPipeline({
    prefix: 'footer',
    phase: 'contact',
    componentId: 'footer-wordmark',
    labelNoun: 'footer',
    dependsOn: contactPipe.lastTaskId,
    durations: { structure: 500, typing: 750, styling: 500, component: 550, inspect: 550 },
    typingSegments: [
      {
        field: 'title',
        text: PORTFOLIO_DATA.owner.name.toUpperCase(),
        weight: 1.0,
      },
    ],
  });
  tasks.push(...footerPipe.tasks);

  return tasks;
}

export const CHOREOGRAPHY_TASKS: TaskDefinition[] = buildChoreography();
