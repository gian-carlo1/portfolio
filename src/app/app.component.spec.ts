import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render Gian Carlo Guidotti hero heading', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Gian Carlo Guidotti');
  });

  it('should not show the DEV ENVIRONMENT badge in the default build', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.dev-env-badge')).toBeNull();
  });

  it('should show the DEV ENVIRONMENT badge when the develop flag is set', () => {
    const fixture = TestBed.createComponent(AppComponent);
    (fixture.componentInstance as { showDevBadge: boolean }).showDevBadge = true;
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.dev-env-badge')?.textContent?.trim()).toBe('DEV ENVIRONMENT');
  });

  it('should render About, Experience & Education, and Projects sections from CV data', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.textContent).toContain('About me');
    expect(compiled.textContent).toContain('Experience & education');
    expect(compiled.textContent).toContain('Latest projects');
    expect(compiled.textContent).toContain('Experis S.r.l. — DXC Technology');
    expect(compiled.textContent).toContain('Università Telematica Pegaso');
    expect(compiled.textContent).toContain('Sports Illicit Reporting Portal');
  });

  it('should toggle the color theme button state', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const toggle = compiled.querySelector('.theme-toggle') as HTMLButtonElement;
    const initialPressed = toggle.getAttribute('aria-pressed');

    toggle.click();
    fixture.detectChanges();

    expect(toggle.getAttribute('aria-pressed')).not.toBe(initialPressed);
  });
});
