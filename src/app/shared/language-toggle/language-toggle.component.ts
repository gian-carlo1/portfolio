import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { releasePointerFocus } from '../../core/dom/release-pointer-focus';

/** English/Italian switch, visual only until the Italian content exists: `<button appLanguageToggle></button>`. */
@Component({
  selector: 'button[appLanguageToggle]',
  template: `
    <span class="lang-label" [attr.lang]="isItalian() ? 'it' : null">{{ isItalian() ? 'Italiano' : 'English' }}</span>
    <span class="lang-switch" aria-hidden="true">
      <span class="lang-code lang-code-en"></span>
      <span class="lang-code lang-code-it"></span>
      <span class="lang-thumb"></span>
    </span>
  `,
  styleUrl: './language-toggle.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    type: 'button',
    class: 'lang-toggle',
    '[class.is-italian]': 'isItalian()',
    // Starts with the visible label so voice control matches it.
    '[attr.aria-label]': "isItalian() ? 'Italiano, switch to English' : 'English, switch to Italian'",
    '(click)': 'toggle($event)',
  },
})
export class LanguageToggleComponent {
  protected readonly isItalian = signal(false);

  protected toggle(event: MouseEvent): void {
    this.isItalian.update((italian) => !italian);
    releasePointerFocus(event);
  }
}
