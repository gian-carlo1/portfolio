import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PORTFOLIO_PROFILE, SKILL_GROUPS, SPOKEN_LANGUAGES, WORK_PRINCIPLES } from '../../data/portfolio-content';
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
  protected readonly profile = PORTFOLIO_PROFILE;
  protected readonly skillGroups = SKILL_GROUPS;
  protected readonly languages = SPOKEN_LANGUAGES;
  protected readonly principles = WORK_PRINCIPLES;

  protected readonly statusItems: readonly StatusItem[] = [
    { icon: 'laptop', label: 'Working at', value: PORTFOLIO_PROFILE.workingAt },
    { icon: 'graduation', label: 'Studying at', value: PORTFOLIO_PROFILE.studyingAt },
  ];
}
