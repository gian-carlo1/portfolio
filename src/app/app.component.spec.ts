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

  it('should render the Precision Studio heading', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Built with Expertise.');
  });

  it('should switch tabs and pipeline stages', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    const pipelineTab = compiled.querySelector('#tab-pipeline') as HTMLButtonElement;
    pipelineTab.click();
    fixture.detectChanges();

    expect(compiled.textContent).toContain('AGENTS.md + architecture.md');

    const stageButtons = compiled.querySelectorAll('.stage-button');
    (stageButtons[3] as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(compiled.textContent).toContain('wrangler.jsonc + @angular/ssr');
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
