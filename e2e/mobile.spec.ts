import AxeBuilder from '@axe-core/playwright';
import {
  expect,
  expectScrollY,
  pixel7,
  scrollY,
  sectionTop,
  swipe,
  test,
  waitForScrollToSettle,
  waitForTransitionsToSettle,
} from './support';

test.describe('Mobile', () => {
  test.use(pixel7);

  test('header collapses links into a menu that fits the screen', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Primary navigation' });
    const menu = nav.getByRole('button', { name: 'Menu' });

    const navBox = await nav.boundingBox();
    expect(navBox!.x).toBeGreaterThanOrEqual(0);
    expect(navBox!.x + navBox!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
    await expect(nav.getByRole('link', { name: 'Experience' })).toBeHidden();
    await expect(page.locator('.theme-toggle')).toBeHidden();

    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    await expect(nav.getByRole('link', { name: 'Experience' })).toBeVisible();
    await expect(page.locator('.theme-toggle')).toBeVisible();
    await waitForTransitionsToSettle(page);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await page.keyboard.press('Escape');
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toBeFocused();

    await menu.click();
    await nav.getByRole('link', { name: 'Projects' }).click();
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await expectScrollY(page).toBe(await sectionTop(page, 'work'));

    // The section number moves from above the heading into the header.
    await expect(page.locator('.nav-current')).toHaveText(/03 \/ 04\s*Projects/);
    await expect(page.locator('#work .section-index')).toBeHidden();
  });

  test('touch screens get call and email links, and the browser bar follows the theme', async ({ page }) => {
    await page.goto('/');
    const hero = page.locator('.hero-actions');

    await expect(hero.getByRole('link', { name: 'Email' })).toHaveAttribute('href', /^mailto:/);
    await expect(hero.getByRole('button', { name: /^Copy / })).toHaveCount(0);
    // The phone lives in Contact; the hero keeps its room for the CV and profiles.
    await expect(hero.locator('a[href^="tel:"]')).toHaveCount(0);
    await expect(page.locator('#contact a[href^="tel:"]')).toHaveAttribute('href', /^tel:\+\d+$/);

    const themeColor = page.locator('meta[name="theme-color"]');
    const menu = page.getByRole('button', { name: 'Menu' });
    await menu.click();
    await page.locator('.theme-toggle').click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    const theme = await page.locator('html').getAttribute('data-theme');
    await expect(themeColor).toHaveAttribute('content', theme === 'dark' ? '#13111c' : '#faf9f6');
  });

  test('a swipe changes one section; a short pull springs back', async ({ page, context }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/section-scroll/);
    const cdp = await context.newCDPSession(page);

    await swipe(cdp, page, 600, 570);
    await waitForScrollToSettle(page);
    expect(await scrollY(page)).toBe(0);

    await swipe(cdp, page, 700, 400);
    await expectScrollY(page).toBe(await sectionTop(page, 'about'));
  });

  test('pulling down at the top of the page is left to the browser, for pull-to-refresh', async ({ page, context }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/section-scroll/);
    const cdp = await context.newCDPSession(page);
    const blockedMoves = async (fromY: number, toY: number): Promise<number> => {
      await page.evaluate(() => {
        const w = window as unknown as { blocked: number };
        w.blocked = 0;
        window.addEventListener('touchmove', (event) => (w.blocked += event.defaultPrevented ? 1 : 0));
      });
      await swipe(cdp, page, fromY, toY);
      return page.evaluate(() => (window as unknown as { blocked: number }).blocked);
    };

    expect(await blockedMoves(300, 600)).toBe(0);
    await waitForScrollToSettle(page);
    expect(await scrollY(page)).toBe(0);

    // Swiping up still belongs to the section scroller.
    expect(await blockedMoves(700, 400)).toBeGreaterThan(0);
    await expectScrollY(page).toBe(await sectionTop(page, 'about'));
  });

  test('the footer belongs to the last section instead of being a stop of its own', async ({ page, context }) => {
    await page.goto('/');
    const cdp = await context.newCDPSession(page);
    const contactTop = await sectionTop(page, 'contact');

    await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('link', { name: 'Contacts' }).click();
    await expectScrollY(page).toBe(contactTop);
    // The contact form is deferred, so the page reaches its full height only once Contact is in view.
    await expect(page.locator('form.contact-form')).toBeAttached();
    const bottom = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);

    // Scrolls within Contact all the way down to the footer.
    for (let i = 0; i < 3 && (await scrollY(page)) < bottom; i++) {
      await swipe(cdp, page, 700, 300, 6);
      await waitForScrollToSettle(page);
    }
    expect(await scrollY(page)).toBe(bottom);
    await expect(page.getByRole('contentinfo')).toBeInViewport();

    // A drag back up stays inside Contact.
    await swipe(cdp, page, 300, 420, 10);
    await waitForScrollToSettle(page);
    expect(await scrollY(page)).toBeGreaterThanOrEqual(contactTop);
    expect(await scrollY(page)).toBeLessThan(bottom);
  });
});
