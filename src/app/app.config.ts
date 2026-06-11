import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withInMemoryScrolling, withRouterConfig } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideMarkdown } from 'ngx-markdown';
import { provideLottieOptions } from 'ngx-lottie';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

/**
 * App providers (Fase 1+2A, T0021).
 *
 * Note: provideHttpClient uses withFetch() because the prerender pipeline
 * (RenderMode.Prerender) needs fetch-based HttpClient for SSR — XHR isn't
 * available in the Node prerender context. This also lets the future
 * BlogContentService use the same HttpClient uniformly for build-time and
 * runtime fetches.
 *
 * provideMarkdown is wired WITHOUT `loader: HttpClient` because we will
 * load .md content via our own BlogContentService (which injects
 * HttpClient directly). That gives us full control over frontmatter
 * parsing, slug-based paths, and caching strategy — none of which the
 * default loader handles.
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
    provideMarkdown(),
    provideClientHydration(withEventReplay()),
    provideLottieOptions({
      player: () => import('lottie-web')
    })
  ]
};
