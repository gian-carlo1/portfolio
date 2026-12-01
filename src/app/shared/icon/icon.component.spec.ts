import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ICON_PATHS } from './icon-paths';
import { IconComponent } from './icon.component';

@Component({
  imports: [IconComponent],
  template: `<svg appIcon="phone" class="btn-icon" width="18" height="18"></svg>`,
})
class HostComponent {}

describe('IconComponent', () => {
  it('should render the named glyph as a decorative 24×24 SVG', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const svg = (fixture.nativeElement as HTMLElement).querySelector('svg') as SVGSVGElement;

    expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.classList).toContain('btn-icon');
    expect(svg.querySelector('path')?.getAttribute('d')).toBe(ICON_PATHS.phone);
  });
});
