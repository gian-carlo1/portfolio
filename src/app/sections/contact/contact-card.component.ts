import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CopyToClipboardDirective } from '../../shared/copy-to-clipboard/copy-to-clipboard.directive';
import { IconName } from '../../shared/icon/icon-paths';
import { IconComponent } from '../../shared/icon/icon.component';

export interface ContactItem {
  readonly icon: IconName;
  readonly label: string;
  readonly value: string;
  /** Accessible name of the copy button; when omitted the value is shown as plain text. */
  readonly copyLabel?: string;
  /** `mailto:`/`tel:` link that replaces the copy button on touch-only devices. */
  readonly href?: string;
}

/** Contact method card: `<article appContactCard [item]="item"></article>`. */
@Component({
  selector: 'article[appContactCard]',
  imports: [CopyToClipboardDirective, IconComponent],
  template: `
    <div class="contact-icon" aria-hidden="true">
      <svg [appIcon]="item().icon" width="32" height="32"></svg>
    </div>
    <h3>{{ item().label }}</h3>
    @if (item().copyLabel; as copyLabel) {
      <button
        type="button"
        class="contact-value"
        [class.pointer-only]="!!item().href"
        [appCopyToClipboard]="item().value"
        [attr.aria-label]="copyLabel"
      >
        {{ item().value }}
        <svg appIcon="copy" class="copy-icon" width="16" height="16"></svg>
      </button>
      @if (item().href; as href) {
        <a class="contact-value touch-only" [href]="href">{{ item().value }}</a>
      }
    } @else {
      <p class="contact-location">{{ item().value }}</p>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'surface-card contact-card reveal' },
})
export class ContactCardComponent {
  readonly item = input.required<ContactItem>();
}
