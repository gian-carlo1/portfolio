export interface NavLink {
  readonly id: string;
  readonly label: string;
  readonly href: string;
}

export interface EducationHighlight {
  readonly title: string;
  readonly institution: string;
  readonly period: string;
  readonly location: string;
  readonly badge: string;
}

export interface TechSkill {
  readonly name: string;
  readonly category: 'frontend' | 'architecture' | 'backend' | 'tooling';
}

export interface TimelineEntry {
  readonly id: string;
  readonly organization: string;
  readonly role: string;
  readonly period: string;
  readonly active: boolean;
  readonly kind: 'work' | 'education';
  readonly summary: string;
  readonly highlights?: readonly string[];
  readonly stack?: readonly string[];
  readonly children?: readonly TimelineEntry[];
}

export interface FeaturedProject {
  readonly id: string;
  readonly title: string;
  readonly client: string;
  readonly period: string;
  readonly description: string;
  readonly tags: readonly string[];
  readonly accentLabel: string;
}

export const PORTFOLIO_PROFILE = {
  name: 'Gian Carlo Guidotti',
  initials: 'GG',
  storyBadge: 'This site was built by AI agents',
  storyBadgeShort: 'Built by AI agents',
  storyBadgeCta: 'See how',
  greeting: 'Hi, let me introduce myself:',
  headlineRole: 'Senior Frontend Developer',
  headlineExperience: '5+ years',
  headlineSuffix: 'of experience building Angular enterprise applications & micro-frontend architectures.',
  workingAt: 'Experis S.r.l.',
  studyingAt: 'Università Telematica Pegaso — Computer Science',
  location: 'Rome, Italy',
  email: 'g.guidotti2000@gmail.com',
  phone: '+39 3665041324',
  emailHref: 'mailto:g.guidotti2000@gmail.com',
  phoneHref: 'tel:+393665041324',
  bioPrimary:
    'Frontend Developer with 5+ years of experience, currently working as Senior Frontend Developer at Experis S.r.l., specialized in Angular, TypeScript, and all the common Angular/Frontend tool and libraries (such as RxJS, Material and Bootstrap to name a few).',
  bioSecondary:
    'Computer Science student at Università Telematica Pegaso based in Rome, Italy. Experienced in leading architecture, project design and implementation process entirely from scratch.',
  projectsIntro:
    'Selected enterprise platforms and architectures delivered across law enforcement, OSInt, energy, banking, and public-sector domains.',
  footerCopyright: 'Gian Carlo Guidotti © 2026',
  pageTitle: 'Gian Carlo Guidotti — Frontend Developer | Angular & TypeScript',
  metaDescription:
    'Middle/Senior Frontend Developer specializing in Angular, TypeScript, Signals, Micro-frontends, and enterprise web architectures. Based in Rome, Italy.',
} as const;

export const NAV_LINKS: readonly NavLink[] = [
  { id: 'about', label: 'About', href: '#about' },
  { id: 'experience', label: 'Experience', href: '#experience' },
  { id: 'work', label: 'Projects', href: '#work' },
  { id: 'contact', label: 'Contacts', href: '#contact' },
];

/** Section position indicator: the hero plus every primary nav section. */
export const SECTION_DOTS: readonly NavLink[] = [{ id: 'home', label: 'Home', href: '#home' }, ...NAV_LINKS];

export const EDUCATION_HIGHLIGHTS: readonly EducationHighlight[] = [
  {
    title: 'B.Sc. in Computer Science',
    institution: 'Università Telematica Pegaso',
    period: '2026 - Present',
    location: 'Rome, Italy',
    badge: 'DEGREE',
  },
  {
    title: 'Full-Stack Programming Course',
    institution: 'TSI S.r.l.',
    period: 'May 2021 - Aug 2021',
    location: 'Rome, Italy',
    badge: 'TRAINING',
  },
  {
    title: 'Frontend & Angular',
    institution: 'Frontend · Angular · REST Api',
    period: 'Enterprise Architecture',
    location: 'Angular 15-21+ ',
    badge: 'FOCUS',
  },
  {
    title: 'Direct Contacts',
    institution: 'g.guidotti2000@gmail.com',
    period: '(+39) 3665041324',
    location: 'Rome, Italy',
    badge: 'CONTACTS',
  },
];

export const TECH_SKILLS: readonly TechSkill[] = [
  { name: 'Angular', category: 'frontend' },
  { name: 'REST Api', category: 'architecture' },
  { name: 'TypeScript', category: 'frontend' },
  { name: 'HTML', category: 'frontend' },
  { name: 'CSS', category: 'frontend' },
  { name: 'JavaScript', category: 'frontend' },
  { name: 'RxJS', category: 'frontend' },
  { name: 'Angular Material', category: 'frontend' },
  { name: 'Bootstrap', category: 'frontend' },
  { name: 'Reactive Forms', category: 'frontend' },
  { name: 'NgRx', category: 'architecture' },
  { name: 'Module Federation', category: 'architecture' },
  { name: 'Git', category: 'tooling' },
  { name: 'Keycloak / JWT Auth', category: 'architecture' },
  { name: 'Signals', category: 'frontend' },
  { name: 'PrimeNG', category: 'frontend' },
  { name: 'QuillJS', category: 'frontend' },
  { name: 'Leaflet', category: 'frontend' },
  { name: 'Java / Spring', category: 'backend' },
  { name: 'PostgreSQL / MySQL', category: 'backend' },
  { name: 'OracleSQL', category: 'backend' },
  { name: 'DevTools / VSCode', category: 'tooling' },
];

export const TIMELINE_ENTRIES: readonly TimelineEntry[] = [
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
    role: 'Frontend Developer → Frontend Team Lead',
    period: 'Sep 2021 — May 2025',
    active: false,
    kind: 'work',
    summary:
      'Grew from intern to Frontend Team Lead across 3+ years of consulting engagements spanning OSInt, energy, banking, public-sector, and corporate management domains.',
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
        role: 'Full-stack Developer / Frontend Team Lead',
        period: 'Jan 2024 — Jun 2024',
        active: false,
        kind: 'work',
        summary:
          'Internal corporate management platform across Angular, Java, Spring, and MySQL; promoted to Frontend Team Lead.',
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
        stack: ['Angular 12.2', 'Git', 'PostgreSQL', 'DBeaver', 'WinSCP'],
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

export const FEATURED_PROJECTS: readonly FeaturedProject[] = [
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
];
