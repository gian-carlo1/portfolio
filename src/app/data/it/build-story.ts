import { BuildStoryText, storyChapter } from '../build-story-content';

const MONTHS = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];

export const IT_BUILD_STORY: BuildStoryText = {
  meta: {
    title: 'Come è stato costruito questo sito — Gian Carlo Guidotti',
    description:
      'Case study di questo portfolio: Angular 22 prerenderizzato su Cloudflare Workers, costruito da agenti AI con regole di progetto rigide, quattro gate automatici e un’approvazione umana.',
  },
  chapters: [
    storyChapter('it', 'setup', 'Setup', 'Angular SSR su Cloudflare'),
    storyChapter('it', 'workflow', 'Workflow', 'Branch e approvazione umana'),
    storyChapter('it', 'cicd', 'CI / CD', 'Gate, workflow, due Worker'),
    storyChapter('it', 'agents', 'Agenti', 'Regole, skill, il ciclo'),
  ],
  pipelineSteps: [
    {
      title: 'Issue',
      short: 'issue',
      icon: 'issue',
      code: 'label: ai-task',
      description: 'Una issue GitHub con la label giusta avvia l’esecuzione.',
    },
    {
      title: 'Claude agent',
      short: 'agent',
      icon: 'agent',
      code: 'AGENTS.md + 16 skills',
      description: 'Legge le regole di progetto, poi scrive il codice e i relativi test.',
    },
    {
      title: 'Feature branch',
      short: 'branch',
      icon: 'branch',
      code: 'feat/* · fix/*',
      description: 'Creato da develop, con un push dopo ogni modifica verificata.',
    },
    {
      title: '4 gate',
      short: 'gates',
      icon: 'gates',
      checks: ['prettier', 'build + budget', 'unit test', 'E2E + axe'],
    },
    {
      title: 'develop',
      short: 'dev',
      icon: 'cloud',
      badge: 'DEV ENVIRONMENT',
      description: 'Un merge --no-ff pubblica il Worker portfolio-dev.',
      deploy: true,
    },
    {
      title: 'main',
      short: 'prod',
      icon: 'globe',
      code: 'PR · audit AI',
      description: 'La PR di rilascio riesegue ogni gate, poi pubblica sull’edge.',
      deploy: true,
    },
  ],
  pipelineHuman: 'tu confermi',
  pipelineZones: ['Agenti', 'Verifica', 'Cloudflare Workers'],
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
      via: 'edge location più vicina',
      edge: true,
    },
    { mark: 'TU', title: 'Visitatore', detail: 'prima l’HTML statico · poi hydration con event replay', edge: true },
  ],
  setupFacts: [
    {
      kicker: 'Budget',
      title: 'Bundle iniziale da 500 kB',
      text: 'La build avvisa oltre i 500 kB e fallisce oltre 1 MB, così il peso non cresce di nascosto.',
    },
    {
      kicker: 'SSR-safe',
      title: 'Nessun global del browser all’avvio',
      text: 'Il codice DOM gira in afterNextRender o dietro isPlatformBrowser.',
    },
    {
      kicker: 'Tema',
      title: 'Scuro e chiaro',
      text: 'Colori basati su token, una scelta salvata e la preferenza del sistema operativo come fallback.',
    },
    {
      kicker: 'A11y',
      title: 'WCAG AA, verificato da axe',
      text: 'Movimento ridotto, colori forzati e gestione del focus a ogni salto.',
    },
  ],
  workflowCards: [
    {
      file: 'ai-implement.yml',
      trigger: 'on: issue labelled',
      triggerCode: 'ai-task',
      jobs: [
        { name: 'checkout develop' },
        { name: 'Claude implementa', ai: true },
        { name: '4 gate' },
        { name: 'push feat/*' },
      ],
    },
    {
      file: 'pr-verify.yml',
      trigger: 'on: pull request into',
      triggerCode: 'main',
      jobs: [{ name: 'branch-flow' }, { name: 'build-and-test' }, { name: 'commento di audit AI', ai: true }],
    },
  ],
  agentLoop: {
    title:
      'Il ciclo dell’agente: una issue o un prompt, lettura di regole e skill, codice e test su un feature branch, esecuzione dei quattro gate, poi una persona conferma il merge.',
    coreTitle: 'AGENTS.md',
    coreLines: ['7 regole ferree', 'letto prima di tutto'],
    steps: [
      ['Issue o', 'prompt'],
      ['Legge regole', '+ 16 skill'],
      ['Codice + test', 'su feat/*'],
      ['Esegue i', '4 gate'],
      ['Tu confermi', 'il merge'],
    ],
  },
  agentSkillGroups: [
    { label: 'Regole di progetto', skills: ['AGENTS.md', 'architecture.md'] },
    { label: 'Skill di progetto · 3', skills: ['feature-dev', 'qa-tester', 'pr-auditor'] },
    { label: 'Skill vendor · 13', skills: ['angular-developer', 'angular-new-app', 'bootstrap-* × 11'], vendor: true },
  ],
  graph: {
    title: (branches, days) => `${branches} branch in ${days} giorni`,
    regionLabel: 'Grafo della cronologia git, scorrevole',
    description: (stats) =>
      `${stats.featBranches} branch feature e ${stats.fixBranches} branch fix integrati in ${stats.days} giorni. ` +
      `I primi lavori sono entrati direttamente in main; i successivi in develop, arrivando su main con ${stats.releases} pull request di rilascio.`,
    day: (month, day) => `${day} ${MONTHS[month - 1]}`,
    phase1: 'fase 1 · PR direttamente su main',
    phase2: 'fase 2 · feat/fix → develop → PR di rilascio',
  },
  page: {
    crumbsProjects: 'Progetti',
    crumbsCurrent: 'Questo portfolio',
    crumbsTail: 'case study',
    titleBefore: 'Come è stato ',
    titleAccent: 'costruito',
    titleAfter: ' questo sito, e da chi.',
    lede: 'Un portfolio di una sola pagina è una piccola app. Questo usa strumenti volutamente esagerati: prerenderizzato sull’edge, scritto da agenti AI con regole di progetto rigide e verificato da quattro gate automatici prima di ogni rilascio.',
    readCode: 'Leggi il codice su GitHub',
    numbersLabel: 'Il progetto in numeri',
    numbers: { days: 'giorni', commits: 'commit', branches: 'branch', environments: 'ambienti', tests: 'test' },
    chaptersLabel: 'Capitoli',
    viewSource: 'Vedi il sorgente:',
    ledes: {
      setup:
        'Ogni pagina viene renderizzata in HTML in fase di build, poi servita da un Cloudflare Worker vicino al visitatore. Il browser riceve subito contenuto reale, e Angular esegue la hydration subito dopo.',
      workflow:
        'La vera cronologia git, ricavata dal repo. Primo giorno: pull request direttamente in main. Dal secondo giorno: ogni modifica vive sul proprio branch, entra in develop solo dopo la conferma di una persona e arriva su main con una PR di rilascio.',
      cicd: 'Gli stessi quattro gate girano in locale prima di ogni merge e di nuovo in GitHub Actions a ogni PR di rilascio. Ogni ambiente è un Cloudflare Worker separato che fa la build dal proprio branch.',
      agents:
        'Gran parte del codice è stata scritta da agenti AI. Che lavori nell’editor o in CI, ogni agente legge lo stesso regolamento, usa le stesse skill e deve superare gli stessi gate. Il merge è sempre una decisione umana.',
    },
    stackLabel: 'Dal codice sorgente al visitatore',
    skillsTitle: 'Cosa carica ogni agente',
    quote: '“Mai fare commit o push direttamente su develop o main.”',
    quoteCite: 'AGENTS.md · regola 2',
    teamTitle: 'Cosa significa per il tuo team',
    teamText:
      'Porto le stesse abitudini nei progetti per i clienti: regole di progetto scritte, branch piccoli e revisionati, gate automatici che intercettano le regressioni prima che debba farlo una persona, e un rilascio che è sempre una decisione di qualcuno.',
    back: '← Torna al portfolio',
    sourceOnGithub: 'Sorgente su GitHub',
  },
};
