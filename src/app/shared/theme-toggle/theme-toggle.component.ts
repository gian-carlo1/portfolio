import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { releasePointerFocus } from '../../core/dom/release-pointer-focus';
import { ThemeService } from '../../core/services/theme.service';

/** Light/dark theme switch: `<button appThemeToggle></button>`. */
@Component({
  selector: 'button[appThemeToggle]',
  template: `
    <span class="theme-label">{{ isDark() ? 'Dark mode' : 'Light mode' }}</span>
    <span class="theme-switch" aria-hidden="true">
      <span class="theme-thumb">
        @if (isDark()) {
          <svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></svg>
        } @else {
          <svg viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="4" />
            <path
              d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
            />
          </svg>
        }
      </span>
    </span>
  `,
  styleUrl: './theme-toggle.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    type: 'button',
    class: 'theme-toggle',
    '[class.is-dark]': 'isDark()',
    // Starts with the visible label so voice control matches it.
    '[attr.aria-label]': "isDark() ? 'Dark mode, switch to light mode' : 'Light mode, switch to dark mode'",
    '(click)': 'toggle($event)',
  },
})
export class ThemeToggleComponent {
  private readonly themeService = inject(ThemeService);

  protected readonly isDark = computed(() => this.themeService.theme() === 'dark');

  protected toggle(event: MouseEvent): void {
    this.themeService.toggleTheme();
    releasePointerFocus(event);
  }
}
