import { countEngagements, PORTFOLIO_PROFILE, PortfolioText, TimelineEntry } from '../portfolio-content';

const TIMELINE: readonly TimelineEntry[] = [
  {
    id: 'experis',
    organization: 'Experis S.r.l. — DXC Technology',
    role: 'Senior Frontend Developer',
    period: 'Mag 2025 — Oggi',
    active: true,
    kind: 'work',
    summary:
      'Architetto frontend principale di un portale per le forze dell’ordine dedicato alla segnalazione di attività illecite negli eventi sportivi, responsabile di architettura e standard di sviluppo fin dall’inizio.',
    highlights: [
      'Adozione di Angular 19 con Signals per una gestione dello stato reattiva e moderna',
      'Progettazione di un’architettura micro-frontend con Module Federation',
      'Integrazione della libreria interna di componenti UI basata su Angular Material',
      'Realizzazione di una libreria di integrazione OpenAPI autogenerata, allineata alle specifiche del backend',
      'Progettazione del flusso di autenticazione JWT con Keycloak e di una libreria di stili personalizzati per il login Keycloak',
    ],
    stack: ['Angular 19', 'Signals', 'Module Federation', 'Keycloak', 'OpenAPI', 'QuillJS', 'Leaflet'],
  },
  {
    id: 'tsi-group',
    organization: 'TSI S.r.l.',
    role: 'Stagista → Frontend Developer → Frontend Lead',
    period: 'Set 2021 — Mag 2025',
    active: false,
    kind: 'work',
    summary:
      'Da stagista a Frontend Lead in oltre 3 anni di consulenze nei settori OSInt, energia, bancario, pubblica amministrazione e gestionale aziendale.',
    stack: ['Angular 12-18', 'REST Api', 'RxJS', 'NgRx', 'Angular Material', 'PrimeNG', 'Java', 'Spring', 'PostgreSQL'],
    children: [
      {
        id: 'tsi-telsy',
        organization: 'Telsy (Consulente)',
        role: 'Frontend Developer',
        period: 'Ott 2024 — Mag 2025',
        active: false,
        kind: 'work',
        summary:
          'Piattaforma OSInt: bugfixing e integrazione di nuove funzionalità, tra cui un sistema di report automatici delle ricerche e il templating dei risultati.',
        stack: ['Angular 15', 'RxJS', 'Angular Material', 'PrimeNG', 'PrimeFlex', 'NgRx'],
      },
      {
        id: 'tsi-enterprise',
        organization: 'TSI S.r.l.',
        role: 'Front-end Developer',
        period: 'Set 2024 — Ott 2024',
        active: false,
        kind: 'work',
        summary:
          'Suite gestionale aziendale per timesheet, anagrafica dipendenti, generazione dei contratti e rilevazione delle presenze.',
        stack: ['Angular 16', 'RxJS', 'Angular Material', 'NgRx'],
      },
      {
        id: 'tsi-reply-energy',
        organization: 'Reply (Consulente)',
        role: 'Frontend Developer',
        period: 'Giu 2024 — Set 2024',
        active: false,
        kind: 'work',
        summary:
          'App greenfield nel settore energetico: un’app mobile per la gestione delle sottostazioni elettriche nazionali e due portali accoppiati di ottimizzazione energetica che condividono una libreria Angular personalizzata.',
        stack: ['Angular 17', 'Mobile', 'Angular Google Maps', 'Custom Library'],
      },
      {
        id: 'tsi-lead',
        organization: 'TSI S.r.l.',
        role: 'Full-stack Developer / Frontend Lead',
        period: 'Gen 2024 — Giu 2024',
        active: false,
        kind: 'work',
        summary:
          'Piattaforma gestionale aziendale interna con Angular, Java, Spring e MySQL; promosso a Frontend Lead.',
        stack: ['Angular', 'Java', 'Spring', 'MySQL'],
      },
      {
        id: 'tsi-infocamere',
        organization: 'Infocamere (Consulente)',
        role: 'Frontend Developer',
        period: 'Feb 2023 — Dic 2023',
        active: false,
        kind: 'work',
        summary:
          'Portali regionali di incentivi alle imprese per gli operatori economici di tutta Italia, con analisi su PostgreSQL e rilasci tramite Git/WinSCP.',
        stack: ['Angular 12.2', 'Git', 'PostgreSQL'],
      },
      {
        id: 'tsi-reply-poste',
        organization: 'Reply (Consulente)',
        role: 'Frontend Developer',
        period: 'Dic 2021 — Gen 2023',
        active: false,
        kind: 'work',
        summary:
          'Portali di funnel clienti in-app per Poste Italiane, più lavoro su micro-frontend e aggregatore in Vue e Vuex.',
        stack: ['Angular', 'RxJS', 'Vue', 'Vuex'],
      },
      {
        id: 'tsi-internship',
        organization: 'TSI S.r.l.',
        role: 'Stage Full-Stack',
        period: 'Set 2021 — Dic 2021',
        active: false,
        kind: 'work',
        summary:
          'Stage post-formazione: un’applicazione gestionale CRUD con Angular, Java Spring Boot e Spring Security, OracleSQL e registrazione con verifica via email.',
        stack: ['Angular', 'Java', 'Spring Boot', 'Spring Security', 'OracleSQL'],
      },
    ],
  },
  {
    id: 'pegaso',
    organization: 'Università Telematica Pegaso',
    role: 'Laurea triennale in Informatica',
    period: 'Gen 2026 — Oggi',
    active: true,
    kind: 'education',
    summary: 'Corso di laurea triennale in Informatica a Roma, frequentato insieme al lavoro a tempo pieno.',
  },
  {
    id: 'tsi-course',
    organization: 'TSI S.r.l.',
    role: 'Corso di programmazione Full-Stack',
    period: 'Mag 2021 — Ago 2021',
    active: false,
    kind: 'education',
    summary: 'Percorso intensivo di sviluppo software full-stack a Roma.',
  },
];

