import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { afterNextRender, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';

export type ThemeMode = 'dark' | 'light';

const STORAGE_KEY = 'portfolio-theme';

/** Mobile browser bar colours; each matches that theme's `--color-bg`. */
const THEME_COLORS: Record<ThemeMode, string> = { dark: '#13111c', light: '#faf9f6' };

/** SSR-safe dark/light theme manager. */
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
      this.document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[mode]);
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
