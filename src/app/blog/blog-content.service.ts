/**
 * BlogContentService
 *
 * Fase 1+2A — T0032. Servicio que lee los posts del blog desde los
 * archivos .md en public/blog/ y los expone como `Observable<BlogPost>`
 * (interfaz compatible con la actual, ver blog.model.ts).
 *
 * Decisiones de diseño:
 *
 * 1. **HttpClient con withFetch()** (configurado en app.config.ts):
 *    necesario para que el prerender funcione (RenderMode.Prerender
 *    corre en Node, donde XHR no existe). El servicio inyecta el
 *    mismo HttpClient que provee provideHttpClient(withFetch()).
 *
 * 2. **Lista de slugs hardcodeada por ahora** (KNOWN_SLUGS abajo).
 *    La fuente de verdad a futuro será un build-step que lea
 *    public/blog/ y genere un módulo TypeScript con la lista (T0034+).
 *    Hardcodear 21 slugs aquí es aceptable como punto de partida
 *    mientras la migración está en marcha, y se reemplaza en
 *    cuanto se estabilice el flujo.
 *
 * 3. **Parser YAML propio** (frontmatter simple, sin dependencias
 *    externas). El formato es plano (clave: valor), no anidado.
 *    quoted values con `"..."` se des-escapan. Si en el futuro el
 *    frontmatter crece (listas, objetos), evaluamos `gray-matter`
 *    o `js-yaml` (ninguno está instalado hoy).
 *
 * 4. **`content: string[]` se conserva** por compatibilidad con
 *    BlogComponent / BlogDetailComponent actuales (iteran el array
 *    con *ngFor). Para el detail view con `<markdown>`, el campo
 *    opcional `markdownBody` (poblado por `getPost`) lleva el
 *    body crudo y se pasa como `[data]`.
 *
 * 5. **Migración completa (T0035–T0037)**: `BlogComponent` lee
 *    la lista vía `getPosts()` y `BlogDetailComponent` el detalle
 *    vía `getPost(slug)`. La fuente de verdad es 100% los .md
 *    en `public/blog/`; el antiguo array hardcodeado de posts
 *    (predecesor de este servicio) ya no se importa desde
 *    ningún componente.
 *
 * Uso previsto (aún no conectado):
 *   constructor(private blog: BlogContentService) {}
 *   this.blog.getPosts().subscribe(posts => ...);
 *   this.blog.getPost(slug).subscribe(post => ...);
 */

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { BlogCategory, BlogPost } from './blog.model';

/** Forma cruda del frontmatter tal como sale del .md. */
interface RawFrontmatter {
  title: string;
  slug: string;
  date: string;
  category: BlogCategory;
  excerpt: string;
  image: string;
  featured?: boolean;
  draft?: boolean;
}

@Injectable({ providedIn: 'root' })
export class BlogContentService {
  private readonly http = inject(HttpClient);

  /**
   * Lista de slugs de los 21 posts y los 5 nuevos borradores.
   * Mantener sincronizada con los archivos en `public/blog/*.md`.
   */
  static readonly KNOWN_SLUGS: readonly string[] = [
    'como-entender-tu-ciclo-menstrual-sin-confusiones',
    'metodos-anticonceptivos-modernos-como-elegir-uno-para-ti',
    'its-mas-frecuentes-en-mujeres-sintomas-y-prevencion',
    'primer-trimestre-que-esperar-y-como-prepararte',
    'signos-de-alarma-durante-el-embarazo-cuando-consultar',
    'nutricion-segura-durante-el-embarazo-que-priorizar',
    'primeras-semanas-de-lactancia-lo-que-nadie-te-explica',
    'recuperacion-fisica-del-posparto-pasos-realistas',
    'salud-mental-posparto-comprender-las-emociones',
    'papanicolaou-y-vph-por-que-son-esenciales-en-tu-prevencion',
    'flujo-vaginal-lo-normal-lo-que-no-y-cuando-consultar',
    'autoexploracion-mamaria-como-hacerla-correctamente',
    'perimenopausia-primeros-signos-y-como-manejarlos',
    'cambios-en-la-sexualidad-durante-la-menopausia',
    'salud-osea-despues-de-los-45-prevencion-de-osteoporosis',
    'como-mejorar-tu-energia-diaria-sin-recurrir-a-estimulantes',
    'salud-emocional-femenina-cuando-pedir-ayuda',
    'autocuidado-realista-pequenas-acciones-que-generan-impacto',
    'cuando-una-paciente-encuentra-su-voz-una-historia-real',
    'el-cuerpo-que-cambia-reflexion-sobre-las-etapas-femeninas',
    'ser-mujer-en-el-consultorio-lo-que-aprendi-acompanando-vidas',
    // 5 nuevos borradores
    'que-es-el-plan-de-parto-y-como-hacerlo',
    'control-prenatal-a-domicilio-quito',
    'senales-de-alarma-en-el-embarazo',
    'lactancia-materna-primeras-72-horas',
    'como-preparar-bolsa-de-maternidad'
  ] as const;

