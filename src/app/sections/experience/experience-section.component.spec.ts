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

  it('should list education in its own group after the work timeline', () => {
    const section = render();
    const [work, education] = Array.from(section.querySelectorAll('.timeline'));

    expect(section.querySelector('.timeline-group-title')?.textContent).toBe('Education');
    expect(work.textContent).not.toContain('Università Telematica Pegaso');
    expect(education.textContent).toContain('Università Telematica Pegaso');
  });
});
