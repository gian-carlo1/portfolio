import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { afterNextRender, computed, EnvironmentInjector, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { Router, RoutesRecognized } from '@angular/router';
import { filter } from 'rxjs';
import { SITE_CONTENT } from '../../data/site-content';
import { ActiveSectionService } from '../services/active-section.service';
import { Lang, langFromUrl, localizeUrl } from './language';

/** Current language, read from the URL prefix, plus the copy for it. */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(EnvironmentInjector);
  private readonly activeSection = inject(ActiveSectionService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly current = signal<Lang>(langFromUrl(this.document.location?.pathname ?? '/'));

  readonly lang = this.current.asReadonly();
  readonly portfolio = computed(() => SITE_CONTENT[this.current()].portfolio);
  readonly story = computed(() => SITE_CONTENT[this.current()].story);
  readonly privacy = computed(() => SITE_CONTENT[this.current()].privacy);

  constructor() {
    this.apply(this.current());
    // Before the routed page is created, so it renders in the new language from the start.
    this.router.events
      .pipe(filter((event) => event instanceof RoutesRecognized))
      .subscribe((event) => this.apply(langFromUrl(event.urlAfterRedirects)));
  }

  /** `path` (an English route path) in the current language. */
  path(path: string): string {
    return localizeUrl(path, this.current());
  }

  /** Opens the current page in `lang`, keeping the reader on the section in view. */
  switchTo(lang: Lang): void {
    if (lang === this.current()) {
      return;
    }
    const restore = this.captureScroll();
    void this.router.navigateByUrl(localizeUrl(this.router.url, lang), { scroll: 'manual' }).then((done) => {
      if (done && restore) {
        afterNextRender(restore, { injector: this.injector });
      }
    });
  }

  private apply(lang: Lang): void {
    this.current.set(lang);
    this.document.documentElement.lang = lang;
  }

  /** Remembers the offset into the section in view; the returned callback re-applies it on the new page. */
  private captureScroll(): (() => void) | null {
    const view = this.isBrowser ? this.document.defaultView : null;
    if (!view) {
      return null;
    }
    const id = this.activeSection.activeSection();
    const top = (): number | null => {
      const section = this.document.getElementById(id);
      return section ? section.getBoundingClientRect().top + view.scrollY : null;
    };
    const before = top();
    const offset = before === null ? view.scrollY : view.scrollY - before;
    return () => view.scrollTo({ top: (before === null ? 0 : (top() ?? 0)) + offset, behavior: 'instant' });
  }
}
