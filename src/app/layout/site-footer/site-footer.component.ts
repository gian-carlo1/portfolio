import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../core/i18n/language.service';
import { PORTFOLIO_PROFILE } from '../../data/portfolio-content';
import { PRIVACY_PATH } from '../../data/privacy-content';
import { CopyToClipboardDirective } from '../../shared/copy-to-clipboard/copy-to-clipboard.directive';
import { IconComponent } from '../../shared/icon/icon.component';

/** Site footer with copyright and quick copy-to-clipboard contact buttons. */
@Component({
  selector: 'footer[appSiteFooter]',
  imports: [RouterLink, CopyToClipboardDirective, IconComponent],
  template: `
    <div class="portfolio-container footer-inner">
      <p class="footer-copy">
        {{ profile.footerCopyright }} · <a [routerLink]="privacyPath()">{{ ui().privacyLink }}</a>
      </p>

      <div class="footer-links">
        <button type="button" [appCopyToClipboard]="profile.email" [attr.aria-label]="ui().copyEmail">
          <svg appIcon="email" width="18" height="18"></svg>
        </button>
        <button type="button" [appCopyToClipboard]="profile.phone" [attr.aria-label]="ui().copyPhone">
          <svg appIcon="phone" width="18" height="18"></svg>
        </button>
      </div>
    </div>
  `,
  styleUrl: './site-footer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'site-footer' },
})
export class SiteFooterComponent {
  private readonly language = inject(LanguageService);

  protected readonly profile = PORTFOLIO_PROFILE;
  protected readonly ui = computed(() => this.language.portfolio().ui);
  protected readonly privacyPath = computed(() => this.language.path(PRIVACY_PATH));
}
