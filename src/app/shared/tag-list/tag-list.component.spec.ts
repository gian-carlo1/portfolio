import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TagListComponent } from './tag-list.component';

@Component({
  imports: [TagListComponent],
  template: `<div appTagList [tags]="tags"></div>`,
})
class HostComponent {
  tags = ['Angular', 'Signals'];
}

describe('TagListComponent', () => {
  it('should render one tech tag per entry inside a tag row', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const row = (fixture.nativeElement as HTMLElement).querySelector('div') as HTMLDivElement;

    expect(row.classList).toContain('tag-row');
    expect(Array.from(row.querySelectorAll('.tech-tag')).map((tag) => tag.textContent)).toEqual(['Angular', 'Signals']);
  });
});
