import { TestBed } from '@angular/core/testing';
import { DOCUMENT } from '@angular/common';
import { Meta } from '@angular/platform-browser';
import { PORTFOLIO_PROFILE } from '../../data/portfolio-content';
import { addPersonJsonLd, setPageMeta, siteUrl } from './page-meta';

describe('page meta', () => {
  it('should set the description, Open Graph and Twitter tags', () => {
    const meta = TestBed.inject(Meta);
    setPageMeta(meta, TestBed.inject(DOCUMENT), { title: 'T', description: 'D', path: '/x', lang: 'en' });

    expect(meta.getTag('name="description"')?.content).toBe('D');
    expect(meta.getTag('property="og:title"')?.content).toBe('T');
    expect(meta.getTag('property="og:image"')?.content).toBe(siteUrl('/og-image.png'));
    expect(meta.getTag('name="twitter:card"')?.content).toBe('summary_large_image');
    expect(meta.getTag('property="og:locale"')?.content).toBe('en_US');
  });

  it('should link the page in every language, once each, with English as the default', () => {
    const doc = TestBed.inject(DOCUMENT);
    const meta = TestBed.inject(Meta);
    setPageMeta(meta, doc, { title: 'T', description: 'D', path: '/cv', lang: 'it' });
    setPageMeta(meta, doc, { title: 'T', description: 'D', path: '/cv', lang: 'it' });
    const links = Array.from(doc.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]'));
    const hrefs = Object.fromEntries(links.map((link) => [link.hreflang, link.getAttribute('href')]));

    expect(links.length).toBe(3);
    expect(hrefs).toEqual({ en: siteUrl('/cv'), it: siteUrl('/it/cv'), 'x-default': siteUrl('/cv') });
    expect(meta.getTag('property="og:locale"')?.content).toBe('it_IT');
    links.forEach((link) => link.remove());
  });

  it('should set one canonical link to the page in its own language', () => {
    const doc = TestBed.inject(DOCUMENT);
    const meta = TestBed.inject(Meta);
    setPageMeta(meta, doc, { title: 'T', description: 'D', path: '/cv', lang: 'en' });
    setPageMeta(meta, doc, { title: 'T', description: 'D', path: '/cv', lang: 'it' });
    const links = doc.querySelectorAll('link[rel="canonical"]');

    expect(links.length).toBe(1);
    expect(links[0].getAttribute('href')).toBe(siteUrl('/it/cv'));
    links[0].remove();
  });

  it('should keep URLs relative until a site URL is configured', () => {
    expect(siteUrl('/cv')).toBe(PORTFOLIO_PROFILE.siteUrl ? new URL('/cv', PORTFOLIO_PROFILE.siteUrl).href : '/cv');
  });

  it('should add the Person JSON-LD once', () => {
    const doc = TestBed.inject(DOCUMENT);
    addPersonJsonLd(doc);
    addPersonJsonLd(doc);
    const scripts = doc.querySelectorAll('#person-jsonld');

    expect(scripts.length).toBe(1);
    expect(JSON.parse(scripts[0].textContent!).name).toBe(PORTFOLIO_PROFILE.name);
    scripts[0].remove();
  });
});