  /** URL pública donde Angular sirve los .md (public/blog/*.md → /blog/*.md). */
  private mdUrl(slug: string): string {
    return `/blog/${slug}.md`;
  }

  /**
   * Devuelve la metadata de los posts (filtrando borradores y sin el `content` pesado).
   */
  getPosts(): Observable<BlogPost[]> {
    const requests = BlogContentService.KNOWN_SLUGS.map((slug) =>
      this.http.get(this.mdUrl(slug), { responseType: 'text' }).pipe(
        map((raw) => this.toMetadata(raw, slug)),
        catchError((err) => {
          console.error(`[BlogContentService] getPosts: failed to load ${slug}.md`, err);
          return of(null);
        })
      )
    );
    return forkJoin(requests).pipe(
      map((results) => results.filter((r): r is BlogPost => r !== null && r.draft !== true))
    );
  }

  /**
   * Devuelve un post completo (metadata + contenido) por slug si no es borrador.
   */
  getPost(slug: string): Observable<BlogPost | null> {
    if (!BlogContentService.KNOWN_SLUGS.includes(slug)) {
      return of(null);
    }
    return this.http.get(this.mdUrl(slug), { responseType: 'text' }).pipe(
      map((raw) => {
        const post = this.toBlogPost(raw, slug);
        return (post && post.draft !== true) ? post : null;
      }),
      catchError((err) => {
        console.error(`[BlogContentService] getPost: failed to load ${slug}.md`, err);
        return of(null);
      })
    );
  }

  /**
   * Devuelve el cuerpo markdown crudo (sin frontmatter) de un post.
   * Pensado para el futuro `<markdown [data]="body">` component.
   * Por ahora no se usa — BlogDetailComponent sigue iterando
   * `content: string[]`.
   */
  getMarkdownBody(slug: string): Observable<string | null> {
    if (!BlogContentService.KNOWN_SLUGS.includes(slug)) {
      return of(null);
    }
    return this.http.get(this.mdUrl(slug), { responseType: 'text' }).pipe(
      map((raw) => this.splitFrontmatter(raw).body),
      catchError((err) => {
        console.error(`[BlogContentService] getMarkdownBody: failed to load ${slug}.md`, err);
        return of(null);
      })
    );
  }

  // --- Internals ---------------------------------------------------------

  /**
   * Parsea un .md completo y devuelve un BlogPost.
   * Si el frontmatter no es válido, devuelve null.
   */
  private toBlogPost(raw: string, slug: string): BlogPost | null {
    const { frontmatter, body } = this.splitFrontmatter(raw);
    if (!frontmatter) {
      console.error(`[BlogContentService] ${slug}.md: frontmatter inválido o ausente`);
      return null;
    }
    return {
      title: frontmatter.title,
      excerpt: frontmatter.excerpt,
      image: frontmatter.image,
      // El frontmatter usa `category` singular; el BlogPost interface
      // espera `categories` (array). Compatibilidad con el resto del código.
      categories: [frontmatter.category],
      publishedAt: frontmatter.date,
      featured: frontmatter.featured,
      content: this.bodyToParagraphs(body),
      readTime: this.computeReadTime(body),
      // Cuerpo markdown crudo para `<markdown [data]="...">`.
      // Se incluye en el detail view (getPost) pero no en el list
      // view (toMetadata) para no transferir bytes innecesarios.
      markdownBody: body,
      draft: frontmatter.draft
    };
  }

