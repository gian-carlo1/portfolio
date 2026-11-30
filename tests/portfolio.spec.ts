import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Precision Studio Portfolio', () => {
  test('renders main heading, landmarks, and interactive tabs without console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1, name: /Built with Expertise\./ })).toBeVisible();
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('main')).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();

    await page.getByRole('tab', { name: 'Cloudflare & CI/CD' }).click();
    await expect(page.getByText('AGENTS.md + architecture.md')).toBeVisible();

    await page.getByRole('button', { name: /04\. Cloudflare Edge Deploy/ }).click();
    await expect(page.getByText('wrangler.jsonc + @angular/ssr')).toBeVisible();

    await page.getByRole('tab', { name: 'Angular + Fullstack' }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Angular & Frontend' })).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('passes axe-core accessibility checks in dark and light modes', async ({ page }) => {
    await page.goto('/');

    const initialTheme = await page.locator('html').getAttribute('data-theme');
    const toggledTheme = initialTheme === 'dark' ? 'light' : 'dark';

    const firstResults = await new AxeBuilder({ page }).analyze();
    expect(firstResults.violations).toEqual([]);

    await page.locator('.theme-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', toggledTheme);

    const secondResults = await new AxeBuilder({ page }).analyze();
    expect(secondResults.violations).toEqual([]);
  });
});
