import { expect, test as base, devices } from '@playwright/test';
import type { CDPSession, Page } from '@playwright/test';

export { expect };

export const TURNSTILE_TOKEN = 'XXXX.DUMMY.TOKEN.XXXX';

// Stubs Turnstile's script so the suite never depends on Cloudflare or scans its iframe.
export const test = base.extend<{ turnstileStub: void }>({
  turnstileStub: [
    async ({ page }, use) => {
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
      await use();
    },
    { auto: true },
  ],
});

export const { defaultBrowserType: _browser, ...pixel7 } = devices['Pixel 7'];

/** Waits for finite CSS transitions/animations to end, so axe samples final colors. */
export async function waitForTransitionsToSettle(page: Page): Promise<void> {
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

/** Waits until the scroll position holds still for `frames` animation frames. */
export async function waitForScrollToSettle(page: Page, frames = 10): Promise<void> {
  await page.evaluate(
    (frames) =>
      new Promise<void>((resolve) => {
        let last = window.scrollY;
        let still = 0;
        const tick = (): void => {
          still = window.scrollY === last ? still + 1 : 0;
          last = window.scrollY;
          if (still >= frames) {
            resolve();
          } else {
            requestAnimationFrame(tick);
          }
        };
        requestAnimationFrame(tick);
      }),
    frames
  );
}

/** Drags one finger from `fromY` to `toY` through Chromium's touch input, like a real swipe. */
export async function swipe(cdp: CDPSession, page: Page, fromY: number, toY: number, steps = 12): Promise<void> {
  const x = 200;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: fromY }] });
  for (let step = 1; step <= steps; step++) {
    const y = fromY + ((toY - fromY) * step) / steps;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] });
    // Paces the moves like a real finger, so the release speed is realistic.
    await page.waitForTimeout(16);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

export async function sectionTop(page: Page, id: string): Promise<number> {
  return page.locator(`#${id}`).evaluate((el) => Math.round(el.getBoundingClientRect().top + window.scrollY));
}

export const scrollY = (page: Page): Promise<number> => page.evaluate(() => Math.round(window.scrollY));

/** Polls the scroll position every 100ms, so a finished glide is seen at once. */
export const expectScrollY = (page: Page) => expect.poll(() => scrollY(page), { intervals: [100] });
