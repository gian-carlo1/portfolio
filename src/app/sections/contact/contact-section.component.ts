import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LanguageService } from '../../core/i18n/language.service';
import { PORTFOLIO_PROFILE } from '../../data/portfolio-content';
import { SectionHeadingComponent } from '../../shared/section-heading/section-heading.component';
import { ContactCardComponent, ContactItem } from './contact-card.component';
import { ContactFormComponent } from './contact-form.component';

const { email, phone, emailHref, phoneHref } = PORTFOLIO_PROFILE;

/** "04. Get in touch": email, phone and location cards, then the contact form. */
@Component({
  selector: 'section[appContactSection]',
  imports: [SectionHeadingComponent, ContactCardComponent, ContactFormComponent],
  template: `
    <div class="portfolio-container">
      <div appSectionHeading [index]="4">
        <h2 id="contact-heading">{{ heading() }}</h2>
      </div>

      <div class="contact-grid">
        @for (item of contacts(); track item.icon) {
          <article appContactCard [item]="item" [style.--i]="$index + 1"></article>
        }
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

  protected readonly heading = computed(() => this.content().ui.contact.heading);
  protected readonly contacts = computed<readonly ContactItem[]>(() => {
    const { profile, ui } = this.content();
    const text = ui.contact;
    return [
      { icon: 'email', label: text.email, value: email, copyLabel: text.copyEmailValue(email), href: emailHref },
      { icon: 'phone', label: text.phone, value: phone, copyLabel: text.copyPhoneValue(phone), href: phoneHref },
      { icon: 'location', label: text.location, value: profile.location },
    ];
  });
}
