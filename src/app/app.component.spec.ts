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

  it('should render every section as a direct child of <main>, in page order', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const ids = Array.from(compiled.querySelectorAll('main > section[id]')).map((section) => section.id);

    expect(ids).toEqual(['home', 'about', 'experience', 'work', 'contact']);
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

  it('should flip the dark mode switch state', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const toggle = compiled.querySelector('.theme-toggle') as HTMLButtonElement;
    const initialChecked = toggle.getAttribute('aria-checked');

    toggle.click();
    fixture.detectChanges();

    expect(toggle.getAttribute('role')).toBe('switch');
    expect(toggle.getAttribute('aria-checked')).not.toBe(initialChecked);
  });
});
