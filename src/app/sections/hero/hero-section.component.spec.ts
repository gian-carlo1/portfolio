import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EN_PORTFOLIO } from '../../data/en/portfolio';
import { PORTFOLIO_PROFILE } from '../../data/portfolio-content';
import { HeroSectionComponent } from './hero-section.component';

describe('HeroSectionComponent', () => {
  function render(): HTMLElement {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(HeroSectionComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('should lead with a CV download and a GitHub link', () => {
    const actions = render().querySelector('.hero-actions')!;
    const cv = actions.querySelector('a.pill-btn-accent');

    expect(cv?.getAttribute('href')).toBe(EN_PORTFOLIO.profile.cvPdfPath);
    expect(cv?.hasAttribute('download')).toBeTrue();
    expect(actions.querySelector(`a[href="${PORTFOLIO_PROFILE.githubUrl}"]`)?.textContent).toContain('GitHub');
  });

  it('should leave the phone number for the contact section', () => {
    expect(render().querySelector('.hero-actions')?.textContent).not.toContain(PORTFOLIO_PROFILE.phone);
  });

  it('should show LinkedIn only once a profile URL is set', () => {
    const linkedin = render().querySelector('.hero-actions a[href*="linkedin"]');
    expect(!!linkedin).toBe(!!PORTFOLIO_PROFILE.linkedinUrl);
  });

  it('should state availability and list the proof figures as a description list', () => {
    const hero = render();

    expect(hero.querySelector('.hero-availability')?.textContent).toContain(EN_PORTFOLIO.profile.availability);
    expect(Array.from(hero.querySelectorAll('.hero-facts dt')).map((dt) => dt.textContent)).toEqual(
      EN_PORTFOLIO.heroFacts.map((fact) => fact.label)
    );
  });
});
