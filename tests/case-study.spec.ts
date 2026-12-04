import AxeBuilder from '@axe-core/playwright';
import { expect, expectScrollY, scrollY, sectionTop, test, waitForTransitionsToSettle } from './support';

test.describe('Case study: how this site was built', () => {
  test('the projects teaser opens the case study, which passes axe in both themes', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await page.getByRole('link', { name: 'See how it was built →' }).click();
    await expect(page).toHaveURL(/\/how-its-built$/);
    await expect(page).toHaveTitle(/How this site was built/);
    await expect(page.getByRole('heading', { level: 1, name: /How this site was built/ })).toBeVisible();
    await expect(page.locator('main')).toHaveCount(1);
    expect(await scrollY(page)).toBe(0);
    // The one-page section scroller belongs to the home page only.
    await expect(page.locator('html')).not.toHaveClass(/section-scroll/);

    for (const name of ['Setup', 'Workflow', 'CI / CD', 'Agents']) {
      await expect(page.getByRole('heading', { level: 2, name })).toBeAttached();
    }

    await waitForTransitionsToSettle(page);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.locator('.theme-toggle').click();
    await waitForTransitionsToSettle(page);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    expect(errors).toEqual([]);
  });

  test('the hero badge is on the first screen and opens the case study', async ({ page }) => {
    await page.goto('/');
    const badge = page.getByRole('link', { name: /Built with AI agents/ });

    await expect(badge).toBeInViewport();
    await badge.click();
    await expect(page).toHaveURL(/\/how-its-built$/);
    await expect(page.getByRole('heading', { level: 1, name: /How this site was built/ })).toBeVisible();
  });

  test('the hero badge stays on one line on narrow phones', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto('/');
    const badge = page.getByRole('link', { name: /Built with AI agents/ });

    await expect(badge).toBeInViewport();
    expect((await badge.boundingBox())!.height).toBeLessThan(52);
  });

  test('chapter links stay on the page, and the way back lands on the projects on a direct visit', async ({ page }) => {
    await page.goto('/how-its-built');
    const nav = page.getByRole('navigation', { name: 'Primary navigation' });

    await nav.getByRole('link', { name: 'Agents' }).click();
    await expect(page).toHaveURL(/\/how-its-built#agents$/);
    await expect(page.locator('#agents h2')).toBeInViewport();
    await expect(nav.getByRole('link', { name: 'Agents' })).toHaveClass(/is-active/);

    await page.getByRole('link', { name: 'Back to portfolio', exact: true }).click();
    await expect(page).toHaveURL(/\/#work$/);
    await expect(page.getByRole('heading', { level: 2, name: 'Latest projects' })).toBeInViewport();
    await expect(page.locator('html')).toHaveClass(/section-scroll/);
  });

  test('the way back returns to the spot the visitor left, and Home opens the top', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Primary navigation' });
    await nav.getByRole('link', { name: 'Experience' }).click();
    const left = await sectionTop(page, 'experience');
    await expectScrollY(page).toBe(left);

    // Leave from Experience through the hero badge (off screen by now), then wander between chapters.
    await page.locator('a.conic-badge').evaluate((badge: HTMLAnchorElement) => badge.click());
    await expect(page).toHaveURL(/\/how-its-built$/);
    await nav.getByRole('link', { name: 'Agents' }).click();
    await expect(page).toHaveURL(/#agents$/);

    await page.getByRole('link', { name: 'Back to portfolio', exact: true }).click();
    await expect(page).toHaveURL(/\/$/);
    await expectScrollY(page).toBe(left);
    await expect(nav.getByRole('link', { name: 'Experience' })).toHaveClass(/is-active/);

    await page.getByRole('link', { name: 'See how it was built →' }).click();
    await expect(page).toHaveURL(/\/how-its-built$/);
    await nav.getByRole('link', { name: 'Home' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expectScrollY(page).toBe(0);
  });

  test('the back-to-top button appears once scrolled and returns to the top', async ({ page }) => {
    await page.goto('/how-its-built');
    const backToTop = page.getByRole('button', { name: 'Back to top' });
    await expect(backToTop).toBeHidden();

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(backToTop).toBeVisible();

    await backToTop.click();
    await expectScrollY(page).toBe(0);
    await expect(backToTop).toBeHidden();
  });

  test('the closing links fade in on a tall screen, where they never clear the reveal line', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1600 });
    await page.goto('/how-its-built');

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(page.locator('p.back')).toHaveClass(/is-inview/);
    await expect(page.getByRole('link', { name: '← Back to the portfolio' })).toHaveCSS('opacity', '1');
  });

  test('the case study is prerendered with its own description', async ({ request }) => {
    const html = await (await request.get('/how-its-built')).text();

    expect(html).toContain('How this site was');
    expect(html).toMatch(/<meta name="description" content="Case study of this portfolio/);
  });
});
