import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LanguageService } from '../../core/i18n/language.service';
import { PORTFOLIO_PROFILE } from '../../data/portfolio-content';
import { SectionHeadingComponent } from '../../shared/section-heading/section-heading.component';
import { StatusCardComponent, StatusItem } from './status-card.component';

/** "01. About me": bio, work/study status, grouped skills, languages and working style. */
@Component({
  selector: 'section[appAboutSection]',
  imports: [SectionHeadingComponent, StatusCardComponent],
  templateUrl: './about-section.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    id: 'about',
    class: 'section-block',
    'aria-labelledby': 'about-heading',
  },
})
export class AboutSectionComponent {
  protected readonly content = inject(LanguageService).portfolio;

  protected readonly statusItems = computed<readonly StatusItem[]>(() => {
    const { profile, ui } = this.content();
    return [
      { icon: 'laptop', label: ui.about.workingAt, value: PORTFOLIO_PROFILE.workingAt },
      { icon: 'graduation', label: ui.about.studyingAt, value: profile.studyingAt },
    ];
  });
}
