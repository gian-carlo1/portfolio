import { countEngagements, PORTFOLIO_PROFILE, PortfolioText, TimelineEntry } from '../portfolio-content';

const TIMELINE: readonly TimelineEntry[] = [
  {
    id: 'experis',
    organization: 'Experis S.r.l. — DXC Technology',
    role: 'Senior Frontend Developer',
    period: 'May 2025 — Present',
    active: true,
    kind: 'work',
    summary:
      'Primary frontend architect for a law-enforcement portal dedicated to reporting illicit activities at sporting events, owning architecture and engineering standards from inception.',
    highlights: [
      'Adopted Angular 19 with Signals for modern reactive state management',
      'Designed micro-frontend architecture using Module Federation',
      'Integrated internal UI component library based on Angular Material',
      'Built auto-generated OpenAPI frontend integration library synced with backend specs',
      'Designed Keycloak JWT authentication flow and a custom Keycloak login styling library',
    ],
    stack: ['Angular 19', 'Signals', 'Module Federation', 'Keycloak', 'OpenAPI', 'QuillJS', 'Leaflet'],
  },
  {
    id: 'tsi-group',
    organization: 'TSI S.r.l.',
    role: 'Intern → Frontend Developer → Frontend Lead',
    period: 'Sep 2021 — May 2025',
    active: false,
    kind: 'work',
    summary:
      'Grew from intern to Frontend Lead across 3+ years of consulting engagements spanning OSInt, energy, banking, public-sector, and corporate management domains.',
    stack: ['Angular 12-18', 'REST Api', 'RxJS', 'NgRx', 'Angular Material', 'PrimeNG', 'Java', 'Spring', 'PostgreSQL'],
    children: [
      {
        id: 'tsi-telsy',
        organization: 'Telsy (Consultant)',
        role: 'Frontend Developer',
        period: 'Oct 2024 — May 2025',
        active: false,
        kind: 'work',
        summary:
          'OSInt platform: bugfixing and new feature integration including an automated search reporting system and result templating.',
        stack: ['Angular 15', 'RxJS', 'Angular Material', 'PrimeNG', 'PrimeFlex', 'NgRx'],
      },
      {
        id: 'tsi-enterprise',
        organization: 'TSI S.r.l.',
        role: 'Front-end Developer',
        period: 'Sep 2024 — Oct 2024',
        active: false,
        kind: 'work',
        summary:
          'Corporate management suite covering timesheets, employee records, contract generation, and attendance clocking.',
        stack: ['Angular 16', 'RxJS', 'Angular Material', 'NgRx'],
      },
      {
        id: 'tsi-reply-energy',
        organization: 'Reply (Consultant)',
        role: 'Frontend Developer',
        period: 'Jun 2024 — Sep 2024',
        active: false,
        kind: 'work',
        summary:
          'Greenfield energy-sector apps: a mobile app for national electrical substation management and two coupled energy optimization portals sharing a custom Angular library.',
        stack: ['Angular 17', 'Mobile', 'Angular Google Maps', 'Custom Library'],
      },
      {
        id: 'tsi-lead',
        organization: 'TSI S.r.l.',
        role: 'Full-stack Developer / Frontend Lead',
        period: 'Jan 2024 — Jun 2024',
        active: false,
        kind: 'work',
        summary:
          'Internal corporate management platform across Angular, Java, Spring, and MySQL; promoted to Frontend Lead.',
        stack: ['Angular', 'Java', 'Spring', 'MySQL'],
      },
      {
        id: 'tsi-infocamere',
        organization: 'Infocamere (Consultant)',
        role: 'Frontend Developer',
        period: 'Feb 2023 — Dec 2023',
        active: false,
        kind: 'work',
        summary:
          'Regional business incentive portals for economic operators across Italy, with PostgreSQL inspection and Git/WinSCP release workflows.',
        stack: ['Angular 12.2', 'Git', 'PostgreSQL'],
      },
      {
        id: 'tsi-reply-poste',
        organization: 'Reply (Consultant)',
        role: 'Frontend Developer',
        period: 'Dec 2021 — Jan 2023',
        active: false,
        kind: 'work',
        summary: 'Poste Italiane in-app customer funnel portals plus micro-frontend/aggregator work in Vue and Vuex.',
        stack: ['Angular', 'RxJS', 'Vue', 'Vuex'],
      },
      {
        id: 'tsi-internship',
        organization: 'TSI S.r.l.',
        role: 'Full-Stack Internship',
        period: 'Sep 2021 — Dec 2021',
        active: false,
        kind: 'work',
        summary:
          'Post-training internship building a CRUD management app with Angular, Java Spring Boot & Spring Security, OracleSQL, and email-verified registration.',
        stack: ['Angular', 'Java', 'Spring Boot', 'Spring Security', 'OracleSQL'],
      },
    ],
  },
  {
    id: 'pegaso',
    organization: 'Università Telematica Pegaso',
    role: 'B.Sc. in Computer Science (Informatica)',
    period: 'Jan 2026 — Present',
    active: true,
    kind: 'education',
    summary: 'Undergraduate degree in Computer Science in Rome, Italy, pursued alongside full-time engineering work.',
  },
  {
    id: 'tsi-course',
    organization: 'TSI S.r.l.',
    role: 'Full-Stack Programming Course',
    period: 'May 2021 — Aug 2021',
    active: false,
    kind: 'education',
    summary: 'Intensive full-stack software development program in Rome, Italy.',
  },
];

