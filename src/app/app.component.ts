import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, Component, DestroyRef, inject, PLATFORM_ID } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { observeReveals } from './core/scroll/reveal-on-scroll';
import { enableSectionScrolling } from './core/scroll/section-scrolling';
import { ActiveSectionService } from './core/services/active-section.service';
import { SectionDotsComponent } from './layout/section-dots/section-dots.component';
import { SiteFooterComponent } from './layout/site-footer/site-footer.component';
import { SiteHeaderComponent } from './layout/site-header/site-header.component';
import { AboutSectionComponent } from './sections/about/about-section.component';
import { ContactSectionComponent } from './sections/contact/contact-section.component';
import { ExperienceSectionComponent } from './sections/experience/experience-section.component';
import { HeroSectionComponent } from './sections/hero/hero-section.component';
import { ProjectsSectionComponent } from './sections/projects/projects-section.component';

/** App shell: lays out the page and wires the browser-only scroll behaviours once everything has rendered. */
@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    SiteHeaderComponent,
    SectionDotsComponent,
    SiteFooterComponent,
    HeroSectionComponent,
    AboutSectionComponent,
    ExperienceSectionComponent,
    ProjectsSectionComponent,
    ContactSectionComponent,
  ],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly activeSection = inject(ActiveSectionService);

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) {
        return;
      }

      const cleanups = [
        this.activeSection.observe(this.document),
        observeReveals(this.document, '.section-block .reveal, .timeline'),
        enableSectionScrolling(this.document),
      ];
      this.destroyRef.onDestroy(() => cleanups.forEach((cleanup) => cleanup()));
    });
  }
}
