import { expect, test } from './support';

test.describe('Search engines', () => {
  test('robots.txt allows crawling and points to the sitemap', async ({ request }) => {
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('Allow: /');
    expect(robots).toContain('Sitemap: https://giancarlo-dev.com/sitemap.xml');
  });

  test('the sitemap lists each page at the canonical URL it declares', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    expect(locs).toHaveLength(8);

    for (const loc of locs) {
      const html = await (await request.get(new URL(loc).pathname)).text();
      expect(html, loc).toContain(`<link rel="canonical" href="${loc}">`);
    }
  });
});
