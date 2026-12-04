import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EN_PORTFOLIO } from '../../data/en/portfolio';
import { PORTFOLIO_PROFILE } from '../../data/portfolio-content';
import { ContactSectionComponent } from './contact-section.component';

describe('ContactSectionComponent', () => {
  function render(): HTMLElement {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ContactSectionComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('should lead the strip with one phone button that copies the number', () => {
    const strip = render().querySelector('.contact-strip')!;
    const button = strip.firstElementChild;

    expect(button?.tagName).toBe('BUTTON');
    expect(button?.classList).toContain('pointer-only');
    expect(button?.getAttribute('aria-label')).toBe(`Copy phone number ${PORTFOLIO_PROFILE.phone}`);
    expect(button?.textContent).toContain(PORTFOLIO_PROFILE.phone);
    expect(button?.querySelectorAll('svg').length).toBe(2);
  });

  it('should give touch screens a call link instead', () => {
    const link = render().querySelector('.contact-strip a.contact-phone');

    expect(link?.getAttribute('href')).toBe(PORTFOLIO_PROFILE.phoneHref);
    expect(link?.classList).toContain('touch-only');
  });

  it('should list email and location as plain text with hidden labels', () => {
    const items = Array.from(render().querySelectorAll('.contact-details li'));

    expect(items.map((item) => item.textContent?.trim())).toEqual([
      `Email: ${PORTFOLIO_PROFILE.email}`,
      `Location: ${EN_PORTFOLIO.profile.location}`,
    ]);
    expect(items.every((item) => !item.querySelector('a, button'))).toBeTrue();
  });
});
