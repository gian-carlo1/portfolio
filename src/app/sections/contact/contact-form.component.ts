import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { email, form, FormField, maxLength, minLength, required, submit } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import {
  CONTACT_ENDPOINT,
  ContactError,
  ContactPayload,
  ContactRequest,
  EMAIL_MAX,
  MESSAGE_MAX,
  MESSAGE_MIN,
  NAME_MAX,
} from '../../core/contact/contact-message';
import { TurnstileService } from '../../core/contact/turnstile.service';
import { LanguageService } from '../../core/i18n/language.service';
import { ThemeService } from '../../core/services/theme.service';
import { PRIVACY_PATH } from '../../data/privacy-content';
import { IconComponent } from '../../shared/icon/icon.component';

type SendStatus = 'idle' | 'sending' | 'sent' | 'failed' | 'rate_limited' | 'captcha';

const EMPTY: ContactRequest = { name: '', email: '', message: '', website: '' };

/** Contact form that posts name, email and message to the Worker's contact endpoint. */
@Component({
  selector: 'form[appContactForm]',
  imports: [FormField, IconComponent, RouterLink],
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
  private readonly language = inject(LanguageService);
  private readonly theme = inject(ThemeService);
  private readonly turnstile = inject(TurnstileService);
  private readonly captcha = viewChild.required<ElementRef<HTMLElement>>('captcha');
  private readonly token = signal('');
  private widgetId?: string;

  protected readonly ui = computed(() => this.language.portfolio().ui);
  protected readonly text = computed(() => this.ui().contact.form);
  protected readonly privacyPath = computed(() => this.language.path(PRIVACY_PATH));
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

  constructor() {
    afterNextRender(() => this.renderCaptcha());
    inject(DestroyRef).onDestroy(() => this.widgetId && this.turnstile.remove(this.widgetId));
  }

  protected send(event: Event): void {
    event.preventDefault();
    if (this.status() === 'sending') {
      return;
    }
    void submit(this.contactForm, async () => {
      if (!this.token()) {
        this.status.set('captcha');
        return;
      }
      this.status.set('sending');
      const payload: ContactPayload = { ...this.model(), turnstileToken: this.token() };
      try {
        const response = await fetch(CONTACT_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!response.ok) {
          this.status.set(await this.failureStatus(response));
          return;
        }
        this.status.set('sent');
        this.model.set(EMPTY);
        this.contactForm().reset();
      } catch {
        this.status.set('failed');
      } finally {
        this.resetCaptcha();
      }
    });
  }

  private async failureStatus(response: Response): Promise<SendStatus> {
    if (response.status === 429) {
      return 'rate_limited';
    }
    const body = (await response.json().catch(() => ({}))) as { error?: ContactError };
    return body.error === 'captcha_failed' ? 'captcha' : 'failed';
  }

  private renderCaptcha(): void {
    this.turnstile
      .render(this.captcha().nativeElement, {
        sitekey: environment.turnstileSiteKey,
        action: 'contact',
        theme: this.theme.theme(),
        language: this.language.lang(),
        appearance: 'interaction-only',
        size: 'flexible',
        callback: (token) => this.token.set(token),
        'expired-callback': () => this.token.set(''),
        'error-callback': () => this.token.set(''),
      })
      .then((id) => (this.widgetId = id))
      // Blocked or offline: sending then shows the "captcha" status, which points to email.
      .catch(() => undefined);
  }

  /** Tokens are single-use, so every attempt needs a fresh one. */
  private resetCaptcha(): void {
    this.token.set('');
    if (this.widgetId) {
      this.turnstile.reset(this.widgetId);
    }
  }
}
