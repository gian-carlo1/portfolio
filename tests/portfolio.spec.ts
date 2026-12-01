import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';

/**
 * Waits until no CSS transitions or finite CSS animations (e.g. the hero reveal) are running,
 * so axe samples final, not interpolated, colors. Infinite decorative loops and
 * scroll-driven animations are ignored.
 */
async function waitForTransitionsToSettle(page: Page): Promise<void> {
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every(
        (animation) =>
          animation.playState === 'finished' ||
          // Scroll-driven animations track scroll position, never time.
          !(animation.timeline instanceof DocumentTimeline) ||
          (!(animation instanceof CSSTransition) && animation.effect?.getTiming().iterations === Infinity)
      )
  );
}

test.describe('Gian Carlo Guidotti Portfolio', () => {
  test('renders hero, landmarks, CV sections, and projects without console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1, name: 'Gian Carlo Guidotti' })).toBeVisible();
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('main')).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();

    await expect(page.getByRole('heading', { level: 2, name: 'About me' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Experience & education' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Latest projects' })).toBeVisible();

    await expect(page.getByText('Experis S.r.l. — DXC Technology').first()).toBeVisible();
    await expect(page.getByRole('heading', { level: 3, name: 'Sports Illicit Reporting Portal' })).toBeVisible();

    // The DEV ENVIRONMENT badge belongs to the develop worker build only.
    await expect(page.getByText('DEV ENVIRONMENT')).toHaveCount(0);

    expect(errors).toEqual([]);
  });

  test('passes axe-core accessibility checks in dark and light modes', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', /dark|light/);
    await waitForTransitionsToSettle(page);

    const initialTheme = await page.locator('html').getAttribute('data-theme');
    const toggledTheme = initialTheme === 'dark' ? 'light' : 'dark';

    const firstResults = await new AxeBuilder({ page }).analyze();
    expect(firstResults.violations).toEqual([]);

    await page.locator('.theme-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', toggledTheme);
    await waitForTransitionsToSettle(page);

    const secondResults = await new AxeBuilder({ page }).analyze();
    expect(secondResults.violations).toEqual([]);
  });

  test('primary nav has one link per section and pill buttons use the theme palette', async ({ page }) => {
    await page.goto('/');

    const nav = page.getByRole('navigation', { name: 'Primary navigation' });
    await expect(nav.getByRole('link', { name: 'Contact' })).toHaveCount(1);

    await nav.getByRole('link', { name: 'Experience' }).click();
    await expect(nav.getByRole('link', { name: 'Experience' })).toHaveClass(/is-active/);

    const pillBg = await page
      .locator('.hero-actions button.pill-btn')
      .first()
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(pillBg).toBe('rgba(0, 0, 0, 0)');
  });
});
