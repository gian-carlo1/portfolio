import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { releasePointerFocus } from '../../core/dom/release-pointer-focus';
import { LanguageService } from '../../core/i18n/language.service';

/** English/Italian switch; opens the same page in the other language: `<button appLanguageToggle></button>`. */
@Component({
  selector: 'button[appLanguageToggle]',
  template: `
    <span class="lang-label">{{ text().label }}</span>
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
    '[attr.aria-label]': 'text().ariaLabel',
    '(click)': 'toggle($event)',
  },
})
export class LanguageToggleComponent {
  private readonly language = inject(LanguageService);

  protected readonly isItalian = computed(() => this.language.lang() === 'it');
  protected readonly text = computed(() => this.language.portfolio().ui.languageToggle);

  protected toggle(event: MouseEvent): void {
    releasePointerFocus(event);
    this.language.switchTo(this.isItalian() ? 'en' : 'it');
  }
}
