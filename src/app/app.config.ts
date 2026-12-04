import { ApplicationConfig, inject, provideAppInitializer, provideZoneChangeDetection } from '@angular/core';
import {
  PreloadAllModules,
  provideRouter,
  withInMemoryScrolling,
  withPreloading,
  withViewTransitions,
} from '@angular/router';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { routes } from './app.routes';
import { LanguageService } from './core/i18n/language.service';
import { onPageTransition } from './core/navigation/page-transition';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    // New pages open at the top (or their #fragment); Back restores the previous position.
    // Page changes run as a view transition: the old page exits, the new one lands.
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
      withViewTransitions({ skipInitialTransition: true, onViewTransitionCreated: onPageTransition }),
      // Fetches the case study in the background, so the click doesn't wait on it.
      withPreloading(PreloadAllModules)
    ),
    provideClientHydration(withEventReplay()),
    // Reads the language before the first navigation, so `<html lang>` and the copy match the URL.
    provideAppInitializer(() => void inject(LanguageService)),
  ],
};
