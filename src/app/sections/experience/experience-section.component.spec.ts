import { TestBed } from '@angular/core/testing';
import { ExperienceSectionComponent } from './experience-section.component';

describe('ExperienceSectionComponent', () => {
  function render(): HTMLElement {
    const fixture = TestBed.createComponent(ExperienceSectionComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('should fold the TSI engagements behind a closed disclosure', () => {
    const details = render().querySelector('details.timeline-details') as HTMLDetailsElement;

    expect(details.open).toBeFalse();
    expect(details.querySelector('summary')?.textContent).toContain('Show the 7 engagements');
    expect(details.querySelectorAll('article.timeline-child').length).toBe(7);
  });

  it('should keep work and education on one timeline, with education after an Education label', () => {
    const timelines = render().querySelectorAll('.timeline');
    const timeline = timelines[0];
    const items = Array.from(timeline.children).map((el) => el.textContent ?? '');
    const label = items.findIndex((text) => text === 'Education');

    expect(timelines.length).toBe(1);
    expect(label).toBeGreaterThan(0);
    expect(items.slice(0, label).join()).not.toContain('Università Telematica Pegaso');
    expect(items.slice(label).join()).toContain('Università Telematica Pegaso');
  });
});
