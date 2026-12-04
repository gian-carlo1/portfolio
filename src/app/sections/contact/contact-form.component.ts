import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { email, form, FormField, maxLength, minLength, required, submit } from '@angular/forms/signals';
import {
  CONTACT_ENDPOINT,
  ContactRequest,
  EMAIL_MAX,
  MESSAGE_MAX,
  MESSAGE_MIN,
  NAME_MAX,
} from '../../core/contact/contact-message';
import { LanguageService } from '../../core/i18n/language.service';
import { IconComponent } from '../../shared/icon/icon.component';

type SendStatus = 'idle' | 'sending' | 'sent' | 'failed' | 'rate_limited';

const EMPTY: ContactRequest = { name: '', email: '', message: '', website: '' };

/** Contact form that posts name, email and message to the Worker's contact endpoint. */
@Component({
  selector: 'form[appContactForm]',
  imports: [FormField, IconComponent],
  templateUrl: './contact-form.component.html',
  styleUrl: './contact-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'surface-card contact-form',
    novalidate: '',
    'aria-labelledby': 'contact-form-title',
    '(submit)': 'send($event)',
  },
})
export class ContactFormComponent {
  private readonly content = inject(LanguageService).portfolio;

  protected readonly text = computed(() => this.content().ui.contact.form);
  protected readonly max = MESSAGE_MAX;
  protected readonly status = signal<SendStatus>('idle');

  /** `website` is a honeypot: hidden from people, filled in by bots. */
  protected readonly model = signal<ContactRequest>(EMPTY);
  protected readonly contactForm = form(this.model, (path) => {
    required(path.name, { message: () => this.text().nameRequired });
    maxLength(path.name, NAME_MAX);
    required(path.email, { message: () => this.text().emailRequired });
    email(path.email, { message: () => this.text().emailInvalid });
    maxLength(path.email, EMAIL_MAX);
    required(path.message, { message: () => this.text().messageTooShort(MESSAGE_MIN) });
    minLength(path.message, MESSAGE_MIN, { message: () => this.text().messageTooShort(MESSAGE_MIN) });
    maxLength(path.message, MESSAGE_MAX);
  });

  protected readonly messageLength = computed(() => this.model().message.length);

  protected send(event: Event): void {
    event.preventDefault();
    if (this.status() === 'sending') {
      return;
    }
    void submit(this.contactForm, async () => {
      this.status.set('sending');
      try {
        const response = await fetch(CONTACT_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(this.model()),
        });
        if (!response.ok) {
          this.status.set(response.status === 429 ? 'rate_limited' : 'failed');
          return;
        }
        this.status.set('sent');
        this.model.set(EMPTY);
        this.contactForm().reset();
      } catch {
        this.status.set('failed');
      }
    });
  }
}
