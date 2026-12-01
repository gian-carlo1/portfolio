import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ContactCardComponent, ContactItem } from './contact-card.component';

@Component({
  imports: [ContactCardComponent],
  template: `<article appContactCard [item]="item"></article>`,
})
class HostComponent {
  item: ContactItem = { icon: 'email', label: 'Email', value: 'me@example.com', copyLabel: 'Copy email address' };
}

describe('ContactCardComponent', () => {
  function render(item?: ContactItem): HTMLElement {
    const fixture = TestBed.createComponent(HostComponent);
    if (item) {
      fixture.componentInstance.item = item;
    }
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('should render a copy button when a copy label is given', () => {
    const compiled = render();
    const button = compiled.querySelector('button.contact-value');

    expect(compiled.querySelector('article')?.classList).toContain('contact-card');
    expect(compiled.querySelector('h3')?.textContent).toBe('Email');
    expect(button?.getAttribute('aria-label')).toBe('Copy email address');
    expect(button?.textContent).toContain('me@example.com');
  });

  it('should add a touch-only link beside a pointer-only copy button when an href is given', () => {
    const compiled = render({
      icon: 'phone',
      label: 'Phone',
      value: '+39 000',
      copyLabel: 'Copy phone number',
      href: 'tel:+39000',
    });
    const link = compiled.querySelector('a.contact-value');

    expect(compiled.querySelector('button.contact-value')?.classList).toContain('pointer-only');
    expect(link?.getAttribute('href')).toBe('tel:+39000');
    expect(link?.classList).toContain('touch-only');
  });

  it('should render plain text when the value is not copyable', () => {
    const compiled = render({ icon: 'location', label: 'Location', value: 'Rome, Italy' });

    expect(compiled.querySelector('button')).toBeNull();
    expect(compiled.querySelector('.contact-location')?.textContent).toBe('Rome, Italy');
  });
});