export const IT_PORTFOLIO: PortfolioText = {
  profile: {
    storyBadge: 'Costruito con agenti AI',
    storyBadgeCta: 'Scopri come',
    headlineRole: 'Senior Frontend Developer e architetto Angular.',
    headlinePitch:
      'Progetto e realizzo piattaforme micro-frontend per clienti delle forze dell’ordine, dell’energia e del settore bancario, dal primo commit alla produzione.',
    availability: 'Disponibile per ruoli Senior e Lead Frontend',
    availabilityDetail: 'Roma o da remoto',
    studyingAt: 'Università Telematica Pegaso — Informatica',
    location: 'Roma, Italia',
    bioTitle: `Chi è ${PORTFOLIO_PROFILE.name}?`,
    bioPrimary:
      'Frontend Developer con oltre 5 anni di esperienza, attualmente Senior Frontend Developer in Experis S.r.l., specializzato in Angular, TypeScript e in tutti i principali strumenti e librerie Angular/Frontend (come RxJS, Material e Bootstrap, per citarne alcuni).',
    bioSecondary:
      'Studente di Informatica all’Università Telematica Pegaso, con base a Roma. Esperienza nel guidare architettura, progettazione e sviluppo di progetti interamente da zero.',
    projectsIntro:
      'Una selezione di piattaforme e architetture enterprise realizzate per forze dell’ordine, OSInt, energia, settore bancario e pubblica amministrazione.',
    pageTitle: 'Gian Carlo Guidotti — Frontend Developer | Angular e TypeScript',
    metaDescription:
      'Senior Frontend Developer specializzato in Angular, TypeScript, Signals, Micro-frontend e architetture web enterprise. Con base a Roma.',
    cvPdfPath: '/Gian-Carlo-Guidotti-CV-IT.pdf',
  },
  navLinks: [
    { id: 'about', label: 'Chi sono', href: '#about' },
    { id: 'experience', label: 'Esperienza', href: '#experience' },
    { id: 'work', label: 'Progetti', href: '#work' },
    { id: 'contact', label: 'Contatti', href: '#contact' },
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
      label: 'Architettura',
      skills: [
        { name: 'Integrazione REST API', core: true },
        { name: 'Microfrontend', core: true },
        { name: 'NgRx' },
        { name: 'Module Federation' },
        { name: 'Keycloak / JWT Auth' },
        { name: 'Generazione client OpenAPI' },
      ],
    },
    {
      label: 'Backend e dati',
      skills: [{ name: 'Java / Spring Boot' }, { name: 'PostgreSQL / MySQL' }, { name: 'OracleSQL' }],
    },
    {
      label: 'Strumenti',
      skills: [
        { name: 'Git', core: true },
        { name: 'DevTools / VSCode', core: true },
      ],
    },
  ],
  spokenLanguages: [
    { name: 'Italiano', level: 'Madrelingua' },
    { name: 'Inglese', level: 'Professionale' },
  ],
  workPrinciples: [
    {
      title: 'Architettura dal primo giorno',
      text: 'Responsabile dell’architettura frontend di un nuovo portale per le forze dell’ordine fin dal primo commit.',
    },
    {
      title: 'Guida delle scelte frontend',
      text: 'Frontend Lead in TSI dal 2024: architettura frontend, librerie e standard di codice.',
    },
    {
      title: 'Librerie condivise',
      text: 'Librerie Angular riutilizzabili: client OpenAPI, stili per il login Keycloak, componenti per portali energetici.',
    },
    {
      title: 'Quality gate',
      text: 'Formattazione, budget, test unitari, E2E e di accessibilità a ogni merge, come su questo sito.',
    },
  ],
  timeline: TIMELINE,
  projects: [
    {
      id: 'sports-illicit-portal',
      title: 'Portale di segnalazione illeciti sportivi',
      client: 'DXC Technology · Experis S.r.l.',
      period: '2025 — Oggi',
      description:
        'Nuovo portale per le forze dell’ordine costruito con Angular 19, micro-frontend con Module Federation, client OpenAPI autogenerati e autenticazione JWT personalizzata con Keycloak.',
      tags: ['Angular 19', 'Module Federation', 'Keycloak', 'OpenAPI'],
      accentLabel: 'Architecture Lead',
    },
    {
      id: 'osint-reporting-suite',
      title: 'Sistema di report automatici OSInt',
      client: 'Telsy · TSI S.r.l.',
      period: '2024 — 2025',
      description:
        'Piattaforma enterprise di intelligence con generazione automatica dei report di ricerca, templating personalizzato dei risultati, PrimeNG e gestione dello stato complessa con NgRx.',
      tags: ['Angular 15', 'NgRx', 'PrimeNG', 'RxJS'],
      accentLabel: 'Enterprise OSInt',
    },
    {
      id: 'energy-grid-suite',
      title: 'Suite per rete elettrica e sottostazioni',
      client: 'Reply · TSI S.r.l.',
      period: '2024',
      description:
        'App mobile per le sottostazioni elettriche nazionali con Angular Google Maps e Leaflet, più due portali accoppiati di ottimizzazione energetica basati su una libreria Angular personalizzata condivisa.',
      tags: ['Angular 17', 'Google Maps', 'Leaflet'],
      accentLabel: 'Settore energia',
    },
  ],
  heroFacts: [
    { value: '5+ anni', label: 'di Angular in produzione' },
    { value: String(countEngagements(TIMELINE)), label: 'progetti enterprise' },
    { value: '5', label: 'settori' },
    { value: 'Frontend Lead', label: 'dal 2024' },
  ],
  ui: {
    header: { navLabel: 'Navigazione principale', home: 'Home', menu: 'Menu' },
    storyBack: 'Torna al portfolio',
    languageToggle: { label: 'Italiano', ariaLabel: 'Italiano, passa all’inglese' },
    themeToggle: {
      dark: 'Tema scuro',
      light: 'Tema chiaro',
      darkAria: 'Tema scuro, passa al tema chiaro',
      lightAria: 'Tema chiaro, passa al tema scuro',
    },
    scrollTop: 'Torna su',
    copyEmail: 'Copia l’indirizzo email',
    copyPhone: 'Copia il numero di telefono',
    hero: { downloadCv: 'Scarica il CV', pdf: '(PDF)', email: 'Email', scrollDown: 'Vai alla sezione Chi sono' },
    about: {
      heading: 'Chi sono',
      workingAt: 'Lavoro in',
      studyingAt: 'Studio presso',
      skillsTitle: 'Tecnologie e strumenti',
      mainFocus: 'Focus principale',
      coreSkill: '(competenza chiave)',
      languages: 'Lingue:',
      howIWork: 'Come lavoro',
    },
    experience: {
      heading: 'Esperienza e formazione',
      education: 'Formazione',
      showEngagements: (count) => `Mostra i ${count} progetti`,
      hideEngagements: 'Nascondi i progetti',
    },
    projects: {
      heading: 'Progetti recenti',
      live: 'Live · sei qui',
      storyTitle: 'Questo portfolio',
      storyDescription:
        'Un sito Angular 22 prerenderizzato sull’edge di Cloudflare, costruito da agenti AI che lavorano con regole di progetto rigide, quattro gate automatici e un’approvazione umana.',
      storyCta: 'Scopri come è stato costruito →',
      source: 'Sorgente',
      storyTags: ['Angular 22 SSR', 'Cloudflare Workers', 'Claude Code', 'Playwright'],
      commitsOver: (days) => `commit · ${days} giorni`,
      branchesMerged: 'branch integrati',
      automatedTests: 'test automatici',
    },
    contact: {
      heading: 'Contattami',
      email: 'Email',
      phone: 'Telefono',
      location: 'Città',
      copyEmailValue: (email) => `Copia l’indirizzo email ${email}`,
      copyPhoneValue: (phone) => `Copia il numero di telefono ${phone}`,
    },
    cv: {
      title: 'CV — Gian Carlo Guidotti, Senior Frontend Developer',
      description: 'CV stampabile di Gian Carlo Guidotti, Senior Frontend Developer (Angular, TypeScript) a Roma.',
      back: '← Portfolio',
      downloadPdf: 'Scarica il PDF',
      role: 'Senior Frontend Developer · Angular e TypeScript',
      contacts: 'Contatti',
      experience: 'Esperienza',
      asideLabel: 'Competenze, formazione e lingue',
      skills: 'Competenze',
      education: 'Formazione',
      languages: 'Lingue',
    },
  },
};
