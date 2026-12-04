import AxeBuilder from '@axe-core/playwright';
import { expect, expectScrollY, sectionTop, test, waitForTransitionsToSettle } from './support';

test.describe('Languages', () => {
  test('the Italian portfolio is prerendered in Italian and passes axe-core', async ({ page, request }) => {
    const html = await (await request.get('/it')).text();
    expect(html).toContain('<html lang="it"');
    expect(html).toContain('Esperienza e formazione');
    expect(html).toMatch(/<link rel="alternate" hreflang="en" href="https:\/\/giancarlo-dev\.com\/">/);

    await page.goto('/it');
    await expect(page.getByRole('heading', { level: 2, name: 'Chi sono' })).toBeAttached();
    await expect(page.getByRole('navigation', { name: 'Navigazione principale' })).toBeVisible();
    await waitForTransitionsToSettle(page);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

  test('the switch opens the same section in the other language and back', async ({ page }) => {
    await page.goto('/');
    await page
      .getByRole('navigation', { name: 'Primary navigation' })
      .getByRole('link', { name: 'Experience' })
      .click();
    await expectScrollY(page).toBe(await sectionTop(page, 'experience'));

    await page.getByRole('button', { name: 'English, switch to Italian' }).click();
    await expect(page).toHaveURL(/\/it$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'it');
    await expect(page).toHaveTitle(/Angular e TypeScript/);
    await expect(page.getByRole('heading', { level: 2, name: 'Esperienza e formazione' })).toBeInViewport();

    await page.getByRole('button', { name: 'Italiano, passa all’inglese' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 2, name: 'Experience & education' })).toBeInViewport();
  });

  test('the Italian hero and CV offer the Italian PDF', async ({ page, request }) => {
    await page.goto('/it');
    const href = await page.locator('.hero-actions .pill-btn-accent').getAttribute('href');
    expect(href).toBe('/Gian-Carlo-Guidotti-CV-IT.pdf');
    const pdf = await request.get(href!);
    expect(pdf.ok()).toBeTruthy();
    expect((await pdf.body()).subarray(0, 4).toString()).toBe('%PDF');

    await page.goto('/it/cv');
    await expect(page.getByRole('heading', { level: 2, name: 'Esperienza' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Scarica il PDF' })).toHaveAttribute('href', href!);
    await waitForTransitionsToSettle(page);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

  test('the Italian case study keeps its links in Italian', async ({ page }) => {
    await page.goto('/it/how-its-built');
    const nav = page.getByRole('navigation', { name: 'Navigazione principale' });
    await expect(page.getByRole('heading', { level: 1, name: /Come è stato costruito/ })).toBeVisible();

    await nav.getByRole('link', { name: 'Agenti' }).click();
    await expect(page).toHaveURL(/\/it\/how-its-built#agents$/);
    await waitForTransitionsToSettle(page);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await page.getByRole('link', { name: 'Torna al portfolio', exact: true }).click();
    await expect(page).toHaveURL(/\/it#work$/);
    await expect(page.getByRole('heading', { level: 2, name: 'Progetti recenti' })).toBeInViewport();
  });
});
