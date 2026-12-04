import AxeBuilder from '@axe-core/playwright';
import { expect, test, waitForTransitionsToSettle } from './support';

test.describe('Hiring essentials', () => {
  test('the hero CV button downloads a real PDF and the touch icon and preview image exist', async ({
    page,
    request,
  }) => {
    await page.goto('/');
    const href = await page.locator('.hero-actions .pill-btn-accent').getAttribute('href');

    const pdf = await request.get(href!);
    expect(pdf.ok()).toBeTruthy();
    expect((await pdf.body()).subarray(0, 4).toString()).toBe('%PDF');
    for (const asset of ['/favicon.svg', '/og-image.png', '/apple-touch-icon.png']) {
      expect((await request.get(asset)).ok(), asset).toBeTruthy();
    }
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /og-image\.png$/);
  });

  test('the TSI engagements open from their toggle', async ({ page }) => {
    await page.goto('/');
    await page
      .getByRole('navigation', { name: 'Primary navigation' })
      .getByRole('link', { name: 'Experience' })
      .click();
    const toggle = page.locator('#experience summary');
    const firstChild = page.locator('#experience .timeline-child').first();

    await expect(firstChild).toBeHidden();
    await toggle.click();
    await expect(firstChild).toBeVisible();
    await expect(toggle).toHaveText(/Hide the engagements/);
  });

  test('the printable CV passes axe-core and hides the floating nav', async ({ page }) => {
    await page.goto('/cv');
    await expect(page.getByRole('heading', { level: 1, name: 'Gian Carlo Guidotti' })).toBeVisible();
    await expect(page.locator('[appSiteHeader]')).toBeHidden();
    await waitForTransitionsToSettle(page);

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test('the case study links every chapter to its source on GitHub', async ({ page }) => {
    await page.goto('/how-its-built');
    const links = page.locator('.source-link');

    await expect(links).toHaveCount(4);
    for (const href of await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')))) {
      expect(href).toMatch(/^https:\/\/github\.com\/gian-carlo1\/portfolio\/(blob|tree)\/main\//);
    }
  });
});
