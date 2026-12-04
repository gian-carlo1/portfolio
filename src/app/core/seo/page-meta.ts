import { Meta } from '@angular/platform-browser';
import { PORTFOLIO_PROFILE } from '../../data/portfolio-content';
import { DEFAULT_LANG, Lang, LANGS, localizeUrl, OG_LOCALES } from '../i18n/language';

export interface PageMeta {
  readonly title: string;
  readonly description: string;
  /** English route path, e.g. `/cv`. */
  readonly path: string;
  readonly lang: Lang;
}

const OG_IMAGE = { path: '/og-image.png', width: '1200', height: '630' };

/** Absolute when `siteUrl` is set; link-preview crawlers ignore relative image URLs. */
export function siteUrl(path: string): string {
  return PORTFOLIO_PROFILE.siteUrl ? new URL(path, PORTFOLIO_PROFILE.siteUrl).href : path;
}

/** Sets the description, Open Graph and Twitter tags, and the links to the page in every language. */
export function setPageMeta(meta: Meta, doc: Document, page: PageMeta): void {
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
    'og:locale': OG_LOCALES[page.lang],
    'og:locale:alternate': OG_LOCALES[LANGS.find((lang) => lang !== page.lang) ?? DEFAULT_LANG],
  };
  if (PORTFOLIO_PROFILE.siteUrl) {
    tags['og:url'] = siteUrl(localizeUrl(page.path, page.lang));
  }

  meta.updateTag({ name: 'description', content: page.description });
  for (const [property, content] of Object.entries(tags)) {
    meta.updateTag({ property, content });
  }
  meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
  meta.updateTag({ name: 'twitter:title', content: page.title });
  meta.updateTag({ name: 'twitter:description', content: page.description });
  meta.updateTag({ name: 'twitter:image', content: image });
  setAlternateLinks(doc, page.path);
  setCanonicalLink(doc, page.path, page.lang);
}

/** `<link rel="alternate" hreflang>` for each language, plus `x-default` for English. */
function setAlternateLinks(doc: Document, path: string): void {
  const links: [string, Lang][] = [...LANGS.map((lang): [string, Lang] => [lang, lang]), ['x-default', DEFAULT_LANG]];
  for (const [hreflang, lang] of links) {
    let link = doc.head.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${hreflang}"]`);
    if (!link) {
      link = doc.createElement('link');
      link.setAttribute('rel', 'alternate');
      link.setAttribute('hreflang', hreflang);
      doc.head.appendChild(link);
    }
    // The attribute, not the property, so a relative URL stays relative in the prerendered HTML.
    link.setAttribute('href', siteUrl(localizeUrl(path, lang)));
  }
}

/** `<link rel="canonical">` to the production URL, so copies such as the develop site defer to it. */
function setCanonicalLink(doc: Document, path: string, lang: Lang): void {
  let link = doc.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = doc.createElement('link');
    link.setAttribute('rel', 'canonical');
    doc.head.appendChild(link);
  }
  link.setAttribute('href', siteUrl(localizeUrl(path, lang)));
}

/** schema.org `Person` for search results; added once, so hydration keeps the prerendered copy. */
export function addPersonJsonLd(doc: Document): void {
  const id = 'person-jsonld';
  if (doc.getElementById(id)) {
    return;
  }
  const { name, email, githubUrl, linkedinUrl } = PORTFOLIO_PROFILE;
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name,
    jobTitle: 'Senior Frontend Developer',
    email: `mailto:${email}`,
    address: { '@type': 'PostalAddress', addressLocality: 'Rome', addressCountry: 'IT' },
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
