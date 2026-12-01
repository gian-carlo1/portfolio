import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { environment } from '../../../environments/environment';
import { releasePointerFocus } from '../../core/dom/release-pointer-focus';
import { ActiveSectionService } from '../../core/services/active-section.service';
import { NAV_LINKS, PORTFOLIO_PROFILE } from '../../data/portfolio-content';
import { ThemeToggleComponent } from '../../shared/theme-toggle/theme-toggle.component';

const padSectionNumber = (n: number): string => String(n).padStart(2, '0');

/** Floating site header: primary navigation and theme toggle (in a collapsible menu on small screens), and the develop-only badge. */
@Component({
  selector: 'header[appSiteHeader]',
  imports: [ThemeToggleComponent],
  templateUrl: './site-header.component.html',
  styleUrl: './site-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'floating-header',
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'onEscape()',
    '(window:scroll)': 'closeMenu()',
  },
})
export class SiteHeaderComponent {
  private readonly activeSectionService = inject(ActiveSectionService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly menuToggle = viewChild.required<ElementRef<HTMLButtonElement>>('menuToggle');

  /** True only in the `develop` build (develop Cloudflare worker). */
  readonly showDevBadge = environment.showDevBadge;

  protected readonly initials = PORTFOLIO_PROFILE.initials;
  protected readonly navLinks = NAV_LINKS;
  protected readonly activeSection = this.activeSectionService.activeSection;
  /** Numbered section in view, as a 0–1 item list so a change re-runs its enter animation. */
  protected readonly currentSection = computed(() => {
    const i = NAV_LINKS.findIndex((link) => link.id === this.activeSection());
    const index = `${padSectionNumber(i + 1)} / ${padSectionNumber(NAV_LINKS.length)}`;
    return i < 0 ? [] : [{ id: NAV_LINKS[i].id, label: NAV_LINKS[i].label, index }];
  });
  /** Small-screen menu state; desktop always shows the links. */
  protected readonly menuOpen = signal(false);

  protected onNavClick(sectionId: string, event: MouseEvent): void {
    this.activeSectionService.set(sectionId);
    this.closeMenu();
    releasePointerFocus(event);
  }

  protected toggleMenu(event: MouseEvent): void {
    const open = !this.menuOpen();
    this.menuOpen.set(open);
    // Keyboard users land on the first link; pointer users keep no focus ring.
    if (open && event.detail === 0) {
      afterNextRender(() => this.host.nativeElement.querySelector<HTMLElement>('.nav-link')?.focus(), {
        injector: this.injector,
      });
    } else {
      releasePointerFocus(event);
    }
  }

  protected closeMenu(): void {
    if (this.menuOpen()) {
      this.menuOpen.set(false);
    }
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (this.menuOpen() && !this.host.nativeElement.contains(event.target as Node | null)) {
      this.menuOpen.set(false);
    }
  }

  protected onEscape(): void {
    if (this.menuOpen()) {
      this.menuOpen.set(false);
      this.menuToggle().nativeElement.focus();
    }
  }
}
