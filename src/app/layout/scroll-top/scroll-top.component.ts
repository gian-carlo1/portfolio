import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  PLATFORM_ID,
  signal,
  computed,
} from '@angular/core';
import { LanguageService } from '../../core/i18n/language.service';
import { SCROLL_TO_TOP_EVENT } from '../../core/scroll/section-scroller';

/** Scroll depth, in viewport heights, past which the button appears. */
const SHOW_AFTER_VIEWPORTS = 0.6;

/** Floating "back to top" button, shown once the page is scrolled: `<button appScrollTop></button>`. */
@Component({
  selector: 'button[appScrollTop]',
  template: `
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d="M12 19V5M5 12l7-7 7 7" />
    </svg>
  `,
  styleUrl: './scroll-top.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    type: 'button',
    class: 'scroll-top',
    '[attr.aria-label]': 'label()',
    '[attr.title]': 'label()',
    '[class.is-visible]': 'visible()',
    '(click)': 'scrollToTop($event)',
  },
})
export class ScrollTopComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly language = inject(LanguageService);

  protected readonly visible = signal(false);
  protected readonly label = computed(() => this.language.portfolio().ui.scrollTop);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const view = this.document.defaultView;
      if (!isPlatformBrowser(this.platformId) || !view) {
        return;
      }
      const controller = new AbortController();
      const update = (): void => this.visible.set(view.scrollY > view.innerHeight * SHOW_AFTER_VIEWPORTS);
      view.addEventListener('scroll', update, { passive: true, signal: controller.signal });
      view.addEventListener('resize', update, { passive: true, signal: controller.signal });
      update();
      destroyRef.onDestroy(() => controller.abort());
    });
  }

  protected scrollToTop(event: MouseEvent): void {
    const view = this.document.defaultView;
    if (!view) {
      return;
    }
    // The home page's section scroller animates it itself; elsewhere the browser scrolls.
    const request = new Event(SCROLL_TO_TOP_EVENT, { cancelable: true });
    if (view.dispatchEvent(request)) {
      const reduceMotion = view.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      view.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    }

    // Keyboard users continue from the top of the page; pointer users just lose the focus ring.
    if (event.detail === 0) {
      const main = this.document.querySelector<HTMLElement>('main');
      if (main && !main.hasAttribute('tabindex')) {
        main.setAttribute('tabindex', '-1');
      }
      main?.focus({ preventScroll: true });
    } else {
      (event.currentTarget as HTMLElement | null)?.blur();
    }
  }
}
