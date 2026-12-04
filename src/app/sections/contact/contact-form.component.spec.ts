import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CONTACT_ENDPOINT } from '../../core/contact/contact-message';
import { TurnstileOptions, TurnstileService } from '../../core/contact/turnstile.service';
import { ThemeService } from '../../core/services/theme.service';
import { ContactFormComponent } from './contact-form.component';

const TOKEN = 'XXXX.DUMMY.TOKEN.XXXX';

/** Stands in for Cloudflare's script; `pass` decides whether a token is issued on render. */
class FakeTurnstile {
  pass = true;
  options?: TurnstileOptions;
  readonly reset = jasmine.createSpy('reset');
  readonly remove = jasmine.createSpy('remove');

  async render(_container: HTMLElement, options: TurnstileOptions): Promise<string> {
    this.options = options;
    if (this.pass) {
      options.callback(TOKEN);
    }
    return 'widget-1';
  }
}

describe('ContactFormComponent', () => {
  let fixture: ComponentFixture<ContactFormComponent>;
  let turnstile: FakeTurnstile;

  beforeEach(() => {
    turnstile = new FakeTurnstile();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: TurnstileService, useValue: turnstile }],
    });
  });

  async function render(): Promise<HTMLFormElement> {
    fixture = TestBed.createComponent(ContactFormComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture.nativeElement as HTMLFormElement;
  }

  function type(el: HTMLInputElement | HTMLTextAreaElement, value: string): void {
    el.value = value;
    el.dispatchEvent(new Event('input'));
  }

  function fillAndSend(form: HTMLFormElement): void {
    type(form.querySelector('#contact-name')!, 'Maria Rossi');
    type(form.querySelector('#contact-email')!, 'maria@example.com');
    type(form.querySelector('#contact-message')!, 'We are hiring a senior Angular developer.');
    form.dispatchEvent(new Event('submit'));
  }

  /** Waits out the fetch chain, which can take several macrotasks when the body is read. */
  async function settle(): Promise<void> {
    for (let i = 0; i < 10; i++) {
      await new Promise((resolve) => setTimeout(resolve));
      await fixture.whenStable();
      fixture.detectChanges();
    }
  }

  const status = (form: HTMLFormElement) => form.querySelector('.contact-form-status')?.getAttribute('data-status');

  it('should link to the privacy notice under the form', async () => {
    const link = (await render()).querySelector('.contact-form-privacy a');
    expect(link?.getAttribute('href')).toBe('/privacy');
  });

  it('should render an interaction-only Turnstile widget in the page language and theme', async () => {
    await render();

    expect(turnstile.options).toEqual(
      jasmine.objectContaining({
        action: 'contact',
        appearance: 'interaction-only',
        language: 'en',
        theme: TestBed.inject(ThemeService).theme(),
      })
    );
  });

  it('should show every field error and not post when sent empty', async () => {
    const fetchSpy = spyOn(window, 'fetch');
    const form = await render();

    form.dispatchEvent(new Event('submit'));
    await settle();

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(form.querySelector('#contact-name-error')?.textContent).toContain('Please enter your name.');
    expect(form.querySelector('#contact-email-error')?.textContent).toContain('Please enter your email address.');
    expect(form.querySelector('#contact-name')?.getAttribute('aria-invalid')).toBe('true');
  });

  it('should post the message with the Turnstile token, confirm it was sent and reset the widget', async () => {
    const fetchSpy = spyOn(window, 'fetch').and.resolveTo(new Response('{}', { status: 200 }));
    const form = await render();

    fillAndSend(form);
    await settle();

    expect(fetchSpy).toHaveBeenCalledWith(CONTACT_ENDPOINT, jasmine.objectContaining({ method: 'POST' }));
    expect(JSON.parse(fetchSpy.calls.mostRecent().args[1]!.body as string)).toEqual(
      jasmine.objectContaining({ name: 'Maria Rossi', turnstileToken: TOKEN })
    );
    expect(status(form)).toBe('sent');
    expect(turnstile.reset).toHaveBeenCalledWith('widget-1');
  });

  it('should not post before Turnstile has issued a token', async () => {
    turnstile.pass = false;
    const fetchSpy = spyOn(window, 'fetch');
    const form = await render();

    fillAndSend(form);
    await settle();

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(form.querySelector('.contact-form-status')?.textContent).toContain('The security check did not complete');
  });

  it('should report a failed security check when the endpoint rejects the token', async () => {
    spyOn(window, 'fetch').and.resolveTo(new Response('{"error":"captcha_failed"}', { status: 403 }));
    const form = await render();

    fillAndSend(form);
    await settle();

    expect(status(form)).toBe('captcha');
  });

  it('should report a failure when the endpoint errors', async () => {
    spyOn(window, 'fetch').and.resolveTo(new Response('{}', { status: 502 }));
    const form = await render();

    fillAndSend(form);
    await settle();

    expect(status(form)).toBe('failed');
  });

  it('should say so when the endpoint rate-limits the sender', async () => {
    spyOn(window, 'fetch').and.resolveTo(new Response('{}', { status: 429 }));
    const form = await render();

    fillAndSend(form);
    await settle();

    expect(form.querySelector('.contact-form-status')?.textContent).toContain('Too many messages');
  });
});
