import { NavLink, PORTFOLIO_PROFILE } from './portfolio-content';

export type HistoryEventKind = 'start' | 'commit' | 'feat' | 'fix' | 'release';

export interface HistoryEvent {
  readonly kind: HistoryEventKind;
  readonly label: string;
  /** ISO date, `YYYY-MM-DD`. */
  readonly date: string;
  /** Branch the event landed on: early work merged straight into `main`. */
  readonly lane: 'main' | 'develop';
}

export interface BuildHistory {
  readonly stats: {
    readonly commits: number;
    readonly days: number;
    readonly featBranches: number;
    readonly fixBranches: number;
    readonly releases: number;
    readonly unitTests: number;
    readonly e2eTests: number;
  };
  readonly events: readonly HistoryEvent[];
}

export type PipelineIcon = 'issue' | 'agent' | 'branch' | 'gates' | 'cloud' | 'globe';

export interface PipelineStep {
  readonly title: string;
  readonly short: string;
  readonly icon: PipelineIcon;
  readonly code?: string;
  readonly badge?: string;
  readonly checks?: readonly string[];
  readonly description?: string;
  readonly deploy?: boolean;
}

export interface StackLayer {
  readonly mark: string;
  readonly title: string;
  readonly detail: string;
  /** Command or hop leading to the next layer. */
  readonly via?: string;
  readonly edge?: boolean;
}

export interface StoryFact {
  readonly kicker: string;
  readonly title: string;
  readonly text: string;
}

export interface WorkflowCard {
  readonly file: string;
  readonly trigger: string;
  readonly triggerCode: string;
  readonly jobs: readonly { readonly name: string; readonly ai?: boolean }[];
}

export interface SkillGroup {
  readonly label: string;
  readonly skills: readonly string[];
  readonly vendor?: boolean;
}

export const BUILD_STORY_PATH = '/how-its-built';

export const BUILD_STORY_META = {
  title: 'How this site was built — Gian Carlo Guidotti',
  description:
    'Case study of this portfolio: Angular 22 prerendered on Cloudflare Workers, built by AI agents under strict house rules, four automated gates and a human sign-off.',
} as const;

/** Link into the public repo on `main`; directories need `tree`, files `blob`. */
function sourceLink(path: string, dir = false): { readonly path: string; readonly url: string } {
  return { path, url: `${PORTFOLIO_PROFILE.repoUrl}/${dir ? 'tree' : 'blob'}/main/${path}` };
}

export const BUILD_STORY_CHAPTERS: readonly (NavLink & {
  readonly summary: string;
  readonly source: { readonly path: string; readonly url: string };
})[] = [
  {
    id: 'setup',
    label: 'Setup',
    href: `${BUILD_STORY_PATH}#setup`,
    summary: 'Angular SSR on Cloudflare',
    source: sourceLink('wrangler.jsonc'),
  },
  {
    id: 'workflow',
    label: 'Workflow',
    href: `${BUILD_STORY_PATH}#workflow`,
    summary: 'Branches and human sign-off',
    source: sourceLink('AGENTS.md'),
  },
  {
    id: 'cicd',
    label: 'CI / CD',
    href: `${BUILD_STORY_PATH}#cicd`,
    summary: 'Gates, workflows, two Workers',
    source: sourceLink('.github/workflows', true),
  },
  {
    id: 'agents',
    label: 'Agents',
    href: `${BUILD_STORY_PATH}#agents`,
    summary: 'Rules, skills, the loop',
    source: sourceLink('.agents', true),
  },
];

