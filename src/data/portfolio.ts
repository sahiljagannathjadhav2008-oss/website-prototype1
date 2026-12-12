/**
 * Editable portfolio configuration for Sahil Jadhav.
 * Update your name, headline, bio, statistics, projects, skills, and contact links here.
 */

export interface ProjectItem {
  id: string;
  name: string;
  category: string;
  description: string;
  highlights: string[];
  stack: string[];
  metricLabel: string;
  metricValue: string;
  accentColor: string;
  previewType: 'pdf-studio' | 'agent-system' | 'dev-toolkit';
  liveUrl: string | null;
  githubUrl: string | null;
  isPlaceholder?: boolean;
}

export interface StatItem {
  id: string;
  value: string;
  label: string;
  note: string;
  isPlaceholder: boolean;
}

export interface TechGroup {
  id: string;
  index: string;
  title: string;
  summary: string;
  items: string[];
}

export interface PrincipleItem {
  index: string;
  title: string;
  description: string;
}

export const PORTFOLIO_DATA = {
  owner: {
    name: 'Sahil Jadhav',
    wordmark: 'Sahil Jadhav',
    roleLabel: 'DEVELOPER / DIGITAL BUILDER',
    location: 'India',
    availability: 'Open to meaningful builds & collaborations',
  },

  hero: {
    headlineLines: ["LET'S BUILD", 'SOMETHING', 'IMPOSSIBLE.'],
    accentWord: 'IMPOSSIBLE.',
    description:
      'I build digital experiences, useful tools and ambitious ideas into something real.',
    primaryCta: 'EXPLORE MY WORK',
    secondaryCta: "LET'S CONNECT",
    summaryNote:
      'Focused on clean architecture, fast utility software, and expressive web engineering.',
  },

  marqueeItems: [
    'TYPESCRIPT',
    'REACT',
    'JAVASCRIPT',
    'HTML5 & CSS3',
    'CANVAS & SVG',
    'OFFLINE-FIRST TOOLS',
    'VITE',
    'GIT & ACTIONS',
  ],

  about: {
    headlineLines: ['LESS TALK.', 'MORE BUILD.'],
    leadParagraph:
      'I am a developer based in India who enjoys turning rough ideas into sharp, reliable digital products, practical browser tools, and creative interactive experiences.',
    highlightedPhrases: ['digital products', 'practical browser tools', 'creative interactive experiences'],
    secondaryParagraph:
      'I care about how software feels in the hands of a real user — fast startup, clear visual hierarchy, and thoughtful engineering underneath.',
    principles: [
      {
        index: '01',
        title: 'Build Useful Tools',
        description:
          'Software should solve real friction without bloat, unnecessary accounts, or heavy network dependencies.',
      },
      {
        index: '02',
        title: 'Craft With Clarity',
        description:
          'Every border, typographic scale, and transition exists to clarify what the user can do next.',
      },
      {
        index: '03',
        title: 'Ship To Learn',
        description:
          'Real feedback comes from putting working software into the browser and refining it step by step.',
      },
    ] satisfies PrincipleItem[],
  },

  statistics: {
    sectionTitle: 'FAST HANDS. REAL FOCUS.',
    disclaimer: 'Starter metrics — update these values in src/data/portfolio.ts with your exact milestones.',
    items: [
      {
        id: 'projects',
        value: '04+',
        label: 'Active & Completed Builds',
        note: 'Starter metric',
        isPlaceholder: true,
      },
      {
        id: 'technologies',
        value: '10+',
        label: 'Core Web Technologies',
        note: 'Starter metric',
        isPlaceholder: true,
      },
      {
        id: 'ideas',
        value: '15+',
        label: 'Experiments & Prototypes',
        note: 'Starter metric',
        isPlaceholder: true,
      },
      {
        id: 'focus',
        value: '100%',
        label: 'Client-Side & Offline Focus',
        note: 'Starter metric',
        isPlaceholder: true,
      },
    ] satisfies StatItem[],
  },

  projects: [
    {
      id: 'pdf-studio',
      name: 'PDF Studio',
      category: 'Offline PDF Toolkit',
      description:
        'A privacy-first, offline-capable browser PDF toolkit built to merge, split, compress, and organize PDF documents directly on the user device without server uploads.',
      highlights: [
        'Processes files locally in the browser for complete document privacy',
        'Clean multi-tool workflow for merge, split, reorder, and export',
        'Designed for instant responsiveness with zero account friction',
      ],
      stack: ['TypeScript', 'React', 'Client-Side PDF Engine', 'Tailwind CSS'],
      metricLabel: 'Processing',
      metricValue: '100% Offline',
      accentColor: '#EF4444',
      previewType: 'pdf-studio',
      liveUrl: null, // Configure your live deployment URL in src/data/portfolio.ts
      githubUrl: null, // Configure your GitHub repository URL in src/data/portfolio.ts
      isPlaceholder: false,
    },
    {
      id: 'agentic-portfolio',
      name: 'Agentic Canvas',
      category: 'Interactive Web Experience',
      description:
        'A multi-cursor autonomous web construction engine where five specialized agents draw layout frames, write headlines, and assemble components directly on the live page.',
      highlights: [
        'Deterministic choreography engine running at 60 FPS with zero backend requirements',
        'Live SVG stroke drawing, progressive typography, and selection wireframes',
        'Optional Supabase Realtime visitor layer separated cleanly from simulated agents',
      ],
      stack: ['TypeScript', 'React', 'Canvas 2D', 'SVG Motion'],
      metricLabel: 'Architecture',
      metricValue: 'Static SPA',
      accentColor: '#F97316',
      previewType: 'agent-system',
      liveUrl: null,
      githubUrl: null,
      isPlaceholder: true,
    },
    {
      id: 'workspace-utilities',
      name: 'Local Dev Utilities',
      category: 'Developer Productivity',
      description:
        'A modular template slot for your next shipped application, CLI utility, or open-source experiment. Edit src/data/portfolio.ts to add your own live builds.',
      highlights: [
        'Structured project schema for instant card and modal rendering',
        'Supports live deployment links and GitHub repository URLs',
        'Zero layout edits required when adding new projects',
      ],
      stack: ['Vite', 'TypeScript', 'Web APIs'],
      metricLabel: 'Template Slot',
      metricValue: 'Editable',
      accentColor: '#3B82F6',
      previewType: 'dev-toolkit',
      liveUrl: null,
      githubUrl: null,
      isPlaceholder: true,
    },
  ] satisfies ProjectItem[],

  techStack: {
    headline: 'THE TOOLKIT.',
    subtitle:
      'Technologies and web primitives I work with to design, structure, and ship static-first applications.',
    groups: [
      {
        id: 'frontend',
        index: '01',
        title: 'Frontend & Interface',
        summary: 'Component architecture, responsive layout systems, and accessible UI states.',
        items: ['React', 'TypeScript', 'HTML5', 'CSS3', 'Tailwind CSS'],
      },
      {
        id: 'motion',
        index: '02',
        title: 'Motion & Graphics',
        summary: 'Procedural vector animation, cursor physics, and hardware-accelerated transitions.',
        items: ['SVG Paths', 'Canvas 2D', 'requestAnimationFrame', 'CSS Transforms'],
      },
      {
        id: 'browser',
        index: '03',
        title: 'Browser Capabilities',
        summary: 'Local-first storage, file processing workflows, and client-side performance.',
        items: ['Web Storage', 'File & Blob APIs', 'Web Audio API', 'IntersectionObserver'],
      },
      {
        id: 'tooling',
        index: '04',
        title: 'Build & Delivery',
        summary: 'Modern bundler configuration, automated testing, and static deployment pipelines.',
        items: ['Vite', 'Node Test Runner', 'Git', 'GitHub Actions', 'GitHub Pages'],
      },
      {
        id: 'realtime',
        index: '05',
        title: 'Optional Collaboration',
        summary: 'Opt-in WebSocket presence and cursor broadcasting when credentials are supplied.',
        items: ['WebSockets', 'Supabase Realtime', 'Presence State'],
      },
      {
        id: 'craft',
        index: '06',
        title: 'Engineering Practices',
        summary: 'Clean separation of data, deterministic state logic, and accessible markup.',
        items: ['Semantic HTML', 'Reduced Motion', 'Modular TypeScript', 'WCAG Contrast'],
      },
    ] satisfies TechGroup[],
  },

  philosophy: {
    headlineLines: ['THINK BIG.', 'BUILD REAL.'],
    body: 'Ideas only earn their weight when someone can open a link, click a button, and feel the craft in real time.',
    calloutQuote: "IF IT ISN'T BUILT REAL, IT'S JUST AN IDEA.",
    calloutCaption: 'Design with intent. Engineer for speed. Ship into the real world.',
  },

  contact: {
    headlineLines: ["LET'S BUILD", 'SOMETHING', 'GREAT.'],
    description:
      'Have an ambitious tool, web experiment, or collaboration in mind? Reach out directly or configure your preferred social channels below.',
    email: '', // Set your contact email here, e.g. 'hello@sahiljadhav.dev'
    githubUrl: '', // Set your GitHub profile URL here, e.g. 'https://github.com/sahiljadhav'
    linkedinUrl: '', // Set your LinkedIn profile URL here
    xUrl: '', // Set your X / Twitter profile URL here
    orbitCaption: 'ALL FIVE BUILD AGENTS STANDING BY',
  },
};
