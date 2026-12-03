import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { releasePointerFocus } from '../../core/dom/release-pointer-focus';
import { ActiveSectionService } from '../../core/services/active-section.service';
import { LanguageService } from '../../core/i18n/language.service';
import { NavLink } from '../../data/portfolio-content';

/** Decorative section indicator, hidden from assistive tech; the primary nav has the same links. */
@Component({
  selector: 'div[appSectionDots]',
  template: `
    @for (dot of dots(); track dot.id) {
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

  private readonly language = inject(LanguageService);

  /** The hero plus every primary nav section. */
  protected readonly dots = computed<readonly NavLink[]>(() => {
    const { navLinks, ui } = this.language.portfolio();
    return [{ id: 'home', label: ui.header.home, href: '#home' }, ...navLinks];
  });
  protected readonly activeSection = this.activeSectionService.activeSection;

  protected onDotClick(sectionId: string, event: MouseEvent): void {
    this.activeSectionService.set(sectionId);
    releasePointerFocus(event);
  }
}
