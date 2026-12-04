import { TestBed } from '@angular/core/testing';
import { ScrollTopComponent } from './scroll-top.component';

describe('ScrollTopComponent', () => {
  it('should render a labelled button, hidden at the top of the page', async () => {
    const fixture = TestBed.createComponent(ScrollTopComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const button = fixture.nativeElement as HTMLElement;

    expect(button.getAttribute('type')).toBe('button');
    expect(button.getAttribute('aria-label')).toBe('Back to top');
    expect(button.classList).not.toContain('is-visible');
  });

  it('should scroll the window to the top when clicked', () => {
    const fixture = TestBed.createComponent(ScrollTopComponent);
    const scrollTo = spyOn(window, 'scrollTo');

    (fixture.nativeElement as HTMLElement).click();

    expect(scrollTo.calls.mostRecent().args[0]).toEqual(jasmine.objectContaining({ top: 0 }));
  });
});
