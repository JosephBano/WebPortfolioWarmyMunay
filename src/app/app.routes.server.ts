import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * Route render mode for the SSR pipeline.
 *
 * Decision log (T0013–T0014, June 2026):
 * - `RenderMode.Prerender` is the active mode (changed from `Server` in T0013).
 * - `@angular/ssr` is REQUIRED at build time: this file imports `RenderMode`
 *   and `ServerRoute` from it, and `app.config.server.ts` uses
 *   `provideServerRoutesConfig` from the same package. The `application`
 *   builder's prerender pipeline also uses `@angular/ssr/node` internally
 *   to render the static HTML.
 * - `@angular/platform-server` is REQUIRED at build time: it provides
 *   `provideServerRendering()` (in `app.config.server.ts`), the core SSR
 *   rendering primitives.
 * - The legacy Node SSR runtime (with its @types/* packages for the
 *   deleted server entry) was REMOVED in T0015/T0016. Only the
 *   `@angular/ssr` build-time pipeline remains.
 * - `src/main.server.ts` is REQUIRED: it is the entry point the builder
 *   uses to compile the internal server bundle that performs the prerender.
 * - `src/server.ts` was DELETED in T0015 (no active references after
 *   updating `tsconfig.app.json` and removing the `serve:ssr:DPortafolio`
 *   script in `package.json`).
 *
 * Output: fully static, `outputMode: "static"` (no `dist/.../server/`).
 * Runtime: zero Node, deployable as static files to any CDN.
 *
 * ---
 *
 * Fase 1+2A — T0033. The dynamic route `/blog/:slug` requires explicit
 * prerender params (the builder can't know the slugs on its own — they
 * live in `public/blog/*.md` as filenames). We list this route BEFORE
 * the `**` catch-all so the more specific match wins.
 *
 * `getBlogSlugs()` runs in Node at build time, reads `public/blog/`
 * once, and returns the slug list. The function is wrapped in try/catch
 * so a missing/empty folder doesn't break the build — it just means no
 * blog posts get prerendered this run.
 *
 * Adding a new post = dropping a new `<slug>.md` in `public/blog/`.
 * No code change needed; the next build picks it up automatically.
 */
function getBlogSlugs(): Array<{ slug: string }> {
  const blogDir = join(process.cwd(), 'public', 'blog');
  try {
    return readdirSync(blogDir)
      .filter((file) => {
        if (!file.endsWith('.md')) return false;
        try {
          const content = readFileSync(join(blogDir, file), 'utf8');
          const draftMatch = content.match(/draft:\s*(true|false)/);
          return !(draftMatch && draftMatch[1] === 'true');
        } catch {
          return false;
        }
      })
      .map((file) => ({ slug: file.replace(/\.md$/, '') }));
  } catch (err) {
    console.error(
      `[prerender] getBlogSlugs: failed to read ${blogDir}. ` +
      'No blog posts will be prerendered this build.',
      err
    );
    return [];
  }
}

export const serverRoutes: ServerRoute[] = [
  {
    // Dynamic blog post route. Must come BEFORE the `**` catch-all.
    path: 'blog/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => {
      const params = getBlogSlugs();
      console.log(`[prerender] /blog/:slug → ${params.length} posts`);
      return params;
    }
  },
  {
    // Catch-all for static routes (/, /blog, etc.).
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
