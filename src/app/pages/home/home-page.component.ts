import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, Component, DestroyRef, inject, PLATFORM_ID } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { LanguageService } from '../../core/i18n/language.service';
import { PortfolioReturnService } from '../../core/navigation/portfolio-return';
import { addPersonJsonLd, setPageMeta } from '../../core/seo/page-meta';
import { observeReveals } from '../../core/scroll/reveal-on-scroll';
import { enableSectionScrolling } from '../../core/scroll/section-scrolling';
import { ActiveSectionService } from '../../core/services/active-section.service';
import { SectionDotsComponent } from '../../layout/section-dots/section-dots.component';
import { AboutSectionComponent } from '../../sections/about/about-section.component';
import { ContactSectionComponent } from '../../sections/contact/contact-section.component';
import { ExperienceSectionComponent } from '../../sections/experience/experience-section.component';
import { HeroSectionComponent } from '../../sections/hero/hero-section.component';
import { ProjectsSectionComponent } from '../../sections/projects/projects-section.component';

/** The one-page portfolio: full-screen sections plus the browser-only scroll behaviours. */
@Component({
  selector: 'main[appHomePage]',
  imports: [
    SectionDotsComponent,
    HeroSectionComponent,
    AboutSectionComponent,
    ExperienceSectionComponent,
    ProjectsSectionComponent,
    ContactSectionComponent,
  ],
  template: `
    <div appSectionDots></div>
    <section appHeroSection></section>
    <section appAboutSection></section>
    <section appExperienceSection></section>
    <section appProjectsSection></section>
    <section appContactSection></section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { id: 'main-content', class: 'portfolio-main' },
})
export class HomePageComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly activeSection = inject(ActiveSectionService);
  private readonly portfolioReturn = inject(PortfolioReturnService);

  constructor() {
    const language = inject(LanguageService);
    const { profile } = language.portfolio();
    setPageMeta(inject(Meta), this.document, {
      title: profile.pageTitle,
      description: profile.metaDescription,
      path: '/',
      lang: language.lang(),
    });
    addPersonJsonLd(this.document);

    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) {
        return;
      }

      // Before the scroller starts, so it picks up the restored position.
      this.portfolioReturn.restore();
      const cleanups = [
        this.activeSection.observe(this.document),
        observeReveals(this.document, '.section-block .reveal'),
        enableSectionScrolling(this.document),
      ];
      this.destroyRef.onDestroy(() => cleanups.forEach((cleanup) => cleanup()));
    });
  }
}
