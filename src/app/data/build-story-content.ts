import { Lang, localizeUrl } from '../core/i18n/language';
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

export interface StoryChapter extends NavLink {
  readonly summary: string;
  readonly source: { readonly path: string; readonly url: string };
}

export interface BuildStats {
  readonly days: number;
  readonly featBranches: number;
  readonly fixBranches: number;
  readonly releases: number;
}

/** Copy drawn inside the git history graph. */
export interface GitGraphText {
  readonly title: (branches: number, days: number) => string;
  readonly regionLabel: string;
  readonly description: (stats: BuildStats) => string;
  /** Axis label for a day; `month` is 1-based. */
  readonly day: (month: number, day: number) => string;
  readonly phase1: string;
  readonly phase2: string;
}

/** Everything the case-study page and its diagrams show in one language. */
export interface BuildStoryText {
  readonly meta: { readonly title: string; readonly description: string };
  readonly chapters: readonly StoryChapter[];
  readonly pipelineSteps: readonly PipelineStep[];
  readonly pipelineHuman: string;
  readonly pipelineZones: readonly [string, string, string];
  readonly stackLayers: readonly StackLayer[];
  readonly setupFacts: readonly StoryFact[];
  readonly workflowCards: readonly WorkflowCard[];
  readonly agentLoop: {
    readonly title: string;
    readonly coreTitle: string;
    readonly coreLines: readonly [string, string];
    readonly steps: readonly (readonly [string, string])[];
  };
  readonly agentSkillGroups: readonly SkillGroup[];
  readonly graph: GitGraphText;
  readonly page: {
    readonly crumbsProjects: string;
    readonly crumbsCurrent: string;
    readonly crumbsTail: string;
    readonly titleBefore: string;
    readonly titleAccent: string;
    readonly titleAfter: string;
    readonly lede: string;
    readonly readCode: string;
    readonly numbersLabel: string;
    readonly numbers: {
      readonly days: string;
      readonly commits: string;
      readonly branches: string;
      readonly environments: string;
      readonly tests: string;
    };
    readonly chaptersLabel: string;
    readonly viewSource: string;
    readonly ledes: {
      readonly setup: string;
      readonly workflow: string;
      readonly cicd: string;
      readonly agents: string;
    };
    readonly stackLabel: string;
    readonly skillsTitle: string;
    readonly quote: string;
    readonly quoteCite: string;
    readonly teamTitle: string;
    readonly teamText: string;
    readonly back: string;
    readonly sourceOnGithub: string;
  };
}

export const BUILD_STORY_PATH = '/how-its-built';

/** Chapter ids in page order, with the repo path each one links to. */
const CHAPTER_SOURCES = {
  setup: { path: 'wrangler.jsonc', dir: false },
  workflow: { path: 'AGENTS.md', dir: false },
  cicd: { path: '.github/workflows', dir: true },
  agents: { path: '.agents', dir: true },
} as const;

export type ChapterId = keyof typeof CHAPTER_SOURCES;

/** A chapter link for `lang`, pointing into the public repo on `main` (directories need `tree`, files `blob`). */
export function storyChapter(lang: Lang, id: ChapterId, label: string, summary: string): StoryChapter {
  const { path, dir } = CHAPTER_SOURCES[id];
  return {
    id,
    label,
    summary,
    href: `${localizeUrl(BUILD_STORY_PATH, lang)}#${id}`,
    source: { path, url: `${PORTFOLIO_PROFILE.repoUrl}/${dir ? 'tree' : 'blob'}/main/${path}` },
  };
}

/** Index of the step the human confirmation sits in front of. */
export const PIPELINE_HUMAN_BEFORE = 4;
