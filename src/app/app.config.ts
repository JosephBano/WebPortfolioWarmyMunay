import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withInMemoryScrolling, withRouterConfig } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

/**
 * App providers (Fase 1+2A, T0021 + Wave 2 hardening 0002).
 *
 * provideHttpClient uses withFetch() because the prerender pipeline
 * (RenderMode.Prerender) needs fetch-based HttpClient for SSR — XHR isn't
 * available in the Node prerender context. This also lets BlogContentService
 * use the same HttpClient uniformly for build-time and runtime fetches.
 *
 * Wave 2 — T0014: `provideMarkdown()` was moved out of root into the
 * `providers` array of `BlogDetailComponent` so the markdown engine is
 * only loaded on the blog detail route (T0014).
 *
 * Wave 2 — T0015: the Lottie animation stack was removed; the hero uses
 * a static background-image carousel implemented in `HomeComponent`.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(
      routes,
      withInMemoryScrolling({
        anchorScrolling: 'enabled',
        scrollPositionRestoration: 'enabled'
      }),
      withRouterConfig({ onSameUrlNavigation: 'reload' })
    ),
    provideHttpClient(withFetch()),
    provideClientHydration(withEventReplay())
  ]
};
