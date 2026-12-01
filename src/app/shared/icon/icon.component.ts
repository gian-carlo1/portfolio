import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ICON_PATHS, IconName } from './icon-paths';

/**
 * Decorative inline SVG icon. Applied to an `<svg>` so callers keep control of its class and size:
 * `<svg appIcon="email" class="btn-icon" width="18" height="18"></svg>`.
 */
@Component({
  selector: 'svg[appIcon]',
  template: `<svg:path fill="currentColor" [attr.d]="path()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    viewBox: '0 0 24 24',
    'aria-hidden': 'true',
  },
})
export class IconComponent {
  readonly appIcon = input.required<IconName>();

  protected readonly path = computed(() => ICON_PATHS[this.appIcon()]);
}
