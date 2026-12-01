import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Formats a 1-based section number as the zero-padded index label, e.g. `1` → `01.`. */
export function formatSectionIndex(index: number): string {
  return `${String(index).padStart(2, '0')}.`;
}

/**
 * Numbered section heading. The `<h2>` is projected so its id stays next to the section's `aria-labelledby`:
 * `<div appSectionHeading [index]="1"><h2 id="about-heading">About me</h2></div>`
 */
@Component({
  selector: 'div[appSectionHeading]',
  template: `
    <span class="section-index" aria-hidden="true">{{ label() }}</span>
    <ng-content />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'section-heading reveal',
    style: '--i: 0',
  },
})
export class SectionHeadingComponent {
  readonly index = input.required<number>();

  protected readonly label = computed(() => formatSectionIndex(this.index()));
}
