import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { email, form, FormField, maxLength, minLength, required, submit } from '@angular/forms/signals';
import { LanguageService } from '../../core/i18n/language.service';
import { IconComponent } from '../../shared/icon/icon.component';

export const CONTACT_ENDPOINT = '/api/contact';
export const MESSAGE_MIN = 20;
export const MESSAGE_MAX = 2000;

type SendStatus = 'idle' | 'sending' | 'sent' | 'failed';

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
  protected readonly model = signal({ name: '', email: '', message: '', website: '' });
  protected readonly contactForm = form(this.model, (path) => {
    required(path.name, { message: () => this.text().nameRequired });
    maxLength(path.name, 100);
    required(path.email, { message: () => this.text().emailRequired });
    email(path.email, { message: () => this.text().emailInvalid });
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
          throw new Error(`Contact endpoint answered ${response.status}`);
        }
        this.status.set('sent');
        this.contactForm().reset({ name: '', email: '', message: '', website: '' });
      } catch {
        this.status.set('failed');
      }
    });
  }
}
