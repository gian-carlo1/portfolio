import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';

/**
 * SSR-safe access to the system clipboard.
 */
@Injectable({ providedIn: 'root' })
export class ClipboardService {
  private readonly platformId = inject(PLATFORM_ID);

  /** Copies `text`; resolves `true` on success, `false` when the clipboard is unavailable or denied. */
  async copy(text: string): Promise<boolean> {
    if (!isPlatformBrowser(this.platformId) || !navigator.clipboard) {
      return false;
    }
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  }
}
