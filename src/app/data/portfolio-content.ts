export type StudioTabId = 'philosophy' | 'pipeline' | 'stack';

export interface StudioTab {
  readonly id: StudioTabId;
  readonly label: string;
}

export interface PipelineStage {
  readonly step: string;
  readonly title: string;
  readonly file: string;
  readonly human: string;
  readonly ai: string;
}

export interface StackCard {
  readonly eyebrow: string;
  readonly title: string;
  readonly description: string;
  readonly tone: 'primary' | 'secondary';
}

export const PORTFOLIO_PROFILE = {
  brand: 'Precision Studio',
  eyebrow: 'Frontend Engineer · 5 Years Angular · Fullstack Context',
  headlinePrimary: 'Built with Expertise.',
  headlineAccent: 'Accelerated by AI.',
  summary:
    'A portfolio engineered like a production system: strict TypeScript, Angular SSR prerendering, automated accessibility gates, and Cloudflare Edge previews on every Pull Request.',
  footerText: 'Built with Angular SSR & Cloudflare Workers · AI-assisted, human-architected',
} as const;

export const STUDIO_TABS: readonly StudioTab[] = [
  { id: 'philosophy', label: 'Human vs. AI Matrix' },
  { id: 'pipeline', label: 'Cloudflare & CI/CD' },
  { id: 'stack', label: 'Angular + Fullstack' },
];

export const HUMAN_EXPERTISE_POINTS: readonly string[] = [
  'Defining Angular Signals, SSR hydration boundaries & bundle budgets',
  'Designing accessible semantic HTML & keyboard-first UX',
  'Understanding backend APIs, auth flows & database trade-offs',
  'Reviewing every PR diff & Cloudflare preview URL before merging to main',
];

export const AI_TOOL_POINTS: readonly string[] = [
  'Drafting feature branches from scoped GitHub Issues (ai-task)',
  'Scaffolding unit tests & Playwright + axe-core accessibility specs',
  'Running automated PR architecture audits against AGENTS.md',
  'Freeing human focus for UX, architecture & product polish',
];

export const PIPELINE_STAGES: readonly PipelineStage[] = [
  {
    step: '01',
    title: 'Rules & Guardrails',
    file: 'AGENTS.md + architecture.md',
    human:
      'Defined strict Angular Standalone, Signals, SSR safety (afterNextRender / isPlatformBrowser), and bundle size budgets.',
    ai: 'Reads repository rules and skills before writing a single line of code.',
  },
  {
    step: '02',
    title: 'Issue-to-PR Agent',
    file: '.github/workflows/ai-implement.yml',
    human:
      'Scopes the feature in a GitHub Issue labeled ai-task — never allowing agents to push directly to main.',
    ai: 'Creates a feat/* branch, implements components + tests, and opens a Pull Request.',
  },
  {
    step: '03',
    title: 'Automated Quality Gate',
    file: '.github/workflows/pr-verify.yml',
    human:
      'Configured production build budgets, Karma/Jasmine, Playwright E2E, axe-core WCAG checks, and PR diff audits.',
    ai: 'Audits the PR diff for SSR leaks, missing alt tags, and Signal compliance.',
  },
  {
    step: '04',
    title: 'Cloudflare Edge Deploy',
    file: 'wrangler.jsonc + @angular/ssr',
    human:
      'Configured neutral-platform prerendering so every PR gets an isolated Cloudflare Preview URL before merge.',
    ai: 'Zero manual deploys — merging an approved PR ships deterministically to production.',
  },
];

export const STACK_CARDS: readonly StackCard[] = [
  {
    eyebrow: 'Primary · 5 Years',
    title: 'Angular & Frontend',
    description:
      'Standalone components, Signals, RxJS, SSR prerendering, design tokens, and strict TypeScript.',
    tone: 'primary',
  },
  {
    eyebrow: 'Fullstack Course',
    title: 'Backend & Databases',
    description:
      'RESTful API design, relational schemas, SQL querying, and end-to-end data flow awareness.',
    tone: 'secondary',
  },
  {
    eyebrow: 'Delivery',
    title: 'CI/CD & Cloudflare',
    description:
      'GitHub Actions verification, Playwright + axe-core gates, and deterministic Cloudflare Workers deploys.',
    tone: 'primary',
  },
];
