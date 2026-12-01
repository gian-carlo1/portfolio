import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { releasePointerFocus } from '../../core/dom/release-pointer-focus';
import { ThemeService } from '../../core/services/theme.service';

/** Dark/light theme switch: `<button appThemeToggle></button>`. */
@Component({
  selector: 'button[appThemeToggle]',
  template: `
    <span aria-hidden="true">{{ isDark() ? '🌙' : '☀️' }}</span>
    <span class="theme-label">{{ isDark() ? 'Dark' : 'Light' }}</span>
  `,
  styleUrl: './theme-toggle.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    type: 'button',
    class: 'theme-toggle',
    '[attr.aria-pressed]': 'isDark()',
    '[attr.aria-label]': "isDark() ? 'Dark theme, switch to light' : 'Light theme, switch to dark'",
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
