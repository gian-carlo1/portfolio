import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { formatSectionIndex, SectionHeadingComponent } from './section-heading.component';

@Component({
  imports: [SectionHeadingComponent],
  template: `<div appSectionHeading [index]="2"><h2 id="test-heading">Test</h2></div>`,
})
class HostComponent {}

describe('SectionHeadingComponent', () => {
  it('should zero-pad the section index', () => {
    expect(formatSectionIndex(1)).toBe('01.');
    expect(formatSectionIndex(12)).toBe('12.');
  });

  it('should render the index label and project the heading', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const heading = (fixture.nativeElement as HTMLElement).querySelector('.section-heading') as HTMLElement;

    expect(heading.classList).toContain('reveal');
    expect(heading.querySelector('.section-index')?.textContent).toBe('02.');
    expect(heading.querySelector('h2#test-heading')?.textContent).toBe('Test');
  });
});
