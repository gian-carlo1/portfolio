import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CONTACT_ENDPOINT } from '../../core/contact/contact-message';
import { ContactFormComponent } from './contact-form.component';

describe('ContactFormComponent', () => {
  let fixture: ComponentFixture<ContactFormComponent>;

  function render(): HTMLFormElement {
    fixture = TestBed.createComponent(ContactFormComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLFormElement;
  }

  function type(el: HTMLInputElement | HTMLTextAreaElement, value: string): void {
    el.value = value;
    el.dispatchEvent(new Event('input'));
  }

  async function settle(): Promise<void> {
    await fixture.whenStable();
    fixture.detectChanges();
  }

  it('should show every field error and not post when sent empty', async () => {
    const fetchSpy = spyOn(window, 'fetch');
    const form = render();

    form.dispatchEvent(new Event('submit'));
    await settle();

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(form.querySelector('#contact-name-error')?.textContent).toContain('Please enter your name.');
    expect(form.querySelector('#contact-email-error')?.textContent).toContain('Please enter your email address.');
    expect(form.querySelector('#contact-name')?.getAttribute('aria-invalid')).toBe('true');
  });

  it('should post a valid message and confirm it was sent', async () => {
    const fetchSpy = spyOn(window, 'fetch').and.resolveTo(new Response('{}', { status: 200 }));
    const form = render();

    type(form.querySelector('#contact-name')!, 'Maria Rossi');
    type(form.querySelector('#contact-email')!, 'maria@example.com');
    type(form.querySelector('#contact-message')!, 'We are hiring a senior Angular developer.');
    form.dispatchEvent(new Event('submit'));
    await settle();

    expect(fetchSpy).toHaveBeenCalledWith(CONTACT_ENDPOINT, jasmine.objectContaining({ method: 'POST' }));
    expect(form.querySelector('.contact-form-status')?.getAttribute('data-status')).toBe('sent');
  });

  it('should report a failure when the endpoint errors', async () => {
    spyOn(window, 'fetch').and.resolveTo(new Response('{}', { status: 502 }));
    const form = render();

    type(form.querySelector('#contact-name')!, 'Maria Rossi');
    type(form.querySelector('#contact-email')!, 'maria@example.com');
    type(form.querySelector('#contact-message')!, 'We are hiring a senior Angular developer.');
    form.dispatchEvent(new Event('submit'));
    await settle();

    expect(form.querySelector('.contact-form-status')?.getAttribute('data-status')).toBe('failed');
  });

  it('should say so when the endpoint rate-limits the sender', async () => {
    spyOn(window, 'fetch').and.resolveTo(new Response('{}', { status: 429 }));
    const form = render();

    type(form.querySelector('#contact-name')!, 'Maria Rossi');
    type(form.querySelector('#contact-email')!, 'maria@example.com');
    type(form.querySelector('#contact-message')!, 'We are hiring a senior Angular developer.');
    form.dispatchEvent(new Event('submit'));
    await settle();

    expect(form.querySelector('.contact-form-status')?.textContent).toContain('Too many messages');
  });
});
