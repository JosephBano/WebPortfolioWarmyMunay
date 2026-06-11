import { BootstrapContext, bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { config } from './app/app.config.server';

/**
 * Server bootstrap.
 *
 * Fase 1+2A — T0033. The third argument `context` is required when
 * bootstrapping on the server (the prerender pipeline runs the app
 * inside `platformServer`, and the platform instance is passed in via
 * the BootstrapContext). Without it, `bootstrapApplication` throws
 * NG0401 ("PLATFORM_NOT_FOUND") during route extraction.
 *
 * The shape mirrors what `ng new --ssr` produces in Angular 19 (see
 * `@angular/core` schematics migration `add-bootstrap-context-to-server-main`).
 */
const bootstrap = (context: BootstrapContext) =>
  bootstrapApplication(AppComponent, config, context);

export default bootstrap;
