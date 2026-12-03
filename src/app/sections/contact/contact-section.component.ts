import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LanguageService } from '../../core/i18n/language.service';
import { PORTFOLIO_PROFILE } from '../../data/portfolio-content';
import { SectionHeadingComponent } from '../../shared/section-heading/section-heading.component';
import { ContactCardComponent, ContactItem } from './contact-card.component';

const { email, phone, emailHref, phoneHref } = PORTFOLIO_PROFILE;

/** "04. Get in touch": email, phone, and location cards. */
@Component({
  selector: 'section[appContactSection]',
  imports: [SectionHeadingComponent, ContactCardComponent],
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
