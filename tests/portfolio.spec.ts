import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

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
