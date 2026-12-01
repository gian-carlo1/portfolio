import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Formats a 1-based section number as the zero-padded index label, e.g. `1` → `01.`. */
export function formatSectionIndex(index: number): string {
  return `${String(index).padStart(2, '0')}.`;
}

/** Numbered section heading; the `<h2>` is projected so its id stays by the section's `aria-labelledby`. */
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
