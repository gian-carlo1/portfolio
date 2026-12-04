import { test, expect, devices } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import type { CDPSession, Locator, Page } from '@playwright/test';

/** Waits for finite CSS transitions/animations to end, so axe samples final colors. */
async function waitForTransitionsToSettle(page: Page): Promise<void> {
  await page.waitForFunction(() =>
    document.getAnimations().every(
      (animation) =>
        animation.playState === 'finished' ||
        // Scroll-driven animations track scroll position, never time.
        !(animation.timeline instanceof DocumentTimeline) ||
        (!(animation instanceof CSSTransition) && animation.effect?.getTiming().iterations === Infinity)
    )
  );
}

const TURNSTILE_TOKEN = 'XXXX.DUMMY.TOKEN.XXXX';

// Stubs Turnstile's script so the suite never depends on Cloudflare or scans its iframe.
test.beforeEach(async ({ page }) => {
  await page.route('https://challenges.cloudflare.com/turnstile/**', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `window.turnstile = {
        render(el, options) { setTimeout(() => options.callback('${TURNSTILE_TOKEN}')); return 'widget-1'; },
        reset() {},
        remove() {},
      };`,
    })
  );
});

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
    await page.waitForTimeout(300);
    expect(await fill(pill)).not.toBe(restingPill);

    await nav.getByRole('link', { name: 'Projects' }).click();
    const tag = page.locator('#work .tech-tag').first();
    await expect(tag).toBeInViewport();
    await page.waitForTimeout(1200);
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
    await expect.poll(() => scrollY(page)).toBe(0);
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
    await button.hover();
    await page.mouse.down();
    await expect.poll(scale).toBe('0.95');
    await page.mouse.up();
    await expect.poll(scale).toBe('none');
  });
});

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

const { defaultBrowserType: _browser, ...pixel7 } = devices['Pixel 7'];

/** Drags one finger from `fromY` to `toY` through Chromium's touch input, like a real swipe. */
async function swipe(cdp: CDPSession, page: Page, fromY: number, toY: number, steps = 12): Promise<void> {
  const x = 200;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: fromY }] });
  for (let step = 1; step <= steps; step++) {
    const y = fromY + ((toY - fromY) * step) / steps;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] });
    await page.waitForTimeout(16);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

async function sectionTop(page: Page, id: string): Promise<number> {
  return page.locator(`#${id}`).evaluate((el) => Math.round(el.getBoundingClientRect().top + window.scrollY));
}

const scrollY = (page: Page): Promise<number> => page.evaluate(() => Math.round(window.scrollY));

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
    await expect.poll(() => scrollY(page)).toBe(await sectionTop(page, 'work'));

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
    await page.waitForTimeout(800);
    expect(await scrollY(page)).toBe(0);

    await swipe(cdp, page, 700, 400);
    await expect.poll(() => scrollY(page)).toBe(await sectionTop(page, 'about'));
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
    await page.waitForTimeout(600);
    expect(await scrollY(page)).toBe(0);

    // Swiping up still belongs to the section scroller.
    expect(await blockedMoves(700, 400)).toBeGreaterThan(0);
    await expect.poll(() => scrollY(page)).toBe(await sectionTop(page, 'about'));
  });

  test('the footer belongs to the last section instead of being a stop of its own', async ({ page, context }) => {
    await page.goto('/');
    const cdp = await context.newCDPSession(page);
    const contactTop = await sectionTop(page, 'contact');

    await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('link', { name: 'Contacts' }).click();
    await expect.poll(() => scrollY(page)).toBe(contactTop);
    // The contact form is deferred, so the page reaches its full height only once Contact is in view.
    await expect(page.locator('form.contact-form')).toBeAttached();
    const bottom = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);

    // Scrolls within Contact all the way down to the footer.
    for (let i = 0; i < 3 && (await scrollY(page)) < bottom; i++) {
      await swipe(cdp, page, 700, 300, 6);
      await page.waitForTimeout(1200);
    }
    expect(await scrollY(page)).toBe(bottom);
    await expect(page.getByRole('contentinfo')).toBeInViewport();

    // A drag back up stays inside Contact.
    await swipe(cdp, page, 300, 420, 10);
    await page.waitForTimeout(1200);
    expect(await scrollY(page)).toBeGreaterThanOrEqual(contactTop);
    expect(await scrollY(page)).toBeLessThan(bottom);
  });
});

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
    await expect.poll(() => scrollY(page)).toBe(left);

    // Leave from Experience through the hero badge (off screen by now), then wander between chapters.
    await page.locator('a.conic-badge').evaluate((badge: HTMLAnchorElement) => badge.click());
    await expect(page).toHaveURL(/\/how-its-built$/);
    await nav.getByRole('link', { name: 'Agents' }).click();
    await expect(page).toHaveURL(/#agents$/);

    await page.getByRole('link', { name: 'Back to portfolio', exact: true }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect.poll(() => scrollY(page)).toBe(left);
    await expect(nav.getByRole('link', { name: 'Experience' })).toHaveClass(/is-active/);

    await page.getByRole('link', { name: 'See how it was built →' }).click();
    await expect(page).toHaveURL(/\/how-its-built$/);
    await nav.getByRole('link', { name: 'Home' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect.poll(() => scrollY(page)).toBe(0);
  });

  test('the back-to-top button appears once scrolled and returns to the top', async ({ page }) => {
    await page.goto('/how-its-built');
    const backToTop = page.getByRole('button', { name: 'Back to top' });
    await expect(backToTop).toBeHidden();

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(backToTop).toBeVisible();

    await backToTop.click();
    await expect.poll(() => scrollY(page)).toBe(0);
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
    await expect.poll(() => scrollY(page)).toBe(await sectionTop(page, 'experience'));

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
