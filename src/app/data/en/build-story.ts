import { BuildStoryText, storyChapter } from '../build-story-content';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const EN_BUILD_STORY: BuildStoryText = {
  meta: {
    title: 'How this site was built — Gian Carlo Guidotti',
    description:
      'Case study of this portfolio: Angular 22 prerendered on Cloudflare Workers, built by AI agents under strict house rules, four automated gates and a human sign-off.',
  },
  chapters: [
    storyChapter('en', 'setup', 'Setup', 'Angular SSR on Cloudflare'),
    storyChapter('en', 'workflow', 'Workflow', 'Branches and human sign-off'),
    storyChapter('en', 'cicd', 'CI / CD', 'Gates, workflows, two Workers'),
    storyChapter('en', 'agents', 'Agents', 'Rules, skills, the loop'),
  ],
  pipelineSteps: [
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
  ],
  pipelineHuman: 'you confirm',
  pipelineZones: ['Agentic', 'Verification', 'Cloudflare Workers'],
  stackLayers: [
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
  ],
  setupFacts: [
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
  ],
  workflowCards: [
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
  ],
  agentLoop: {
    title:
      'The agent loop: an issue or prompt, read the rules and skills, write code and tests on a feature branch, run the four gates, then a human confirms the merge.',
    coreTitle: 'AGENTS.md',
    coreLines: ['7 hard rules', 'every agent reads first'],
    steps: [
      ['Issue or', 'prompt'],
      ['Read rules', '+ 16 skills'],
      ['Code + tests', 'on feat/*'],
      ['Run the', '4 gates'],
      ['You confirm', 'the merge'],
    ],
  },
  agentSkillGroups: [
    { label: 'House rules', skills: ['AGENTS.md', 'architecture.md'] },
    { label: 'Project skills · 3', skills: ['feature-dev', 'qa-tester', 'pr-auditor'] },
    { label: 'Vendor skills · 13', skills: ['angular-developer', 'angular-new-app', 'bootstrap-* × 11'], vendor: true },
  ],
  graph: {
    title: (branches, days) => `${branches} branches in ${days} days`,
    regionLabel: 'Git history graph, scrollable',
    description: (stats) =>
      `${stats.featBranches} feature and ${stats.fixBranches} fix branches merged over ${stats.days} days. ` +
      `Early work merged straight into main; later work merged into develop and reached main through ${stats.releases} release pull requests.`,
    day: (month, day) => `${MONTHS[month - 1]} ${day}`,
    phase1: 'phase 1 · PRs straight to main',
    phase2: 'phase 2 · feat/fix → develop → release PRs',
  },
  page: {
    crumbsProjects: 'Projects',
    crumbsCurrent: 'This portfolio',
    crumbsTail: 'case study',
    titleBefore: 'How this site was ',
    titleAccent: 'built',
    titleAfter: ', and who built it.',
    lede: 'A one-page portfolio is a small app. This one runs on deliberately overkill tooling: prerendered on the edge, written by AI agents under strict house rules, and checked by four automated gates before anything ships.',
    readCode: 'Read the code on GitHub',
    numbersLabel: 'Project in numbers',
    numbers: { days: 'days', commits: 'commits', branches: 'branches', environments: 'environments', tests: 'tests' },
    chaptersLabel: 'Chapters',
    viewSource: 'View source:',
    ledes: {
      setup:
        'Every page is rendered to HTML at build time, then served by a Cloudflare Worker close to the visitor. The browser gets real content first, and Angular hydrates it afterwards.',
      workflow:
        'The real git history, drawn from the repo. Day one: pull requests straight into main. From day two: every change lives on its own branch, merges into develop only after a human confirms, and reaches main through a release PR.',
      cicd: 'The same four gates run locally before every merge and again in GitHub Actions on every release PR. Each environment is a separate Cloudflare Worker that builds from its own branch.',
      agents:
        'Most of the code was written by AI agents. Whether one runs in the editor or in CI, it reads the same rulebook, uses the same skills and must pass the same gates. The merge is always a human decision.',
    },
    stackLabel: 'From source code to the visitor',
    skillsTitle: 'What every agent loads',
    quote: '“Never commit or push directly to develop or main.”',
    quoteCite: 'AGENTS.md · hard rule 2',
    teamTitle: 'What this means on your team',
    teamText:
      "I bring the same habits to client work: written house rules, small reviewed branches, automated gates that catch regressions before a human has to, and a release that is always someone's decision.",
    back: '← Back to the portfolio',
    sourceOnGithub: 'Source on GitHub',
  },
};
