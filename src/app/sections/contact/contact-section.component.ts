import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PORTFOLIO_PROFILE } from '../../data/portfolio-content';
import { SectionHeadingComponent } from '../../shared/section-heading/section-heading.component';
import { ContactCardComponent, ContactItem } from './contact-card.component';

const { email, phone, location, emailHref, phoneHref } = PORTFOLIO_PROFILE;

/** "04. Get in touch": email, phone, and location cards. */
@Component({
  selector: 'section[appContactSection]',
  imports: [SectionHeadingComponent, ContactCardComponent],
  template: `
    <div class="portfolio-container">
      <div appSectionHeading [index]="4">
        <h2 id="contact-heading">Get in touch</h2>
      </div>

      <div class="contact-grid">
        @for (item of contacts; track item.label) {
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
  protected readonly contacts: readonly ContactItem[] = [
    { icon: 'email', label: 'Email', value: email, copyLabel: `Copy email address ${email}`, href: emailHref },
    { icon: 'phone', label: 'Phone', value: phone, copyLabel: `Copy phone number ${phone}`, href: phoneHref },
    { icon: 'location', label: 'Location', value: location },
  ];
}
