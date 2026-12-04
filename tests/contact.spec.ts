import AxeBuilder from '@axe-core/playwright';
import type { Locator, Page } from '@playwright/test';
import { expect, test, TURNSTILE_TOKEN } from './support';

test.describe('Contact form', () => {
  async function openForm(page: Page): Promise<Locator> {
    await page.goto('/');
    // Contact is the last section; at the page end its scroll-linked fade is complete.
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    const form = page.getByRole('form', { name: 'Send a message' });
    await expect(form).toBeVisible();
    return form;
  }

  async function fill(form: Locator): Promise<void> {
    await form.getByLabel('Name').fill('Maria Rossi');
    await form.getByLabel('Email').fill('maria@example.com');
    await form.getByLabel('Message').fill('We are hiring a senior Angular developer in Rome.');
  }

  test('flags every empty field without posting, and passes axe while showing errors', async ({ page }) => {
    let posted = false;
    await page.route('**/api/contact', (route) => ((posted = true), route.fulfill({ status: 200, body: '{}' })));
    const form = await openForm(page);

    await form.getByRole('button', { name: 'Send message' }).click();

    await expect(form.getByLabel('Name')).toHaveAttribute('aria-invalid', 'true');
    await expect(form.getByText('Please enter your email address.')).toBeVisible();
    expect(posted).toBe(false);
    expect((await new AxeBuilder({ page }).include('form.contact-form').analyze()).violations).toEqual([]);
  });

  test('posts the message as JSON, then confirms and clears the form', async ({ page }) => {
    let body: unknown;
    await page.route('**/api/contact', (route) => {
      body = route.request().postDataJSON();
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
    });
    const form = await openForm(page);

    await fill(form);
    await form.getByRole('button', { name: 'Send message' }).click();

    await expect(form.getByRole('status')).toContainText('Thanks, your message is on its way.');
    await expect(form.getByLabel('Message')).toHaveValue('');
    expect(body).toEqual({
      name: 'Maria Rossi',
      email: 'maria@example.com',
      message: 'We are hiring a senior Angular developer in Rome.',
      website: '',
      turnstileToken: TURNSTILE_TOKEN,
    });
    expect((await new AxeBuilder({ page }).include('form.contact-form').analyze()).violations).toEqual([]);
  });

  test('keeps the message and points to email when sending fails', async ({ page }) => {
    await page.route('**/api/contact', (route) => route.fulfill({ status: 503, body: '{"error":"not_configured"}' }));
    const form = await openForm(page);

    await fill(form);
    await form.getByRole('button', { name: 'Send message' }).click();

    await expect(form.getByRole('status')).toContainText('write to me by email');
    await expect(form.getByLabel('Message')).toHaveValue('We are hiring a senior Angular developer in Rome.');
  });
});
