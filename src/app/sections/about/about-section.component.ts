import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EDUCATION_HIGHLIGHTS, PORTFOLIO_PROFILE, TECH_SKILLS } from '../../data/portfolio-content';
import { SectionHeadingComponent } from '../../shared/section-heading/section-heading.component';
import { StatusCardComponent, StatusItem } from './status-card.component';

/** "01. About me": bio, current work/study status, skills, and education highlights. */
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
  protected readonly techSkills = TECH_SKILLS;
  protected readonly educationHighlights = EDUCATION_HIGHLIGHTS;

  protected readonly statusItems: readonly StatusItem[] = [
    { icon: 'laptop', label: 'Working at', value: PORTFOLIO_PROFILE.workingAt },
    { icon: 'graduation', label: 'Studying at', value: PORTFOLIO_PROFILE.studyingAt },
  ];
}
