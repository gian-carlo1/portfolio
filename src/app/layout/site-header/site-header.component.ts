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
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { releasePointerFocus } from '../../core/dom/release-pointer-focus';
import { stripLang } from '../../core/i18n/language';
import { LanguageService } from '../../core/i18n/language.service';
import { ActiveSectionService } from '../../core/services/active-section.service';
import { BUILD_STORY_PATH } from '../../data/build-story-content';
import { NavLink, PORTFOLIO_PROFILE } from '../../data/portfolio-content';
import { IconComponent } from '../../shared/icon/icon.component';
import { LanguageToggleComponent } from '../../shared/language-toggle/language-toggle.component';
import { ThemeToggleComponent } from '../../shared/theme-toggle/theme-toggle.component';
import { StoryBackComponent } from '../story-back/story-back.component';

const padSectionNumber = (n: number): string => String(n).padStart(2, '0');

/** Full-width site bar: case-study Back, primary navigation, language and theme switches (a collapsible menu on small screens), and the develop-only badge. */
@Component({
  selector: 'header[appSiteHeader]',
  imports: [RouterLink, IconComponent, LanguageToggleComponent, StoryBackComponent, ThemeToggleComponent],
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
  private readonly language = inject(LanguageService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly menuToggle = viewChild.required<ElementRef<HTMLButtonElement>>('menuToggle');
  private readonly router = inject(Router);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects)
    ),
    { initialValue: this.router.url }
  );

  /** True only in the `develop` build (develop Cloudflare worker). */
  readonly showDevBadge = environment.showDevBadge;

  protected readonly initials = PORTFOLIO_PROFILE.initials;
  protected readonly text = computed(() => this.language.portfolio().ui.header);
  protected readonly homePath = computed(() => this.language.path('/'));
  /** The case-study page swaps the section links for its chapters. */
  protected readonly onStory = computed(() => stripLang(this.url()).startsWith(BUILD_STORY_PATH));
  protected readonly navLinks = computed<readonly NavLink[]>(() =>
    this.onStory() ? this.language.story().chapters : this.language.portfolio().navLinks
  );
  protected readonly activeSection = this.activeSectionService.activeSection;
  /** Numbered section in view, as a 0–1 item list so a change re-runs its enter animation. */
  protected readonly currentSection = computed(() => {
    const links = this.navLinks();
    const i = links.findIndex((link) => link.id === this.activeSection());
    const index = `${padSectionNumber(i + 1)} / ${padSectionNumber(links.length)}`;
    return i < 0 ? [] : [{ id: links[i].id, label: links[i].label, index }];
  });
  /** Two-digit number shown beside a section link in the small-screen menu. */
  protected readonly sectionNumber = (i: number): string => padSectionNumber(i + 1);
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
