import { Meta } from '@angular/platform-browser';
import { PORTFOLIO_PROFILE } from '../../data/portfolio-content';

export interface PageMeta {
  readonly title: string;
  readonly description: string;
  /** Route path, e.g. `/cv`. */
  readonly path: string;
}

const OG_IMAGE = { path: '/og-image.png', width: '1200', height: '630' };

/** Absolute when `siteUrl` is set; link-preview crawlers ignore relative image URLs. */
export function siteUrl(path: string): string {
  return PORTFOLIO_PROFILE.siteUrl ? new URL(path, PORTFOLIO_PROFILE.siteUrl).href : path;
}

/** Sets the description plus Open Graph and Twitter tags used for link previews. */
export function setPageMeta(meta: Meta, page: PageMeta): void {
  const image = siteUrl(OG_IMAGE.path);
  const tags: Record<string, string> = {
    'og:type': 'website',
    'og:site_name': PORTFOLIO_PROFILE.name,
    'og:title': page.title,
    'og:description': page.description,
    'og:image': image,
    'og:image:width': OG_IMAGE.width,
    'og:image:height': OG_IMAGE.height,
    'og:image:alt': `${PORTFOLIO_PROFILE.name}, Senior Frontend Developer`,
  };
  if (PORTFOLIO_PROFILE.siteUrl) {
    tags['og:url'] = siteUrl(page.path);
  }

  meta.updateTag({ name: 'description', content: page.description });
  for (const [property, content] of Object.entries(tags)) {
    meta.updateTag({ property, content });
  }
  meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
  meta.updateTag({ name: 'twitter:title', content: page.title });
  meta.updateTag({ name: 'twitter:description', content: page.description });
  meta.updateTag({ name: 'twitter:image', content: image });
}

/** schema.org `Person` for search results; added once, so hydration keeps the prerendered copy. */
export function addPersonJsonLd(doc: Document): void {
  const id = 'person-jsonld';
  if (doc.getElementById(id)) {
    return;
  }
  const { name, email, githubUrl, linkedinUrl, location } = PORTFOLIO_PROFILE;
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name,
    jobTitle: 'Senior Frontend Developer',
    email: `mailto:${email}`,
    address: { '@type': 'PostalAddress', addressLocality: location.split(',')[0], addressCountry: 'IT' },
    worksFor: { '@type': 'Organization', name: PORTFOLIO_PROFILE.workingAt },
    knowsAbout: ['Angular', 'TypeScript', 'RxJS', 'Signals', 'Micro-frontends', 'Module Federation'],
    sameAs: [githubUrl, linkedinUrl].filter(Boolean),
    ...(PORTFOLIO_PROFILE.siteUrl ? { url: PORTFOLIO_PROFILE.siteUrl } : {}),
  };
  const script = doc.createElement('script');
  script.id = id;
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(person);
  doc.head.appendChild(script);
}
