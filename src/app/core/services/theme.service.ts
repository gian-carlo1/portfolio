import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { afterNextRender, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';

export type ThemeMode = 'dark' | 'light';

const STORAGE_KEY = 'portfolio-theme';

/**
 * Manages the application's dark/light color theme in an SSR-safe manner.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);

  readonly theme = signal<ThemeMode>('dark');

  constructor() {
    afterNextRender(() => {
      const saved = this.readStoredTheme();
      const preferred: ThemeMode =
        saved ?? (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
      this.applyTheme(preferred);
    });
  }

  /** Toggles between dark and light themes and persists the choice in the browser. */
  toggleTheme(): void {
    const next: ThemeMode = this.theme() === 'dark' ? 'light' : 'dark';
    this.applyTheme(next);
    if (isPlatformBrowser(this.platformId)) {
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage quota or privacy-mode errors.
      }
    }
  }

  private applyTheme(mode: ThemeMode): void {
    this.theme.set(mode);
    if (isPlatformBrowser(this.platformId)) {
      this.document.documentElement.setAttribute('data-theme', mode);
    }
  }

  private readStoredTheme(): ThemeMode | null {
    try {
      const value = window.localStorage.getItem(STORAGE_KEY);
      return value === 'dark' || value === 'light' ? value : null;
    } catch {
      return null;
    }
  }
}