export const EN_PORTFOLIO: PortfolioText = {
  profile: {
    storyBadge: 'Built with AI agents',
    storyBadgeCta: 'See how',
    headlineRole: 'Senior Frontend Developer & Angular architect.',
    headlinePitch:
      'I design and ship micro-frontend platforms for law-enforcement, energy and banking clients, from the first commit to production.',
    availability: 'Open to Senior and Lead Frontend roles',
    availabilityDetail: 'Rome or remote',
    studyingAt: 'Università Telematica Pegaso — Computer Science',
    location: 'Rome, Italy',
    bioTitle: `Who is ${PORTFOLIO_PROFILE.name}?`,
    bioPrimary:
      'Frontend Developer with 5+ years of experience, currently working as Senior Frontend Developer at Experis S.r.l., specialized in Angular, TypeScript, and all the common Angular/Frontend tool and libraries (such as RxJS, Material and Bootstrap to name a few).',
    bioSecondary:
      'Computer Science student at Università Telematica Pegaso based in Rome, Italy. Experienced in leading architecture, project design and implementation process entirely from scratch.',
    projectsIntro:
      'Selected enterprise platforms and architectures delivered across law enforcement, OSInt, energy, banking, and public-sector domains.',
    pageTitle: 'Gian Carlo Guidotti — Frontend Developer | Angular & TypeScript',
    metaDescription:
      'Senior Frontend Developer specializing in Angular, TypeScript, Signals, Micro-frontends, and enterprise web architectures. Based in Rome, Italy.',
    cvPdfPath: '/Gian-Carlo-Guidotti-CV.pdf',
  },
  navLinks: [
    { id: 'about', label: 'About', href: '#about' },
    { id: 'experience', label: 'Experience', href: '#experience' },
    { id: 'work', label: 'Projects', href: '#work' },
    { id: 'contact', label: 'Contacts', href: '#contact' },
  ],
  skillGroups: [
    {
      label: 'Frontend',
      featured: true,
      skills: [
        { name: 'Angular', core: true },
        { name: 'TypeScript', core: true },
        { name: 'JavaScript', core: true },
        { name: 'RxJS', core: true },
        { name: 'Signals', core: true },
        { name: 'Reactive Forms', core: true },
        { name: 'HTML & CSS', core: true },
        { name: 'Angular Material', core: true },
        { name: 'PrimeNG' },
        { name: 'Bootstrap' },
        { name: 'QuillJS' },
        { name: 'Leaflet' },
        { name: 'Vue / Vuex' },
      ],
    },
    {
      label: 'Architecture',
      skills: [
        { name: 'REST API integration', core: true },
        { name: 'Microfrontend', core: true },
        { name: 'NgRx' },
        { name: 'Module Federation' },
        { name: 'Keycloak / JWT Auth' },
        { name: 'OpenAPI client generation' },
      ],
    },
    {
      label: 'Backend & data',
      skills: [{ name: 'Java / Spring Boot' }, { name: 'PostgreSQL / MySQL' }, { name: 'OracleSQL' }],
    },
    {
      label: 'Tools',
      skills: [
        { name: 'Git', core: true },
        { name: 'DevTools / VSCode', core: true },
      ],
    },
  ],
  /** Check the English level before publishing. */
  spokenLanguages: [
    { name: 'Italian', level: 'Native' },
    { name: 'English', level: 'Professional' },
  ],
  workPrinciples: [
    {
      title: 'Architecture from day one',
      text: 'Owned the frontend architecture of a new law-enforcement portal from its first commit.',
    },
    {
      title: 'Leading frontend decisions',
      text: 'Frontend Lead at TSI since 2024: frontend architecture, libraries and coding standards.',
    },
    {
      title: 'Shared libraries',
      text: 'Built reusable Angular libraries: OpenAPI clients, Keycloak login styling, energy-portal components.',
    },
    {
      title: 'Quality gates',
      text: 'Formatting, budgets, unit, E2E and accessibility checks on every merge, as on this site.',
    },
  ],
  timeline: TIMELINE,
  projects: [
    {
      id: 'sports-illicit-portal',
      title: 'Sports Illicit Reporting Portal',
      client: 'DXC Technology · Experis S.r.l.',
      period: '2025 — Present',
      description:
        'Brand new law-enforcement portal built with Angular 19, Module Federation micro-frontends, auto-generated OpenAPI clients, and custom Keycloak JWT authentication.',
      tags: ['Angular 19', 'Module Federation', 'Keycloak', 'OpenAPI'],
      accentLabel: 'Architecture Lead',
    },
    {
      id: 'osint-reporting-suite',
      title: 'OSInt Automated Reporting System',
      client: 'Telsy · TSI S.r.l.',
      period: '2024 — 2025',
      description:
        'Enterprise intelligence platform featuring automated search report generation, custom result templating, PrimeNG, and complex state management with NgRx.',
      tags: ['Angular 15', 'NgRx', 'PrimeNG', 'RxJS'],
      accentLabel: 'Enterprise OSInt',
    },
    {
      id: 'energy-grid-suite',
      title: 'Energy Grid & Substation Suite',
      client: 'Reply · TSI S.r.l.',
      period: '2024',
      description:
        'Nationwide electrical substation mobile app with Angular Google Maps and Leaflet plus two coupled energy optimization portals powered by a shared custom Angular library.',
      tags: ['Angular 17', 'Google Maps', 'Leaflet'],
      accentLabel: 'Energy Domain',
    },
  ],
  heroFacts: [
    { value: '5+ yrs', label: 'Angular in production' },
    { value: String(countEngagements(TIMELINE)), label: 'enterprise engagements' },
    { value: '5', label: 'industries' },
    { value: 'Frontend Lead', label: 'since 2024' },
  ],
  ui: {
    header: { navLabel: 'Primary navigation', home: 'Home', menu: 'Menu' },
    storyBack: 'Back to portfolio',
    languageToggle: { label: 'English', ariaLabel: 'English, switch to Italian' },
    themeToggle: {
      dark: 'Dark mode',
      light: 'Light mode',
      darkAria: 'Dark mode, switch to light mode',
      lightAria: 'Light mode, switch to dark mode',
    },
    scrollTop: 'Back to top',
    copyEmail: 'Copy email address',
    copyPhone: 'Copy phone number',
    hero: { downloadCv: 'Download CV', pdf: '(PDF)', email: 'Email', scrollDown: 'Scroll to About section' },
    about: {
      heading: 'About me',
      workingAt: 'Working at',
      studyingAt: 'Studying at',
      skillsTitle: 'Technologies & tools',
      mainFocus: 'Main focus',
      coreSkill: '(core skill)',
      languages: 'Languages:',
      howIWork: 'How I work',
    },
    experience: {
      heading: 'Experience & education',
      education: 'Education',
      showEngagements: (count) => `Show the ${count} engagements`,
      hideEngagements: 'Hide the engagements',
    },
    projects: {
      heading: 'Latest projects',
      live: 'Live · you are here',
      storyTitle: 'This portfolio',
      storyDescription:
        "An Angular 22 site prerendered on Cloudflare's edge, built by AI agents working under strict house rules, four automated gates and a human sign-off.",
      storyCta: 'See how it was built →',
      source: 'Source',
      storyTags: ['Angular 22 SSR', 'Cloudflare Workers', 'Claude Code', 'Playwright'],
      commitsOver: (days) => `commits · ${days} days`,
      branchesMerged: 'branches merged',
      automatedTests: 'automated tests',
    },
    contact: {
      heading: 'Get in touch',
      email: 'Email',
      phone: 'Phone',
      location: 'Location',
      copyEmailValue: (email) => `Copy email address ${email}`,
      copyPhoneValue: (phone) => `Copy phone number ${phone}`,
    },
    cv: {
      title: 'CV — Gian Carlo Guidotti, Senior Frontend Developer',
      description:
        'Printable CV of Gian Carlo Guidotti, Senior Frontend Developer (Angular, TypeScript) in Rome, Italy.',
      back: '← Portfolio',
      downloadPdf: 'Download PDF',
      role: 'Senior Frontend Developer · Angular & TypeScript',
      contacts: 'Contacts',
      experience: 'Experience',
      asideLabel: 'Skills, education and languages',
      skills: 'Skills',
      education: 'Education',
      languages: 'Languages',
    },
  },
};
