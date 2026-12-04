import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LanguageService } from '../../core/i18n/language.service';
import { PORTFOLIO_PROFILE } from '../../data/portfolio-content';
import { CopyToClipboardDirective } from '../../shared/copy-to-clipboard/copy-to-clipboard.directive';
import { IconComponent } from '../../shared/icon/icon.component';
import { SectionHeadingComponent } from '../../shared/section-heading/section-heading.component';
import { ContactFormComponent } from './contact-form.component';

/** "04. Get in touch": a slim strip led by the phone, then the contact form. */
@Component({
  selector: 'section[appContactSection]',
  imports: [SectionHeadingComponent, CopyToClipboardDirective, IconComponent, ContactFormComponent],
  template: `
    <div class="portfolio-container">
      <div appSectionHeading [index]="4">
        <h2 id="contact-heading">{{ text().heading }}</h2>
      </div>

      <div class="surface-card contact-strip reveal">
        <!-- Touch screens call the number; everything else copies it. -->
        <button
          type="button"
          class="contact-value contact-phone pointer-only"
          [appCopyToClipboard]="profile.phone"
          [attr.aria-label]="text().copyPhoneValue(profile.phone)"
        >
          <svg appIcon="phone" class="contact-phone-icon" width="18" height="18"></svg>
          {{ profile.phone }}
          <svg appIcon="copy" class="copy-icon" width="16" height="16"></svg>
        </button>
        <a class="contact-value contact-phone touch-only" [href]="profile.phoneHref">
          <svg appIcon="phone" class="contact-phone-icon" width="18" height="18"></svg>
          {{ profile.phone }}
        </a>

        <ul class="contact-details">
          <li>
            <svg appIcon="email" width="18" height="18"></svg>
            <span class="visually-hidden">{{ text().email }}:</span> {{ profile.email }}
          </li>
          <li>
            <svg appIcon="location" width="18" height="18"></svg>
            <span class="visually-hidden">{{ text().location }}:</span> {{ location() }}
          </li>
        </ul>
      </div>

      <!-- Deferred so the forms package stays out of the initial bundle. -->
      @defer (on viewport) {
        <form appContactForm></form>
      } @placeholder {
        <div class="contact-form-placeholder"></div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    id: 'contact',
    class: 'section-block',
    'aria-labelledby': 'contact-heading',
  },
})
export class ContactSectionComponent {
  private readonly content = inject(LanguageService).portfolio;

  protected readonly profile = PORTFOLIO_PROFILE;
  protected readonly text = computed(() => this.content().ui.contact);
  protected readonly location = computed(() => this.content().profile.location);
}
