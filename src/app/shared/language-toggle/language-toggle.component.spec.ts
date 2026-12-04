import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { LanguageToggleComponent } from './language-toggle.component';

@Component({ template: '' })
class BlankPageComponent {}

describe('LanguageToggleComponent', () => {
  it('should open the same page in the other language, keeping the visible label in its name', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'cv', component: BlankPageComponent },
          { path: 'it/cv', component: BlankPageComponent },
        ]),
      ],
    });
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/cv');
    const fixture = TestBed.createComponent(LanguageToggleComponent);
    fixture.detectChanges();
    const button = fixture.nativeElement as HTMLElement;

    expect(button.getAttribute('aria-label')).toBe('English, switch to Italian');
    expect(button.textContent?.trim()).toBe('English');

    button.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(router.url).toBe('/it/cv');
    expect(document.documentElement.lang).toBe('it');
    expect(button.classList).toContain('is-italian');
    expect(button.getAttribute('aria-label')).toBe('Italiano, passa all’inglese');
    expect(button.textContent?.trim()).toBe('Italiano');

    button.click();
    await fixture.whenStable();
    expect(router.url).toBe('/cv');
    expect(document.documentElement.lang).toBe('en');
  });
});
