import { DestroyRef, Directive, inject, input, signal } from '@angular/core';
import { releasePointerFocus } from '../../core/dom/release-pointer-focus';
import { ClipboardService } from '../../core/services/clipboard.service';

/** How long (ms) the `copied` feedback class stays on after a successful copy. */
export const COPIED_FEEDBACK_MS = 300;

/**
 * Copies the bound text on click and briefly adds the `copied` class as visual feedback.
 * `<button type="button" [appCopyToClipboard]="profile.email">…</button>`
 */
@Directive({
  selector: '[appCopyToClipboard]',
  host: {
    '[class.copied]': 'copied()',
    '(click)': 'onClick($event)',
  },
})
export class CopyToClipboardDirective {
  private readonly clipboard = inject(ClipboardService);

  readonly appCopyToClipboard = input.required<string>();

  protected readonly copied = signal(false);
  private feedbackTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.feedbackTimer));
  }

  protected async onClick(event: MouseEvent): Promise<void> {
    releasePointerFocus(event);
    if (!(await this.clipboard.copy(this.appCopyToClipboard()))) {
      return; // Clipboard access denied or unavailable; nothing to show.
    }
    this.copied.set(true);
    clearTimeout(this.feedbackTimer);
    this.feedbackTimer = setTimeout(() => this.copied.set(false), COPIED_FEEDBACK_MS);
  }
}
