import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PORTFOLIO_PROFILE } from '../../data/portfolio-content';
import { CopyToClipboardDirective } from '../../shared/copy-to-clipboard/copy-to-clipboard.directive';
import { IconComponent } from '../../shared/icon/icon.component';

/** Site footer with copyright, quick copy-to-clipboard contact buttons, and tech credits. */
@Component({
  selector: 'footer[appSiteFooter]',
  imports: [CopyToClipboardDirective, IconComponent],
  template: `
    <div class="portfolio-container footer-inner">
      <p class="footer-copy">{{ profile.footerCopyright }}</p>

      <div class="footer-links">
        <button type="button" [appCopyToClipboard]="profile.email" aria-label="Copy email address">
          <svg appIcon="email" width="18" height="18"></svg>
        </button>
        <button type="button" [appCopyToClipboard]="profile.phone" aria-label="Copy phone number">
          <svg appIcon="phone" width="18" height="18"></svg>
        </button>
      </div>

      <p class="footer-tech">{{ profile.footerTech }}</p>
    </div>
  `,
  styleUrl: './site-footer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'site-footer' },
})
export class SiteFooterComponent {
  protected readonly profile = PORTFOLIO_PROFILE;
}
