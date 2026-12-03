import { TestBed } from '@angular/core/testing';
import { LanguageToggleComponent } from './language-toggle.component';

describe('LanguageToggleComponent', () => {
  it('should flip between English and Italian, keeping the visible label in its name', () => {
    const fixture = TestBed.createComponent(LanguageToggleComponent);
    fixture.detectChanges();
    const button = fixture.nativeElement as HTMLElement;

    expect(button.getAttribute('aria-label')).toBe('English, switch to Italian');
    expect(button.textContent?.trim()).toBe('English');

    button.click();
    fixture.detectChanges();
    expect(button.classList).toContain('is-italian');
    expect(button.getAttribute('aria-label')).toBe('Italiano, switch to English');
    expect(button.querySelector('.lang-label')?.getAttribute('lang')).toBe('it');
    expect(button.textContent?.trim()).toBe('Italiano');
  });
});
