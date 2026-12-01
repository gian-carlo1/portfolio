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
    expect(current?.textContent?.trim()).toBe('Projects');
    expect(current?.classList).toContain('is-active');
  });

  it('should set the active section when a nav link is clicked', () => {
    const fixture = render();
    const link = (fixture.nativeElement as HTMLElement).querySelector<HTMLAnchorElement>('a[href="#contact"]');
    link?.addEventListener('click', (event) => event.preventDefault());

    link?.click();

    expect(TestBed.inject(ActiveSectionService).activeSection()).toBe('contact');
  });
});
