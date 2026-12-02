import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { PORTFOLIO_PROFILE, SKILL_GROUPS, SPOKEN_LANGUAGES, TIMELINE_ENTRIES } from '../../data/portfolio-content';
import { setPageMeta } from '../../core/seo/page-meta';
import { CV_META, CV_PATH } from '../../data/cv-content';
import { IconComponent } from '../../shared/icon/icon.component';

/** `/cv`: printable CV built from the same data as the portfolio; `npm run cv:pdf` saves it as the PDF. */
@Component({
  selector: 'main[appCvPage]',
  imports: [RouterLink, IconComponent],
  templateUrl: './cv-page.component.html',
  styleUrl: './cv-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { id: 'main-content', class: 'cv-page' },
})
export class CvPageComponent {
  protected readonly profile = PORTFOLIO_PROFILE;
  protected readonly work = TIMELINE_ENTRIES.filter((entry) => entry.kind === 'work');
  protected readonly education = TIMELINE_ENTRIES.filter((entry) => entry.kind === 'education');
  protected readonly skillGroups = SKILL_GROUPS.map((group) => ({
    label: group.label,
    list: group.skills.map((skill) => skill.name).join(', '),
  }));
  protected readonly languages = SPOKEN_LANGUAGES;

  constructor() {
    setPageMeta(inject(Meta), { ...CV_META, path: CV_PATH });
  }
}
