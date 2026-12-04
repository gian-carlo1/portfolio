import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../core/i18n/language.service';
import { setPageMeta } from '../../core/seo/page-meta';
import { CV_PATH } from '../../data/cv-content';
import { PORTFOLIO_PROFILE } from '../../data/portfolio-content';
import { IconComponent } from '../../shared/icon/icon.component';

/** `/cv` and `/it/cv`: printable CV built from the same data as the portfolio; `npm run assets:render` saves the PDFs. */
@Component({
  selector: 'main[appCvPage]',
  imports: [RouterLink, IconComponent],
  templateUrl: './cv-page.component.html',
  styleUrl: './cv-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { id: 'main-content', class: 'cv-page' },
})
export class CvPageComponent {
  private readonly language = inject(LanguageService);

  protected readonly profile = PORTFOLIO_PROFILE;
  protected readonly content = this.language.portfolio;
  protected readonly homePath = computed(() => this.language.path('/'));
  /** Production home in the CV's language, so the PDF links back to the live site. */
  protected readonly siteUrl = computed(() => PORTFOLIO_PROFILE.siteUrl + this.homePath());
  protected readonly siteLabel = computed(() =>
    this.siteUrl()
      .replace(/^https:\/\//, '')
      .replace(/\/$/, '')
  );
  protected readonly work = computed(() => this.content().timeline.filter((entry) => entry.kind === 'work'));
  protected readonly education = computed(() => this.content().timeline.filter((entry) => entry.kind === 'education'));
  protected readonly skillGroups = computed(() =>
    this.content().skillGroups.map((group) => ({
      label: group.label,
      list: group.skills.map((skill) => skill.name).join(', '),
    }))
  );

  constructor() {
    const { title, description } = this.content().ui.cv;
    setPageMeta(inject(Meta), inject(DOCUMENT), { title, description, path: CV_PATH, lang: this.language.lang() });
  }
}
