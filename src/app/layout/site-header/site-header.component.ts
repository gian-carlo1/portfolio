import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { releasePointerFocus } from '../../core/dom/release-pointer-focus';
import { ActiveSectionService } from '../../core/services/active-section.service';
import { NAV_LINKS } from '../../data/portfolio-content';
import { ThemeToggleComponent } from '../../shared/theme-toggle/theme-toggle.component';

/** Floating site header: primary navigation, theme toggle, and the develop-only environment badge. */
@Component({
  selector: 'header[appSiteHeader]',
  imports: [ThemeToggleComponent],
  templateUrl: './site-header.component.html',
  styleUrl: './site-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'floating-header' },
})
export class SiteHeaderComponent {
  private readonly activeSectionService = inject(ActiveSectionService);

  /** True only in the `develop` build (develop Cloudflare worker). */
  readonly showDevBadge = environment.showDevBadge;

  protected readonly navLinks = NAV_LINKS;
  protected readonly activeSection = this.activeSectionService.activeSection;

  protected onNavClick(sectionId: string, event: MouseEvent): void {
    this.activeSectionService.set(sectionId);
    releasePointerFocus(event);
  }
}
