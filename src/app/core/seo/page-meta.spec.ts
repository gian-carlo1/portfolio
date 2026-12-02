import { TestBed } from '@angular/core/testing';
import { DOCUMENT } from '@angular/common';
import { Meta } from '@angular/platform-browser';
import { PORTFOLIO_PROFILE } from '../../data/portfolio-content';
import { addPersonJsonLd, setPageMeta, siteUrl } from './page-meta';

describe('page meta', () => {
  it('should set the description, Open Graph and Twitter tags', () => {
    const meta = TestBed.inject(Meta);
    setPageMeta(meta, { title: 'T', description: 'D', path: '/x' });

    expect(meta.getTag('name="description"')?.content).toBe('D');
    expect(meta.getTag('property="og:title"')?.content).toBe('T');
    expect(meta.getTag('property="og:image"')?.content).toBe(siteUrl('/og-image.png'));
    expect(meta.getTag('name="twitter:card"')?.content).toBe('summary_large_image');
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