export const PIPELINE_STEPS: readonly PipelineStep[] = [
  {
    title: 'Issue',
    short: 'issue',
    icon: 'issue',
    code: 'label: ai-task',
    description: 'A labelled GitHub issue starts the run.',
  },
  {
    title: 'Claude agent',
    short: 'agent',
    icon: 'agent',
    code: 'AGENTS.md + 16 skills',
    description: 'Reads the house rules, then writes the code and its tests.',
  },
  {
    title: 'Feature branch',
    short: 'branch',
    icon: 'branch',
    code: 'feat/* · fix/*',
    description: 'Cut from develop, pushed after every verified change.',
  },
  {
    title: '4 gates',
    short: 'gates',
    icon: 'gates',
    checks: ['prettier', 'build + budgets', 'unit tests', 'E2E + axe'],
  },
  {
    title: 'develop',
    short: 'dev',
    icon: 'cloud',
    badge: 'DEV ENVIRONMENT',
    description: 'A --no-ff merge deploys the portfolio-dev Worker.',
    deploy: true,
  },
  {
    title: 'main',
    short: 'prod',
    icon: 'globe',
    code: 'PR · AI audit',
    description: 'The release PR re-runs every gate, then ships to the edge.',
    deploy: true,
  },
];

/** Index of the step the human confirmation sits in front of. */
export const PIPELINE_HUMAN_BEFORE = 4;

export const STACK_LAYERS: readonly StackLayer[] = [
  {
    mark: 'NG',
    title: 'Angular 22',
    detail: 'standalone · signals · strict TS',
    via: 'ng build --configuration production',
  },
  {
    mark: 'SSR',
    title: 'Prerender + neutral platform',
    detail: 'RenderMode.Prerender · "platform": "neutral"',
    via: 'wrangler deploy',
  },
  {
    mark: 'CF',
    title: 'Cloudflare Worker',
    detail: 'server.mjs + ASSETS binding · nodejs_compat',
    via: 'nearest edge location',
    edge: true,
  },
  { mark: 'YOU', title: 'Visitor', detail: 'static HTML first · hydrated with event replay', edge: true },
];

export const SETUP_FACTS: readonly StoryFact[] = [
  {
    kicker: 'Budget',
    title: '500 kB initial bundle',
    text: 'The build warns past 500 kB and fails past 1 MB, so weight never creeps in.',
  },
  {
    kicker: 'SSR-safe',
    title: 'No browser globals at init',
    text: 'DOM code runs in afterNextRender or behind isPlatformBrowser.',
  },
  {
    kicker: 'Theme',
    title: 'Dark and light',
    text: 'Token-based colours, a saved choice, and the OS preference as fallback.',
  },
  {
    kicker: 'A11y',
    title: 'WCAG AA, checked by axe',
    text: 'Reduced motion, forced colours and focus handling on every jump.',
  },
];

export const WORKFLOW_CARDS: readonly WorkflowCard[] = [
  {
    file: 'ai-implement.yml',
    trigger: 'on: issue labelled',
    triggerCode: 'ai-task',
    jobs: [
      { name: 'checkout develop' },
      { name: 'Claude implements', ai: true },
      { name: '4 gates' },
      { name: 'push feat/*' },
    ],
  },
  {
    file: 'pr-verify.yml',
    trigger: 'on: pull request into',
    triggerCode: 'main',
    jobs: [{ name: 'branch-flow' }, { name: 'build-and-test' }, { name: 'AI audit comment', ai: true }],
  },
];

export const AGENT_LOOP_STEPS: readonly (readonly [string, string])[] = [
  ['Issue or', 'prompt'],
  ['Read rules', '+ 16 skills'],
  ['Code + tests', 'on feat/*'],
  ['Run the', '4 gates'],
  ['You confirm', 'the merge'],
];

export const AGENT_SKILL_GROUPS: readonly SkillGroup[] = [
  { label: 'House rules', skills: ['AGENTS.md', 'architecture.md'] },
  { label: 'Project skills · 3', skills: ['feature-dev', 'qa-tester', 'pr-auditor'] },
  { label: 'Vendor skills · 13', skills: ['angular-developer', 'angular-new-app', 'bootstrap-* × 11'], vendor: true },
];
