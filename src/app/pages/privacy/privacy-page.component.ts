import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../core/i18n/language.service';
import { setPageMeta } from '../../core/seo/page-meta';
import { PRIVACY_PATH, PrivacyInline } from '../../data/privacy-content';

/** `/privacy` and `/it/privacy`: what the contact form collects and why (GDPR Art. 13 notice). */
@Component({
  selector: 'main[appPrivacyPage]',
  imports: [RouterLink],
  templateUrl: './privacy-page.component.html',
  styleUrl: './privacy-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { id: 'main-content', class: 'privacy-page' },
})
export class PrivacyPageComponent {
  private readonly language = inject(LanguageService);

  protected readonly text = this.language.privacy;
  protected readonly homePath = computed(() => this.language.path('/'));

  constructor() {
    const { metaTitle: title, description } = this.text();
    setPageMeta(inject(Meta), inject(DOCUMENT), { title, description, path: PRIVACY_PATH, lang: this.language.lang() });
  }

  protected isLink(part: PrivacyInline): part is Exclude<PrivacyInline, string> {
    return typeof part !== 'string';
  }
}
