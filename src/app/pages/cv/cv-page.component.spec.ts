import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { CV_META } from '../../data/cv-content';
import { PORTFOLIO_PROFILE } from '../../data/portfolio-content';
import { CvPageComponent } from './cv-page.component';

describe('CvPageComponent', () => {
  function render(): HTMLElement {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(CvPageComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('should render the CV from the portfolio data with one h1', () => {
    const cv = render();

    expect(cv.querySelectorAll('h1').length).toBe(1);
    expect(cv.querySelector('h1')?.textContent).toBe(PORTFOLIO_PROFILE.name);
    expect(cv.textContent).toContain('Experis S.r.l. — DXC Technology');
    expect(cv.textContent).toContain(PORTFOLIO_PROFILE.email);
  });

  it('should offer the PDF and set its own description', () => {
    const cv = render();

    expect(cv.querySelector(`a[href="${PORTFOLIO_PROFILE.cvPdfPath}"]`)?.hasAttribute('download')).toBeTrue();
    expect(TestBed.inject(Meta).getTag('name="description"')?.content).toBe(CV_META.description);
  });
});
