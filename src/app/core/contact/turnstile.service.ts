import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

/** The subset of Turnstile's render options the contact form uses. */
export interface TurnstileOptions {
  readonly sitekey: string;
  readonly action: string;
  readonly theme: 'light' | 'dark';
  readonly language: string;
  readonly appearance: 'interaction-only';
  readonly size: 'flexible';
  readonly callback: (token: string) => void;
  readonly 'expired-callback': () => void;
  readonly 'error-callback': () => void;
}

export interface TurnstileApi {
  render(container: HTMLElement, options: TurnstileOptions): string;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
}

type TurnstileWindow = Window & { turnstile?: TurnstileApi };

/** Loads Cloudflare Turnstile on first use. Browser-only: call from `afterNextRender`. */
@Injectable({ providedIn: 'root' })
export class TurnstileService {
  private readonly document = inject(DOCUMENT);
  private api?: Promise<TurnstileApi>;

  /** Renders a widget into `container` and resolves with its id. */
  async render(container: HTMLElement, options: TurnstileOptions): Promise<string> {
    return (await this.load()).render(container, options);
  }

  reset(widgetId: string): void {
    this.window()?.turnstile?.reset(widgetId);
  }

  remove(widgetId: string): void {
    this.window()?.turnstile?.remove(widgetId);
  }

  private window(): TurnstileWindow | null {
    return this.document.defaultView as TurnstileWindow | null;
  }

  private load(): Promise<TurnstileApi> {
    this.api ??= new Promise<TurnstileApi>((resolve, reject) => {
      const loaded = this.window()?.turnstile;
      if (loaded) {
        resolve(loaded);
        return;
      }
      const script = this.document.createElement('script');
      script.src = SCRIPT_URL;
      script.onload = () => {
        const api = this.window()?.turnstile;
        if (api) {
          resolve(api);
        } else {
          reject(new Error('Turnstile loaded without its API'));
        }
      };
      script.onerror = () => reject(new Error('Turnstile failed to load'));
      this.document.head.append(script);
    }).catch((error: unknown) => {
      // Lets a later render try again, e.g. after a network blip.
      this.api = undefined;
      throw error;
    });
    return this.api;
  }
}
