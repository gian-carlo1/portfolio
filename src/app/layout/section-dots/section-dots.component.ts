import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { releasePointerFocus } from '../../core/dom/release-pointer-focus';
import { ActiveSectionService } from '../../core/services/active-section.service';
import { SECTION_DOTS } from '../../data/portfolio-content';

/** Decorative section indicator, hidden from assistive tech; the primary nav has the same links. */
@Component({
  selector: 'div[appSectionDots]',
  template: `
    @for (dot of dots; track dot.id) {
      <a
        [href]="dot.href"
        class="section-dot"
        tabindex="-1"
        [class.is-active]="activeSection() === dot.id"
        (click)="onDotClick(dot.id, $event)"
      >
        <span class="section-dot-label">{{ dot.label }}</span>
      </a>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'section-dots',
    'aria-hidden': 'true',
  },
})
export class SectionDotsComponent {
  private readonly activeSectionService = inject(ActiveSectionService);

  protected readonly dots = SECTION_DOTS;
  protected readonly activeSection = this.activeSectionService.activeSection;

  protected onDotClick(sectionId: string, event: MouseEvent): void {
    this.activeSectionService.set(sectionId);
    releasePointerFocus(event);
  }
}
