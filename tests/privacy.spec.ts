import AxeBuilder from '@axe-core/playwright';
import { expect, test, waitForTransitionsToSettle } from './support';

test.describe('Privacy notice', () => {
  for (const { path, footer, title } of [
    { path: '/', footer: '/privacy', title: 'Privacy notice' },
    { path: '/it', footer: '/it/privacy', title: 'Informativa sulla privacy' },
  ]) {
    test(`${footer} opens from the footer, is prerendered and passes axe-core`, async ({ page, request }) => {
      expect(await (await request.get(footer)).text()).toContain(title);

      await page.goto(path);
      await page.locator('[appSiteFooter]').getByRole('link', { name: 'Privacy' }).click();
      await expect(page).toHaveURL(new RegExp(`${footer}$`));
      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
      await waitForTransitionsToSettle(page);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    });
  }

  test('the contact form links to the notice', async ({ page }) => {
    await page.goto('/');
    // The form is deferred until Contact, the last section, scrolls into view.
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await expect(page.locator('.contact-form-privacy a')).toHaveAttribute('href', '/privacy');
  });
});
