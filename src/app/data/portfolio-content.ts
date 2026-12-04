export interface NavLink {
  readonly id: string;
  readonly label: string;
  readonly href: string;
}

export interface SkillGroup {
  readonly label: string;
  /** Shown first, full width, as the main area of work. */
  readonly featured?: boolean;
  readonly skills: readonly { readonly name: string; readonly core?: boolean }[];
}

export interface SpokenLanguage {
  readonly name: string;
  readonly level: string;
}

export interface HeroFact {
  readonly value: string;
  readonly label: string;
}

export interface WorkPrinciple {
  readonly title: string;
  readonly text: string;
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

/** Language-neutral profile facts; translated copy lives in `data/en` and `data/it`. */
export const PORTFOLIO_PROFILE = {
  name: 'Gian Carlo Guidotti',
  initials: 'GG',
  workingAt: 'Experis S.r.l.',
  email: 'g.guidotti2000@gmail.com',
  phone: '+39 3665041324',
  emailHref: 'mailto:g.guidotti2000@gmail.com',
  phoneHref: 'tel:+393665041324',
  githubUrl: 'https://github.com/gian-carlo1',
  repoUrl: 'https://github.com/gian-carlo1/portfolio',
  /** Public site origin for link previews, e.g. `https://example.dev`; empty keeps URLs relative. */
  siteUrl: 'https://giancarlo-dev.com',
  /** Empty hides every LinkedIn link; paste the profile URL to show them. */
  linkedinUrl: '',
  footerCopyright: 'Gian Carlo Guidotti © 2026',
} as const;

export interface ProfileText {
  readonly storyBadge: string;
  readonly storyBadgeCta: string;
  readonly headlineRole: string;
  readonly headlinePitch: string;
  readonly availability: string;
  readonly availabilityDetail: string;
  readonly studyingAt: string;
  readonly location: string;
  readonly bioTitle: string;
  readonly bioPrimary: string;
  readonly bioSecondary: string;
  readonly projectsIntro: string;
  readonly pageTitle: string;
  readonly metaDescription: string;
  /** Regenerate with `npm run assets:render` after editing the CV content. */
  readonly cvPdfPath: string;
}

/** Template copy, grouped by the component that shows it. */
export interface PortfolioUi {
  readonly header: { readonly navLabel: string; readonly home: string; readonly menu: string };
  readonly storyBack: string;
  /** The visible label names the current language; the accessible name starts with it. */
  readonly languageToggle: { readonly label: string; readonly ariaLabel: string };
  readonly themeToggle: {
    readonly dark: string;
    readonly light: string;
    readonly darkAria: string;
    readonly lightAria: string;
  };
  readonly scrollTop: string;
  readonly copyEmail: string;
  readonly copyPhone: string;
  readonly privacyLink: string;
  readonly hero: {
    readonly downloadCv: string;
    readonly pdf: string;
    readonly email: string;
    readonly scrollDown: string;
  };
  readonly about: {
    readonly heading: string;
    readonly workingAt: string;
    readonly studyingAt: string;
    readonly skillsTitle: string;
    readonly mainFocus: string;
    readonly coreSkill: string;
    readonly languages: string;
    readonly howIWork: string;
  };
  readonly experience: {
    readonly heading: string;
    readonly education: string;
    readonly showEngagements: (count: number) => string;
    readonly hideEngagements: string;
  };
  readonly projects: {
    readonly heading: string;
    readonly live: string;
    readonly storyTitle: string;
    readonly storyDescription: string;
    readonly storyCta: string;
    readonly source: string;
    readonly storyTags: readonly string[];
    readonly commitsOver: (days: number) => string;
    readonly branchesMerged: string;
    readonly automatedTests: string;
  };
  readonly contact: {
    readonly heading: string;
    readonly email: string;
    readonly phone: string;
    readonly location: string;
    readonly copyEmailValue: (email: string) => string;
    readonly copyPhoneValue: (phone: string) => string;
    readonly form: ContactFormText;
  };
  readonly cv: {
    readonly title: string;
    readonly description: string;
    readonly back: string;
    readonly downloadPdf: string;
    readonly role: string;
    readonly contacts: string;
    readonly experience: string;
    readonly asideLabel: string;
    readonly skills: string;
    readonly education: string;
    readonly languages: string;
  };
}

/** Labels, validation messages and status lines of the contact form. */
export interface ContactFormText {
  readonly title: string;
  readonly intro: string;
  readonly name: string;
  readonly email: string;
  readonly message: string;
  readonly messagePlaceholder: string;
  readonly send: string;
  readonly sending: string;
  readonly sent: string;
  readonly failed: string;
  readonly rateLimited: string;
  readonly captcha: string;
  /** Line under the form before the privacy link. */
  readonly privacyNote: string;
  readonly nameRequired: string;
  readonly emailRequired: string;
  readonly emailInvalid: string;
  readonly messageTooShort: (min: number) => string;
  readonly charCount: (count: number, max: number) => string;
}

/** Everything the portfolio and CV pages show in one language. */
export interface PortfolioText {
  readonly profile: ProfileText;
  readonly navLinks: readonly NavLink[];
  readonly skillGroups: readonly SkillGroup[];
  readonly spokenLanguages: readonly SpokenLanguage[];
  readonly workPrinciples: readonly WorkPrinciple[];
  readonly timeline: readonly TimelineEntry[];
  readonly projects: readonly FeaturedProject[];
  readonly heroFacts: readonly HeroFact[];
  readonly ui: PortfolioUi;
}

/** Client engagements in the timeline, internships excluded, for the hero proof strip. */
export function countEngagements(timeline: readonly TimelineEntry[]): number {
  return timeline
    .filter((entry) => entry.kind === 'work')
    .flatMap((entry) =>
      entry.children?.length ? entry.children.filter((child) => !child.id.endsWith('internship')) : [entry]
    ).length;
}
