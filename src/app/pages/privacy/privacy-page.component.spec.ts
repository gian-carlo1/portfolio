import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { EN_PRIVACY } from '../../data/en/privacy';
import { PORTFOLIO_PROFILE } from '../../data/portfolio-content';
import { GARANTE_URL } from '../../data/privacy-content';
import { PrivacyPageComponent } from './privacy-page.component';

describe('PrivacyPageComponent', () => {
  function render(): HTMLElement {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(PrivacyPageComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('should render one h1 and a heading per section', () => {
    const page = render();

    expect(page.querySelectorAll('h1').length).toBe(1);
    expect(page.querySelectorAll('h2').length).toBe(EN_PRIVACY.sections.length);
  });

  it('should link the controller email and the Garante, and set its own description', () => {
    const page = render();

    expect(page.querySelector(`a[href="${PORTFOLIO_PROFILE.emailHref}"]`)?.textContent).toBe(PORTFOLIO_PROFILE.email);
    expect(page.querySelector('#privacy-controller + p')?.textContent).toBe(
      `${PORTFOLIO_PROFILE.name}, reachable at ${PORTFOLIO_PROFILE.email}.`
    );
    expect(page.querySelector(`a[href="${GARANTE_URL}"]`)).not.toBeNull();
    expect(page.textContent).toContain('12 months');
    expect(TestBed.inject(Meta).getTag('name="description"')?.content).toBe(EN_PRIVACY.description);
  });
});
