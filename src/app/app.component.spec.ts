import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AppComponent } from './app.component';
import { routes } from './app.routes';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  async function renderAt(url: string): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(AppComponent);
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('should render the portfolio as the home page, with one <main>', async () => {
    const compiled = await renderAt('/');

    expect(compiled.querySelector('h1')?.textContent).toContain('Gian Carlo Guidotti');
    expect(compiled.querySelectorAll('main').length).toBe(1);
  });

  it('should not show the DEV ENVIRONMENT badge in the default build', async () => {
    const compiled = await renderAt('/');
    expect(compiled.querySelector('.dev-env-badge')).toBeNull();
  });

  it('should render the case study at /how-its-built, with chapter links in the header', async () => {
    const compiled = await renderAt('/how-its-built');

    expect(compiled.querySelectorAll('main').length).toBe(1);
    expect(compiled.querySelector('main h1')?.textContent).toContain('How this site was');
    expect(compiled.querySelector('#about')).toBeNull();

    const navLabels = Array.from(compiled.querySelectorAll('.nav-link .nav-label')).map((label) =>
      label.textContent?.trim()
    );
    expect(navLabels).toEqual(['Home', 'Setup', 'Workflow', 'CI / CD', 'Agents']);
    // Back takes the bar's left slot, apart from the centred links.
    expect(compiled.querySelector('.nav-links .story-back')).toBeNull();
    expect(compiled.querySelector('nav > .story-back')?.textContent).toContain('Back to portfolio');
  });

  it('should render the printable CV at /cv', async () => {
    const compiled = await renderAt('/cv');

    expect(compiled.querySelector('main.cv-page h1')?.textContent).toContain('Gian Carlo Guidotti');
    expect(compiled.querySelectorAll('main').length).toBe(1);
  });

  it('should render the privacy notice at /privacy and link to it from the footer', async () => {
    const compiled = await renderAt('/privacy');

    expect(compiled.querySelector('main.privacy-page h1')?.textContent).toBe('Privacy notice');
    expect(compiled.querySelectorAll('main').length).toBe(1);
    expect(compiled.querySelector('[appSiteFooter] a')?.getAttribute('href')).toBe('/privacy');
  });

  it('should send unknown paths back to the portfolio', async () => {
    await renderAt('/nope');
    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('should flip the theme switch and keep its visible label in its name', async () => {
    const compiled = await renderAt('/');
    const toggle = compiled.querySelector('.theme-toggle') as HTMLButtonElement;
    const initialLabel = toggle.getAttribute('aria-label');

    toggle.click();
    TestBed.tick();

    expect(toggle.getAttribute('aria-label')).not.toBe(initialLabel);
    expect(toggle.getAttribute('aria-label')).toContain(toggle.querySelector('.theme-label')!.textContent!.trim());
  });
});