  /**
   * Variante "ligera" para getPosts(): metadata sin el contenido
   * (el array de párrafos queda vacío para no transferir el body
   * cuando solo se necesita el listado).
   *
   * Igual parseamos el body para contar palabras y pre-computar
   * `readTime`, así las cards muestran el tiempo real en vez de
   * "1 min" (que es lo que daría `computeReadTime([])` con la
   * lista vacía).
   */
  private toMetadata(raw: string, slug: string): BlogPost | null {
    const { frontmatter, body } = this.splitFrontmatter(raw);
    if (!frontmatter) {
      console.error(`[BlogContentService] ${slug}.md: frontmatter inválido o ausente`);
      return null;
    }
    return {
      title: frontmatter.title,
      excerpt: frontmatter.excerpt,
      image: frontmatter.image,
      categories: [frontmatter.category],
      publishedAt: frontmatter.date,
      featured: frontmatter.featured,
      content: [],
      readTime: this.computeReadTime(body),
      draft: frontmatter.draft
    };
  }

  /**
   * Mismo cálculo que `computeReadTime` en `blog.model.ts`, pero
   * inline aquí para evitar una dependencia circular
   * (blog.model.ts no debe importar del service).
   * 220 palabras/minuto, mínimo 1 min.
   */
  private computeReadTime(body: string): string {
    const text = body
      // Filtrar comentarios HTML (los mismos que bodyToParagraphs).
      .replace(/<!--[\s\S]*?-->/g, '')
      .trim();
    const words = text ? text.split(/\s+/).length : 0;
    const minutes = Math.max(1, Math.ceil(words / 220));
    return `${minutes} min`;
  }

  /**
   * Divide el contenido en frontmatter (objeto) y body (string).
   * Si el archivo no arranca con `---`, devuelve frontmatter null
   * y body = contenido completo.
   */
  private splitFrontmatter(raw: string): { frontmatter: RawFrontmatter | null; body: string } {
    const trimmed = raw.replace(/^\uFEFF/, ''); // strip BOM
    if (!trimmed.startsWith('---')) {
      return { frontmatter: null, body: trimmed };
    }
    // El delimitador de cierre debe estar en su propia línea.
    const end = trimmed.indexOf('\n---', 3);
    if (end < 0) {
      return { frontmatter: null, body: trimmed };
    }
    const fmBlock = trimmed.slice(3, end).trim();
    // Después del `---` puede venir `\n` (nuestra convención) o `\r\n`.
    const body = trimmed.slice(end + 4).replace(/^(\r?\n)+/, '');

    const entries: Record<string, string> = {};
    for (const line of fmBlock.split(/\r?\n/)) {
      const m = line.match(/^([a-z][a-z0-9-]*)\s*:\s*(.*)$/i);
      if (!m) continue;
      const key = m[1].toLowerCase();
      const rawValue = m[2].trim();
      entries[key] = this.unquote(rawValue);
    }

    const required: (keyof RawFrontmatter)[] = [
      'title', 'slug', 'date', 'category', 'excerpt', 'image'
    ];
    for (const k of required) {
      if (!entries[k]) return { frontmatter: null, body };
    }

    const category = entries['category'] as BlogCategory;
    const featured = entries['featured'] === 'true';
    const draft = entries['draft'] === 'true';

    return {
      frontmatter: {
        title: entries['title'],
        slug: entries['slug'],
        date: entries['date'],
        category,
        excerpt: entries['excerpt'],
        image: entries['image'],
        featured,
        draft
      },
      body
    };
  }

  /**
   * Quita comillas dobles envolventes y desescapa `\"` y `\\`.
   * Si el valor no está entrecomillado, se devuelve tal cual.
   */
  private unquote(value: string): string {
    if (value.length >= 2 && value.startsWith('"') && value.endsWith('"')) {
      return value
        .slice(1, -1)
        .replace(/\\"/g, '"')
        .replace(/\\\\/g, '\\');
    }
    return value;
  }

  /**
   * Divide el body markdown en párrafos. Convención: separación por
   * una o más líneas en blanco. Comentarios HTML (`<!-- ... -->`) se
   * filtran (los usa `generate-blog-md.js` para anotar imágenes
   * faltantes u otros warnings que no son contenido visible).
   */
  private bodyToParagraphs(body: string): string[] {
    return body
      .split(/\n\s*\n/)
      .map((p) => p.replace(/<!--[\s\S]*?-->/g, '').trim())
      .filter((p) => p.length > 0);
  }
}
