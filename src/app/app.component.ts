import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { afterNextRender, Component, computed, DestroyRef, inject, PLATFORM_ID, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SectionScroller } from './core/section-scroller';
import { ThemeService } from './core/services/theme.service';
import {
  EDUCATION_HIGHLIGHTS,
  FEATURED_PROJECTS,
  NAV_LINKS,
  PORTFOLIO_PROFILE,
  TECH_SKILLS,
  TIMELINE_ENTRIES,
} from './data/portfolio-content';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  readonly themeService = inject(ThemeService);

  readonly profile = PORTFOLIO_PROFILE;
  readonly navLinks = NAV_LINKS;
  readonly sectionDots = [{ id: 'home', label: 'Home' }, ...NAV_LINKS];
  readonly educationHighlights = EDUCATION_HIGHLIGHTS;
  readonly techSkills = TECH_SKILLS;
  readonly timelineEntries = TIMELINE_ENTRIES;
  readonly featuredProjects = FEATURED_PROJECTS;

  readonly activeSection = signal<string>('about');
  readonly spotlightX = signal<number>(0);
  readonly spotlightY = signal<number>(0);
  readonly spotlightVisible = signal<boolean>(false);
  readonly isDarkTheme = computed(() => this.themeService.theme() === 'dark');

  private readonly copyTimeouts = new Map<HTMLElement, ReturnType<typeof setTimeout>>();

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) {
        return;
      }

      const sections = this.document.querySelectorAll<HTMLElement>('main section[id]');
      if ('IntersectionObserver' in window && sections.length > 0) {
        const observer = new IntersectionObserver(
          (entries) => {
            const visible = entries.filter((entry) => entry.isIntersecting);
            if (visible.length === 0) {
              return;
            }
            const topEntry = visible.reduce((best, current) =>
              current.intersectionRatio > best.intersectionRatio ? current : best
            );
            if (topEntry.target.id) {
              this.activeSection.set(topEntry.target.id);
            }
          },
          { rootMargin: '-40% 0px -45% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] }
        );

        sections.forEach((section) => observer.observe(section));

        // Reveal each element once, the first time it scrolls into view.
        const revealObserver = new IntersectionObserver(
          (entries, obs) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-inview');
                obs.unobserve(entry.target);
              }
            }
          },
          { rootMargin: '0px 0px -12% 0px', threshold: 0.1 }
        );
        this.document.documentElement.classList.add('reveal-ready');
        this.document
          .querySelectorAll<HTMLElement>('.section-block .reveal, .timeline')
          .forEach((el) => revealObserver.observe(el));
      }

      this.setUpSectionScrolling();
    });
  }

  /**
   * Eased, deliberate section-to-section scrolling for mouse/trackpad users on larger screens.
   * Touch devices and reduced-motion users keep native scrolling with CSS snap.
   */
  private setUpSectionScrolling(): void {
    const view = this.document.defaultView;
    if (!view?.matchMedia) {
      return;
    }

    const query = view.matchMedia(
      '(hover: hover) and (pointer: fine) and (min-width: 768px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)'
    );
    let scroller: SectionScroller | null = null;
    const sync = (): void => {
      if (query.matches && !scroller) {
        scroller = new SectionScroller(view, this.document, () =>
          Array.from(this.document.querySelectorAll<HTMLElement>('main > section[id]'))
        );
      } else if (!query.matches && scroller) {
        scroller.destroy();
        scroller = null;
      }
    };

    sync();
    query.addEventListener('change', sync);
    this.destroyRef.onDestroy(() => {
      query.removeEventListener('change', sync);
      scroller?.destroy();
    });
  }

  onPointerMove(event: PointerEvent): void {
    this.spotlightX.set(event.clientX);
    this.spotlightY.set(event.clientY);
    if (!this.spotlightVisible()) {
      this.spotlightVisible.set(true);
    }
  }

  onPointerLeave(): void {
    this.spotlightVisible.set(false);
  }

  onNavClick(sectionId: string, event: MouseEvent): void {
    this.activeSection.set(sectionId);
    this.releasePointerFocus(event);
  }

  toggleTheme(event?: MouseEvent): void {
    this.themeService.toggleTheme();
    if (event) {
      this.releasePointerFocus(event);
    }
  }

  copyToClipboard(text: string, event?: MouseEvent): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const button = event?.currentTarget instanceof HTMLElement ? event.currentTarget : null;
    if (event) {
      this.releasePointerFocus(event);
    }

    navigator.clipboard.writeText(text).then(
      () => {
        if (!button) {
          return;
        }
        button.classList.add('copied');
        const pending = this.copyTimeouts.get(button);
        if (pending) {
          clearTimeout(pending);
        }
        this.copyTimeouts.set(
          button,
          setTimeout(() => {
            button.classList.remove('copied');
            this.copyTimeouts.delete(button);
          }, 300)
        );
      },
      () => {
        // Clipboard access denied or unavailable; nothing to show.
      }
    );
  }

  /**
   * Drops focus after a mouse/touch click so the control does not stay highlighted.
   * Keyboard activation (event.detail === 0) keeps focus for accessibility.
   */
  private releasePointerFocus(event: MouseEvent): void {
    if (event.detail > 0 && event.currentTarget instanceof HTMLElement) {
      event.currentTarget.blur();
    }
  }
}
