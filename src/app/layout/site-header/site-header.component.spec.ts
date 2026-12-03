import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActiveSectionService } from '../../core/services/active-section.service';
import { SiteHeaderComponent } from './site-header.component';

@Component({
  imports: [SiteHeaderComponent],
  template: `<header appSiteHeader></header>`,
})
class HostComponent {}

describe('SiteHeaderComponent', () => {
  function render() {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('should show the DEV ENVIRONMENT badge when the develop flag is set', () => {
    const fixture = TestBed.createComponent(HostComponent);
    const header = fixture.debugElement.children[0].injector.get(SiteHeaderComponent);
    (header as { showDevBadge: boolean }).showDevBadge = true;
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.dev-env-badge')?.textContent?.trim()).toBe('DEV ENVIRONMENT');
  });

  it('should mark the active section link as current', () => {
    const fixture = render();
    TestBed.inject(ActiveSectionService).set('work');
    fixture.detectChanges();

    const current = (fixture.nativeElement as HTMLElement).querySelector('[aria-current="location"]');
    expect(current?.querySelector('.nav-label')?.textContent?.trim()).toBe('Projects');
    expect(current?.classList).toContain('is-active');
  });

  it('should set the active section when a nav link is clicked', () => {
    const fixture = render();
    const link = (fixture.nativeElement as HTMLElement).querySelector<HTMLAnchorElement>('a[href="#contact"]');
    link?.addEventListener('click', (event) => event.preventDefault());

    link?.click();

    expect(TestBed.inject(ActiveSectionService).activeSection()).toBe('contact');
  });

  it('should show the numbered section in view, and nothing on the hero', () => {
    const fixture = render();
    const service = TestBed.inject(ActiveSectionService);
    const current = (fixture.nativeElement as HTMLElement).querySelector('.nav-current')!;

    service.set('experience');
    fixture.detectChanges();
    expect(current.querySelector('.section-index')?.textContent).toBe('02 / 04');
    expect(current.textContent).toContain('Experience');

    service.set('home');
    fixture.detectChanges();
    expect(current.textContent?.trim()).toBe('');
  });

  it('should keep the language and theme switches inside the collapsible menu', () => {
    const menu = (render().nativeElement as HTMLElement).querySelector('#primary-nav-menu')!;
    expect(menu.querySelector('.lang-toggle')).not.toBeNull();
    expect(menu.querySelector('.theme-toggle')).not.toBeNull();
  });

  it('should number the section links, keeping the numbers out of their names', () => {
    const link = (render().nativeElement as HTMLElement).querySelector('a[href="#experience"]')!;
    expect(link.querySelector('.nav-index')?.textContent).toBe('02');
    expect(link.querySelector('.nav-index')?.getAttribute('aria-hidden')).toBe('true');
    expect(link.querySelector('.nav-label')?.textContent?.trim()).toBe('Experience');
  });

  it('should open and close the small-screen menu', () => {
    const fixture = render();
    const compiled = fixture.nativeElement as HTMLElement;
    const toggle = compiled.querySelector<HTMLButtonElement>('.nav-menu-toggle')!;
    const nav = compiled.querySelector('.site-nav')!;

    expect(toggle.getAttribute('aria-controls')).toBe('primary-nav-menu');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');

    toggle.click();
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(nav.classList).toContain('is-open');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(nav.classList).not.toContain('is-open');
  });

  it('should close the menu when a link is chosen or the page is clicked elsewhere', () => {
    const fixture = render();
    const compiled = fixture.nativeElement as HTMLElement;
    const toggle = compiled.querySelector<HTMLButtonElement>('.nav-menu-toggle')!;
    const link = compiled.querySelector<HTMLAnchorElement>('a[href="#about"]')!;
    link.addEventListener('click', (event) => event.preventDefault());

    toggle.click();
    fixture.detectChanges();
    link.click();
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');

    toggle.click();
    fixture.detectChanges();
    document.body.click();
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });
});
