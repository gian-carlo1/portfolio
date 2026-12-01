import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { afterNextRender, Component, computed, inject, PLATFORM_ID, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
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
  readonly themeService = inject(ThemeService);

  readonly profile = PORTFOLIO_PROFILE;
  readonly navLinks = NAV_LINKS;
  readonly educationHighlights = EDUCATION_HIGHLIGHTS;
  readonly techSkills = TECH_SKILLS;
  readonly timelineEntries = TIMELINE_ENTRIES;
  readonly featuredProjects = FEATURED_PROJECTS;

  readonly activeSection = signal<string>('about');
  readonly spotlightX = signal<number>(0);
  readonly spotlightY = signal<number>(0);
  readonly spotlightVisible = signal<boolean>(false);
  readonly isDarkTheme = computed(() => this.themeService.theme() === 'dark');

  private copyTimeoutId: ReturnType<typeof setTimeout> | null = null;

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
      }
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

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  copyToClipboard(text: string): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    navigator.clipboard.writeText(text).then(() => {
      const btn = this.document.activeElement as HTMLElement | null;
      if (btn) {
        btn.classList.add('copied');
        if (this.copyTimeoutId) {
          clearTimeout(this.copyTimeoutId);
        }
        this.copyTimeoutId = setTimeout(() => btn.classList.remove('copied'), 1500);
      }
    });
  }
}
