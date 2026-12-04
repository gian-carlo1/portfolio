import AxeBuilder from '@axe-core/playwright';
import type { Locator } from '@playwright/test';
import { expect, expectScrollY, test, waitForTransitionsToSettle } from './support';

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

    // Mouse users copy contact details; the call/email links are for touch screens.
    await expect(page.locator('.hero-actions').getByRole('button', { name: 'Copy email address' })).toBeVisible();
    await expect(page.locator('.hero-actions').getByRole('link', { name: 'Email' })).toHaveCount(0);
  });

  test('chips highlight on hover without waiting for their reveal delay', async ({ page }) => {
    // Tall enough for all of About, whatever the fonts, so its skills card is revealed.
    await page.setViewportSize({ width: 1280, height: 1000 });
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Primary navigation' });
    const fill = (chip: Locator) => chip.evaluate((el) => getComputedStyle(el).backgroundColor);
    // Points at the chip where it rests; `hover()` would scroll and fight the section scroller.
    const pointAt = async (chip: Locator) => {
      const box = (await chip.boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    };

    await nav.getByRole('link', { name: 'About' }).click();
    await expect(page.locator('.skills-card')).toHaveClass(/is-inview/);
    const pill = page.locator('.skill-pill').first();
    await expect(pill).toHaveCSS('opacity', '1', { timeout: 5000 });
    const restingPill = await fill(pill);
    await pointAt(pill);
    await expect.poll(() => fill(pill)).not.toBe(restingPill);

    await nav.getByRole('link', { name: 'Projects' }).click();
    const tag = page.locator('#work .tech-tag').first();
    await expect(tag).toBeInViewport();
    // The tag must stay unfilled once its reveal is over.
    await waitForTransitionsToSettle(page);
    expect(await fill(tag)).toBe('rgba(0, 0, 0, 0)');
    await pointAt(tag);
    await expect.poll(() => fill(tag)).not.toBe('rgba(0, 0, 0, 0)');
  });

  test('the back-to-top button glides home through the section scroller', async ({ page }) => {
    await page.goto('/');
    const backToTop = page.getByRole('button', { name: 'Back to top' });
    await expect(backToTop).toBeHidden();

    await page
      .getByRole('navigation', { name: 'Primary navigation' })
      .getByRole('link', { name: /contact/i })
      .click();
    await expect(backToTop).toBeVisible();

    await backToTop.click();
    await expectScrollY(page).toBe(0);
    await expect(backToTop).toBeHidden();
  });

  test('buttons shrink while pressed and show no tap highlight', async ({ page }) => {
    await page.goto('/');
    const button = page.locator('.hero-actions .pill-btn-accent');
    const scale = () => button.evaluate((el) => getComputedStyle(el).scale);

    expect(
      await page.locator('html').evaluate((el) => getComputedStyle(el).getPropertyValue('-webkit-tap-highlight-color'))
    ).toBe('rgba(0, 0, 0, 0)');
    expect(await scale()).toBe('none');
    // The hero slides in; pressing mid-reveal can miss the moving button on a busy machine.
    await waitForTransitionsToSettle(page);
    await button.hover();
    await page.mouse.down();
    await expect.poll(scale).toBe('0.95');
    await page.mouse.up();
    await expect.poll(scale).toBe('none');
  });
});
