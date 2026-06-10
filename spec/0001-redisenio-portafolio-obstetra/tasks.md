# Tareas Atómicas — Spec 0001: Rediseño Portafolio Obstetra

**Fecha:** 2026-06-10  
**Spec:** `spec/0001-redisenio-portafolio-obstetra/spec.md`  
**Plan:** `spec/0001-redisenio-portafolio-obstetra/plan.md`  
**Branch base:** `main`  
**Branch de trabajo:** `feature/redisenio`

---

## Convenciones

- **Esfuerzo**: S = 15-30 min · M = 30-90 min · L = 90-180 min
- **Estado del proyecto**: tras completar la tarea, `ng build` debe pasar. Si no, la tarea está mal dividida.
- **Agentes**: `@tester` (verifica criterios de aceptación), `@reviewer` (revisión de código/decisiones), `@refactorer` (limpieza), `@documenter` (ADRs/CHANGELOG), `@implementer` (ejecuta la tarea).
- **Gates**: tareas marcadas con `🔒 GATE @<agente>` son validaciones formales al final de una fase. El proyecto no avanza a la fase siguiente sin que el gate pase.
- **Comando de gate "cero rosa"** (automatizable):
  ```bash
  grep -rE "#(9c3f63|7f2f4c|ae567b|b02875|8a4565|6d5960|43363c|fff9fb|fffaf7|fff6ef|efe0e9|d8c1cc|f2d9e6)" src/ public/
  ```
  Debe retornar **cero coincidencias**.

---

## Fase 0 — Preparación y Correcciones (20 tareas)

**Objetivo:** Dejar el proyecto listo para la migración. Corregir problemas rápidos, instalar dependencias, convertir imágenes a WebP/AVIF, verificar que el build de prerender funciona.

### T0001 — Crear branch `feature/redisenio`
- **Fase:** 0
- **Archivos:** ninguno (operación git)
- **Acción:** `git checkout main && git pull && git checkout -b feature/redisenio`
- **Criterio de aceptación:**
  - [ ] `git branch --show-current` retorna `feature/redisenio`
  - [ ] `git log main..HEAD --oneline` retorna vacío
- **Agente:** @implementer
- **Dependencias:** —
- **Paralelizable con:** —
- **Estado del proyecto:** buildeable (sin cambios).

### T0002 — Corregir `lang="en"` → `lang="es"` en `index.html`
- **Fase:** 0
- **Archivos:** `src/index.html`
- **Acción:** Reemplazar `<html lang="en">` por `<html lang="es">`.
- **Criterio de aceptación:**
  - [ ] `grep -n 'html lang' src/index.html` retorna `lang="es"`
  - [ ] `ng build` pasa sin errores
  - [ ] En `dist/.../index.html` aparece `lang="es"`
- **Agente:** @implementer
- **Dependencias:** T0001
- **Paralelizable con:** T0003, T0004, T0005
- **Estado del proyecto:** buildeable.

### T0003 — Verificar que `@angular/forms` no se usa en el código fuente
- **Fase:** 0
- **Archivos:** (verificación)
- **Acción:** Ejecutar `grep -r "@angular/forms" src/`. Si retorna vacío, la dep puede desinstalarse. Si no, documentar dónde se usa y resolver antes de T0004.
- **Criterio de aceptación:**
  - [ ] `grep -r "@angular/forms" src/` retorna **cero coincidencias**
  - [ ] Decisión documentada en consola/CHANGELOG
- **Agente:** @implementer
- **Dependencias:** T0001
- **Paralelizable con:** T0002, T0004, T0005
- **Estado del proyecto:** buildeable.

### T0004 — Desinstalar `@angular/forms`
- **Fase:** 0
- **Archivos:** `package.json`, `package-lock.json`
- **Acción:** `npm uninstall @angular/forms`. Commit en lockfile.
- **Criterio de aceptación:**
  - [ ] `package.json` no contiene `@angular/forms` en `dependencies`
  - [ ] `ng build` pasa sin errores
- **Agente:** @implementer
- **Dependencias:** T0003
- **Paralelizable con:** T0002, T0005
- **Estado del proyecto:** buildeable.

### T0005 — Eliminar `provideAnimations()` de `app.config.ts`
- **Fase:** 0
- **Archivos:** `src/app/app.config.ts`
- **Acción:** Quitar el import `import { provideAnimations } from '@angular/platform-browser/animations';` y la línea `provideAnimations()` del array `providers`. **No** desinstalar el paquete aún (T0006+T0007).
- **Criterio de aceptación:**
  - [ ] `app.config.ts` no contiene la palabra `provideAnimations`
  - [ ] `app.config.ts` no importa desde `@angular/platform-browser/animations`
  - [ ] `ng build` pasa con warning de que falta la dep (esperado hasta T0007)
- **Agente:** @implementer
- **Dependencias:** T0001
- **Paralelizable con:** T0002, T0003, T0004, T0006, T0007
- **Estado del proyecto:** buildeable (puede haber warning de import no usado).

### T0006 — Eliminar imports y trigger `[@slideAnimation]` de `HomeComponent`
- **Fase:** 0
- **Archivos:** `src/app/home/home.component.ts`, `src/app/home/home.component.html`
- **Acción:** En `home.component.ts`: eliminar `import { trigger, transition, style, animate } from '@angular/animations';` y el array `animations: [...]` con `slideAnimation`. En `home.component.html`: eliminar el atributo `[@slideAnimation]="..."` y envoltorios asociados.
- **Criterio de aceptación:**
  - [ ] `grep -r "@angular/animations" src/app/` retorna **cero coincidencias**
  - [ ] `ng build` pasa (el carousel se verá estático; GSAP lo reemplazará en Fase 3)
- **Agente:** @implementer
- **Dependencias:** T0005
- **Paralelizable con:** T0007
- **Estado del proyecto:** buildeable (carousel sin animación).

### T0007 — Desinstalar `@angular/animations`
- **Fase:** 0
- **Archivos:** `package.json`, `package-lock.json`
- **Acción:** `npm uninstall @angular/animations`. Confirmar que el árbol de paquetes queda limpio.
- **Criterio de aceptación:**
  - [ ] `package.json` no contiene `@angular/animations`
  - [ ] `ng build` pasa sin warnings
  - [ ] `grep -r "@angular/animations" src/` retorna cero coincidencias
- **Agente:** @implementer
- **Dependencias:** T0006
- **Paralelizable con:** T0002, T0003, T0004
- **Estado del proyecto:** buildeable.

### T0008 — Instalar dependencias nuevas
- **Fase:** 0
- **Archivos:** `package.json`, `package-lock.json`
- **Acción:** `npm install tailwindcss@^4 @tailwindcss/postcss postcss gsap @lottiefiles/ngx-lottie ngx-markdown marked`. Confirmar versiones fijas o `^` según política.
- **Criterio de aceptación:**
  - [ ] `package.json` contiene `tailwindcss`, `gsap`, `@lottiefiles/ngx-lottie`, `ngx-markdown`, `marked`
  - [ ] `npm ls` sin conflictos de peer deps
  - [ ] `ng build` pasa (sin uso aún)
- **Agente:** @implementer
- **Dependencias:** T0001
- **Paralelizable con:** T0009, T0010, T0011, T0012, T0013
- **Estado del proyecto:** buildeable.

### T0009 — Crear archivo `tailwind.css` con import base
- **Fase:** 0
- **Archivos:** `src/styles/tailwind.css` (nuevo)
- **Acción:** Crear `src/styles/tailwind.css` con `@import "tailwindcss";` como única directiva por ahora. (Los theme tokens se agregan en T0012.)
- **Criterio de aceptación:**
  - [ ] Archivo `src/styles/tailwind.css` existe con la directiva de import
  - [ ] `ng build` pasa
- **Agente:** @implementer
- **Dependencias:** T0008
- **Paralelizable con:** T0010, T0011
- **Estado del proyecto:** buildeable.

### T0010 — Registrar `tailwind.css` en `angular.json`
- **Fase:** 0
- **Archivos:** `angular.json`
- **Acción:** Agregar `src/styles/tailwind.css` en `projects.dportafolio.architect.build.options.styles[]` **antes** de `src/styles.scss`. Verificar que la build inyecta el CSS de Tailwind.
- **Criterio de aceptación:**
  - [ ] `angular.json` contiene `tailwind.css` en `styles[]`
  - [ ] `ng build` produce un CSS bundle que incluye utilities de Tailwind (buscar `tailwind` en el output)
  - [ ] Inspeccionar en navegador: `getComputedStyle(document.body)` tiene clases Tailwind disponibles
- **Agente:** @implementer
- **Dependencias:** T0009
- **Paralelizable con:** T0011
- **Estado del proyecto:** buildeable.

### T0011 — Crear `src/styles/tokens.css` con custom properties
- **Fase:** 0
- **Archivos:** `src/styles/tokens.css` (nuevo)
- **Acción:** Crear el archivo con custom properties para la paleta nueva:
  ```css
  :root {
    --color-malva: #8B6F7C;
    --color-arena: #C4A882;
    --color-salvia: #5C7A6B;
    --color-crema: #F7F0EA;
    --color-tierra: #2D2A27;
    --font-display: 'Playfair Display', serif;
    --font-sans: 'Inter', sans-serif;
    --font-heading: 'Montserrat', sans-serif;
  }
  ```
- **Criterio de aceptación:**
  - [ ] Archivo `src/styles/tokens.css` existe con las 5 custom properties de color + 3 fuentes
  - [ ] `ng build` pasa
- **Agente:** @implementer
- **Dependencias:** T0008
- **Paralelizable con:** T0010, T0012
- **Estado del proyecto:** buildeable.

### T0012 — Vincular tokens a Tailwind v4 con `@theme`
- **Fase:** 0
- **Archivos:** `src/styles/tailwind.css`
- **Acción:** En `tailwind.css`, agregar bloque `@theme` que mapee los tokens a utilities de Tailwind v4:
  ```css
  @theme {
    --color-malva: var(--color-malva);
    --color-arena: var(--color-arena);
    --color-salvia: var(--color-salvia);
    --color-crema: var(--color-crema);
    --color-tierra: var(--color-tierra);
  }
  ```
  Asegurar que `tokens.css` se importa antes que `tailwind.css` (orden en `angular.json`).
- **Criterio de aceptación:**
  - [ ] `tailwind.css` contiene el bloque `@theme` con los 5 colores
  - [ ] `ng build` pasa
  - [ ] Inspeccionar en navegador: una clase como `bg-malva` o `text-tierra` aplica color
- **Agente:** @implementer
- **Dependencias:** T0010, T0011
- **Paralelizable con:** —
- **Estado del proyecto:** buildeable.

### T0013 — Cambiar `RenderMode.Server` → `RenderMode.Prerender` en `app.routes.server.ts`
- **Fase:** 0
- **Archivos:** `src/app/app.routes.server.ts`
- **Acción:** Reemplazar `renderMode: RenderMode.Server` por `renderMode: RenderMode.Prerender` para la ruta catch-all `**`. (Las rutas dinámicas de blog se ajustarán en Fase 1+2A con `getBlogSlugs()`.)
- **Criterio de aceptación:**
  - [ ] `app.routes.server.ts` usa `RenderMode.Prerender`
  - [ ] `ng build` genera al menos `index.html` en `dist/.../browser/`
- **Agente:** @implementer
- **Dependencias:** T0001
- **Paralelizable con:** T0014, T0015
- **Estado del proyecto:** buildeable.

### T0014 — Verificar build de prerender y documentar decisión sobre `@angular/ssr`
- **Fase:** 0
- **Archivos:** `src/app/app.routes.server.ts`, `angular.json` (verificación)
- **Acción:** 1) Ejecutar `ng build` con el cambio de T0013. 2) Inspeccionar `dist/dportafolio/browser/` y confirmar que hay HTML estático (no solo JS+CSS). 3) Probar quitar `server.ts` y `main.server.ts` y rebuildear para ver si el pipeline de prerender sigue funcionando. 4) Documentar en un comentario al inicio de `app.routes.server.ts` si `@angular/ssr` y `express` son necesarios para prerender. 5) Si NO son necesarios, proceder con T0015; si SÍ, mantener y documentar por qué.
- **Criterio de aceptación:**
  - [ ] `ls dist/dportafolio/browser/*.html` muestra al menos `index.html`
  - [ ] Comentario en `app.routes.server.ts` documenta si `@angular/ssr` y `express` se mantienen
  - [ ] `grep -r "from '@angular/ssr'" src/` documentado
  - [ ] `grep -r "from 'express'" src/` documentado
- **Agente:** @implementer · 🔒 GATE @reviewer (decisión arquitectónica D7)
- **Dependencias:** T0013
- **Paralelizable con:** T0016
- **Estado del proyecto:** buildeable.

### T0015 — Eliminar `server.ts` y `main.server.ts` (si T0014 confirma)
- **Fase:** 0
- **Archivos:** `src/server.ts`, `src/main.server.ts` (si existen)
- **Acción:** Solo si T0014 confirmó que no se necesitan para prerender: eliminar los archivos. Si T0014 concluyó que SÍ se necesitan, dejar y documentar.
- **Criterio de aceptación:**
  - [ ] `ls src/server.ts src/main.server.ts 2>/dev/null` retorna vacío
  - [ ] `ng build` pasa sin errores
- **Agente:** @implementer
- **Dependencias:** T0014
- **Paralelizable con:** T0016
- **Estado del proyecto:** buildeable.

### T0016 — Desinstalar `@angular/ssr` y `express` (condicional a T0014/T0015)
- **Fase:** 0
- **Archivos:** `package.json`, `package-lock.json`
- **Acción:** Solo si T0014+T0015 confirmaron que no se necesitan. Ejecutar `npm uninstall @angular/ssr express @types/express`. Actualizar scripts de `package.json`: eliminar `serve:ssr:DPortafolio`.
- **Criterio de aceptación:**
  - [ ] `package.json` no contiene `@angular/ssr`, `express`, `@types/express` (a menos que T0014 haya decidido mantenerlos)
  - [ ] Script `serve:ssr:DPortafolio` eliminado de `package.json`
  - [ ] `ng build` pasa sin errores
- **Agente:** @implementer
- **Dependencias:** T0014, T0015
- **Paralelizable con:** T0017
- **Estado del proyecto:** buildeable.

### T0017 — Ejecutar `convert:webp` para regenerar WebP optimizados
- **Fase:** 0
- **Archivos:** `public/**/*.jpg`, `public/**/*.jpeg`, `public/**/*.JPG`, `scripts/convert-to-webp.js`
- **Acción:** Ejecutar `npm run convert:webp`. Verificar que todas las imágenes originales tienen su versión `.webp` correspondiente. Documentar tamaños antes/después en consola.
- **Criterio de aceptación:**
  - [ ] `find public -name "*.webp" | wc -l` ≥ número de originales
  - [ ] WebP de above-the-fold < 200KB; resto < 500KB
  - [ ] Reducción de al menos 70% vs original
- **Agente:** @implementer
- **Dependencias:** T0001
- **Paralelizable con:** T0013, T0014, T0018
- **Estado del proyecto:** buildeable (imágenes no afectan build).

### T0018 — Crear script `convert:avif` para generar AVIF como formato moderno
- **Fase:** 0
- **Archivos:** `scripts/convert-to-avif.js` (nuevo), `package.json`
- **Acción:** Crear un script Node.js usando `sharp` que genere AVIF a partir de los originales en `public/`. Agregar `"convert:avif": "node scripts/convert-to-avif.js"` a `package.json`. Ejecutar y verificar.
- **Criterio de aceptación:**
  - [ ] `npm run convert:avif` ejecuta sin errores
  - [ ] `find public -name "*.avif" | wc -l` ≥ número de originales
  - [ ] AVIF resultantes son al menos 20% más pequeños que WebP equivalentes
- **Agente:** @implementer
- **Dependencias:** T0017
- **Paralelizable con:** —
- **Estado del proyecto:** buildeable.

### T0019 — Crear ADR-0001 (Fusión Signals+Tailwind) y ADR-0002 (CDK vs Material)
- **Fase:** 0
- **Archivos:** `docs/02-decisions/0001-fusion-signals-tailwind.md` (nuevo), `docs/02-decisions/0002-tailwind-cdk-vs-material.md` (nuevo)
- **Acción:** Documentar las decisiones D1 y D2 del plan en formato ADR. El contenido se extrae de la sección 4.1 y 4.2 del spec.
- **Criterio de aceptación:**
  - [ ] Ambos archivos existen en `docs/02-decisions/`
  - [ ] Cada ADR tiene: Contexto, Decisión, Consecuencias, Alternativas consideradas
- **Agente:** @documenter
- **Dependencias:** T0001
- **Paralelizable con:** T0017, T0018
- **Estado del proyecto:** buildeable.

### T0020 — 🔒 GATE @tester fin de Fase 0
- **Fase:** 0
- **Archivos:** (verificación)
- **Acción:** Validar que todos los criterios de fin de Fase 0 del plan se cumplen.
- **Criterio de aceptación:**
  - [ ] `ng build` pasa sin errores
  - [ ] `grep -n 'html lang' dist/.../index.html` muestra `lang="es"`
  - [ ] `grep -r "@angular/forms" src/` retorna vacío
  - [ ] `grep -r "@angular/animations" src/` retorna vacío
  - [ ] `ng build` produce `dist/.../browser/index.html`
  - [ ] No hay referencias a `express` server en `dist/.../server/` (o el directorio no existe)
  - [ ] Todas las imágenes tienen versión WebP y AVIF
  - [ ] ADRs 0001 y 0002 creados
- **Agente:** @tester
- **Dependencias:** T0001-T0019
- **Paralelizable con:** —
- **Estado del proyecto:** buildeable.

---

## Fase 1+2A — SSG + Blog Markdown (18 tareas)

**Objetivo:** Migrar el blog a markdown con prerendering. Crear infraestructura de contenido y enrutar slugs.

### T0021 — Crear directorio `content/blog/` y archivo `.gitkeep`
- **Fase:** 1+2A
- **Archivos:** `content/blog/.gitkeep` (nuevo)
- **Acción:** `mkdir -p content/blog && touch content/blog/.gitkeep`. Documentar convención de naming (kebab-case, sin acentos).
- **Criterio de aceptación:**
  - [ ] `ls content/blog/` existe
  - [ ] `.gitkeep` presente
- **Agente:** @implementer
- **Dependencias:** T0020
- **Paralelizable con:** T0022, T0023
- **Estado del proyecto:** buildeable.

### T0022 — Crear `src/app/content/blog.utils.ts` con helpers
- **Fase:** 1+2A
- **Archivos:** `src/app/content/blog.utils.ts` (nuevo)
- **Acción:** Mover de `src/app/blog/blog.model.ts` las funciones puras: `slugFromTitle`, `computeReadTime`, `isRecentlyPublished`. Exportar también `RECENT_POST_DAYS`. Eliminar la dependencia de `BlogCategory` (queda en `blog.model.ts`).
- **Criterio de aceptación:**
  - [ ] `blog.utils.ts` exporta las 3 funciones + `RECENT_POST_DAYS`
  - [ ] `ng build` pasa
- **Agente:** @implementer
- **Dependencias:** T0021
- **Paralelizable con:** T0023
- **Estado del proyecto:** buildeable.

### T0023 — Crear `src/app/content/blog.model.ts` con tipos
- **Fase:** 1+2A
- **Archivos:** `src/app/content/blog.model.ts` (nuevo)
- **Acción:** Mover de `src/app/blog/blog.model.ts` los tipos: `BlogCategory`, `BlogPost` (con campo `slug` y `status` opcional: `'draft' | 'published'`), `BlogCategoryBlock`. Agregar tipo `BlogPostFrontmatter`.
- **Criterio de aceptación:**
  - [ ] `blog.model.ts` (nuevo) exporta los tipos
  - [ ] `ng build` pasa
  - [ ] `BlogPost` ahora tiene `slug: string` y `status?: 'draft' | 'published'`
- **Agente:** @implementer
- **Dependencias:** T0021
- **Paralelizable con:** T0022
- **Estado del proyecto:** buildeable.

### T0024 — Migrar batch 1: posts 1-5 a markdown
- **Fase:** 1+2A
- **Archivos:** 5 archivos `.md` nuevos en `content/blog/`
- **Acción:** Convertir los primeros 5 posts de `blog.data.ts` a archivos `.md` con frontmatter YAML. Cada archivo: frontmatter (`title`, `excerpt`, `image`, `categories` array, `publishedAt`, `featured`, `slug`, `status: 'published'`) + body en markdown (unir `content[]` en párrafos con doble newline). Nombre de archivo = `slug`.
- **Criterio de aceptación:**
  - [ ] 5 archivos `.md` en `content/blog/`
  - [ ] Cada uno tiene frontmatter YAML válido
  - [ ] Cada uno tiene el slug correcto como nombre de archivo
  - [ ] `status: 'published'` en el frontmatter
- **Agente:** @implementer · 🔒 GATE @reviewer (estructura frontmatter)
- **Dependencias:** T0022, T0023
- **Paralelizable con:** T0025, T0026
- **Estado del proyecto:** buildeable.

### T0025 — Migrar batch 2: posts 6-10 a markdown
- **Fase:** 1+2A
- **Archivos:** 5 archivos `.md` nuevos en `content/blog/`
- **Acción:** Idem T0024 para posts 6-10.
- **Criterio de aceptación:**
  - [ ] 5 archivos `.md` adicionales (10 totales)
  - [ ] Mismos criterios que T0024
- **Agente:** @implementer · 🔒 GATE @reviewer
- **Dependencias:** T0022, T0023
- **Paralelizable con:** T0024, T0026
- **Estado del proyecto:** buildeable.

### T0026 — Migrar batch 3: posts 11-15 a markdown
- **Fase:** 1+2A
- **Archivos:** 5 archivos `.md` nuevos en `content/blog/`
- **Acción:** Idem T0024 para posts 11-15.
- **Criterio de aceptación:**
  - [ ] 5 archivos `.md` adicionales (15 totales)
  - [ ] Mismos criterios que T0024
- **Agente:** @implementer · 🔒 GATE @reviewer
- **Dependencias:** T0022, T0023
- **Paralelizable con:** T0024, T0025
- **Estado del proyecto:** buildeable.

### T0027 — Crear skeleton de `BlogContentService`
- **Fase:** 1+2A
- **Archivos:** `src/app/content/blog-content.service.ts` (nuevo)
- **Acción:** Crear el servicio standalone con: `@Injectable({ providedIn: 'root' })`, inyección de `PLATFORM_ID` para SSR safety, y estructura de `signal<BlogPost[]>([])`. **Por ahora** los métodos retornan vacío — se completan en T0028 y T0029.
- **Criterio de aceptación:**
  - [ ] Archivo `blog-content.service.ts` existe
  - [ ] `ng build` pasa
- **Agente:** @implementer
- **Dependencias:** T0023
- **Paralelizable con:** T0030
- **Estado del proyecto:** buildeable.

### T0028 — Implementar `posts()` y `categories()` en `BlogContentService`
- **Fase:** 1+2A
- **Archivos:** `src/app/content/blog-content.service.ts`
- **Acción:** 1) Cargar todos los `.md` desde `content/blog/` (vía import.meta.glob o fetch desde assets). 2) Parsear frontmatter con `gray-matter` o parser custom simple. 3) Exponer signals: `posts = signal<BlogPost[]>([])` y `categories = computed(() => deriveCategories(this.posts()))`. 4) Filtrar por `status === 'published'` por defecto.
- **Criterio de aceptación:**
  - [ ] El servicio retorna 15 posts en `posts()`
  - [ ] `categories()` retorna las categorías únicas de los posts
  - [ ] Funciona en browser y en SSR/prerender
  - [ ] `ng build` pasa
- **Agente:** @implementer
- **Dependencias:** T0027
- **Paralelizable con:** T0029
- **Estado del proyecto:** buildeable.

### T0029 — Implementar `getPost(slug)` y `getBlogSlugs()` en `BlogContentService`
- **Fase:** 1+2A
- **Archivos:** `src/app/content/blog-content.service.ts`
- **Acción:** 1) `getPost(slug)` retorna el `BlogPost` correspondiente o `null`. 2) `getBlogSlugs()` retorna `string[]` con todos los slugs de posts publicados, usado por el prerender.
- **Criterio de aceptación:**
  - [ ] `getPost('como-entender-tu-ciclo-menstrual')` retorna el post correcto
  - [ ] `getBlogSlugs()` retorna array de 15 slugs
  - [ ] `ng build` pasa
- **Agente:** @implementer
- **Dependencias:** T0028
- **Paralelizable con:** —
- **Estado del proyecto:** buildeable.

### T0030 — Configurar `angular.json` assets para `content/blog/**/*.md`
- **Fase:** 1+2A
- **Archivos:** `angular.json`
- **Acción:** Agregar `content/blog/**/*.md` al array `assets` para que los archivos markdown estén disponibles como recursos estáticos en `dist/.../browser/content/blog/`.
- **Criterio de aceptación:**
  - [ ] `ng build` copia los `.md` a `dist/.../browser/content/blog/`
  - [ ] `ls dist/.../browser/content/blog/*.md | wc -l` = 15
- **Agente:** @implementer
- **Dependencias:** T0024, T0025, T0026
- **Paralelizable con:** T0031
- **Estado del proyecto:** buildeable.

### T0031 — Configurar rutas de prerender con `getBlogSlugs()`
- **Fase:** 1+2A
- **Archivos:** `src/app/app.routes.server.ts`
- **Acción:** Reemplazar la entrada catch-all `**` con rutas explícitas: `/` (Prerender), `/blog` (Prerender), y por cada slug de `getBlogSlugs()` una entrada `blog/:slug` (Prerender).
- **Criterio de aceptación:**
  - [ ] `app.routes.server.ts` tiene 1 + 1 + 15 = 17 entradas
  - [ ] `ng build` genera 17 archivos HTML en `dist/.../browser/`
- **Agente:** @implementer
- **Dependencias:** T0029
- **Paralelizable con:** T0032
- **Estado del proyecto:** buildeable.

### T0032 — Crear blog resolver para ruta `blog/:slug`
- **Fase:** 1+2A
- **Archivos:** `src/app/app.routes.ts` (o nuevo `src/app/blog/blog.resolver.ts`)
- **Acción:** Crear resolver Angular (`Resolve<BlogPost | null>`) que lea `:slug` de `ActivatedRouteSnapshot`, llame a `BlogContentService.getPost(slug)`, y retorne el post. Si retorna `null`, redirigir a `/blog` (o 404). Registrar el resolver en `app.routes.ts` para la ruta `blog/:slug`.
- **Criterio de aceptación:**
  - [ ] `app.routes.ts` tiene el resolver registrado
  - [ ] Navegar a `/blog/como-entender-tu-ciclo-menstrual` carga el post correcto
  - [ ] Navegar a `/blog/slug-inexistente` redirige a `/blog`
  - [ ] `ng build` pasa
- **Agente:** @implementer
- **Dependencias:** T0029
- **Paralelizable con:** T0031
- **Estado del proyecto:** buildeable.

### T0033 — Registrar `MarkdownModule` en `app.config.ts`
- **Fase:** 1+2A
- **Archivos:** `src/app/app.config.ts`
- **Acción:** Agregar `provideMarkdown()` al array de providers. Importar de `ngx-markdown`. Verificar que las peer deps de `marked` están OK.
- **Criterio de aceptación:**
  - [ ] `app.config.ts` importa y llama `provideMarkdown()`
  - [ ] `ng build` pasa
- **Agente:** @implementer
- **Dependencias:** T0008
- **Paralelizable con:** T0034
- **Estado del proyecto:** buildeable.

### T0034 — Actualizar `BlogDetailComponent` para usar resolver y `ngx-markdown`
- **Fase:** 1+2A
- **Archivos:** `src/app/blog/blog-detail.component.ts`, `src/app/blog/blog-detail.component.html`
- **Acción:** 1) Inyectar `ActivatedRoute` (vía `inject()`) y leer `route.data['post']` del resolver. 2) Convertir `post` a `signal()`. 3) En el template, reemplazar la renderización manual de párrafos por `<markdown [data]="post().content"></markdown>`. 4) Mantener la lógica de cookie "leído" intacta.
- **Criterio de aceptación:**
  - [ ] `BlogDetailComponent` usa el resolver
  - [ ] El template renderiza markdown con `<markdown>`
  - [ ] La cookie "leído" sigue funcionando
  - [ ] `ng build` pasa
- **Agente:** @implementer
- **Dependencias:** T0032, T0033
- **Paralelizable con:** T0035
- **Estado del proyecto:** buildeable.

### T0035 — Actualizar `BlogComponent` para usar `BlogContentService`
- **Fase:** 1+2A
- **Archivos:** `src/app/blog/blog.component.ts`, `src/app/blog/blog.component.html`
- **Acción:** 1) Inyectar `BlogContentService` con `inject()`. 2) Reemplazar imports de `BLOG_POSTS` y `BLOG_CATEGORIES` por signals del servicio. 3) Convertir `posts` a `signal`/`computed` según la lógica actual. 4) Verificar que el filtrado por categoría y los carruseles siguen funcionando.
- **Criterio de aceptación:**
  - [ ] `BlogComponent` usa `BlogContentService`
  - [ ] `/blog` lista 15 posts
  - [ ] Categorías filtran correctamente
  - [ ] `ng build` pasa
- **Agente:** @implementer
- **Dependencias:** T0028
- **Paralelizable con:** T0034
- **Estado del proyecto:** buildeable.

### T0036 — Eliminar `blog.data.ts` y `blog.model.ts` (versión vieja)
- **Fase:** 1+2A
- **Archivos:** `src/app/blog/blog.data.ts`, `src/app/blog/blog.model.ts`
- **Acción:** Eliminar los archivos viejos. Confirmar que `ng build` no tiene imports rotos. Confirmar que el contenido de los 15 posts está totalmente migrado a `.md`.
- **Criterio de aceptación:**
  - [ ] `ls src/app/blog/blog.data.ts src/app/blog/blog.model.ts 2>/dev/null` retorna vacío
  - [ ] `grep -r "blog.data" src/` retorna cero coincidencias
  - [ ] `grep -r "blog.model" src/` retorna cero coincidencias
  - [ ] `ng build` pasa
- **Agente:** @implementer
- **Dependencias:** T0024, T0025, T0026, T0034, T0035
- **Paralelizable con:** —
- **Estado del proyecto:** buildeable.

### T0037 — Verificar build genera HTML prerenderizado para todas las rutas
- **Fase:** 1+2A
- **Archivos:** (verificación)
- **Acción:** Ejecutar `ng build`. Inspeccionar `dist/.../browser/`. Confirmar: 1) `index.html`. 2) `blog/index.html`. 3) `blog/<slug>/index.html` para cada uno de los 15 slugs. 4) Cada HTML contiene contenido (no es un shell vacío).
- **Criterio de aceptación:**
  - [ ] `find dist/.../browser -name "index.html" | wc -l` = 17
  - [ ] `grep -c "<article\|<h1\|<h2" dist/.../browser/blog/como-entender-tu-ciclo-menstrual/index.html` > 0
  - [ ] No hay errores de SSR/prerender en consola
- **Agente:** @implementer
- **Dependencias:** T0030, T0031, T0036
- **Paralelizable con:** —
- **Estado del proyecto:** buildeable.

### T0038 — 🔒 GATE @tester fin de Fase 1+2A
- **Fase:** 1+2A
- **Archivos:** (verificación)
- **Acción:** Validar criterios completos de fin de Fase 1+2A.
- **Criterio de aceptación:**
  - [ ] `ng build` pasa
  - [ ] `find dist/.../browser -name "index.html" | wc -l` ≥ 17
  - [ ] `grep -r "blog.data" src/` retorna vacío
  - [ ] `grep -r "@angular/forms\|@angular/animations" src/` retorna vacío
  - [ ] `/blog` lista 15 posts
  - [ ] `/blog/como-entender-tu-ciclo-menstrual` renderiza markdown con estilos
  - [ ] Markdown tiene frontmatter válido (verificar con un test rápido)
  - [ ] Cada `BlogPost` tiene `slug` y `status`
- **Agente:** @tester
- **Dependencias:** T0021-T0037
- **Paralelizable con:** —
- **Estado del proyecto:** buildeable.

---

## Fase 1+2B — Migración por Componente (Signals + Tailwind, 18 tareas)

**Objetivo:** Migrar cada componente a Signals + Tailwind en una sola pasada. Orden leaf → root. `NgOptimizedImage` se cablea en cada componente que tenga imágenes.

### T0039 — Migrar `FooterComponent` a Tailwind + eliminación de `.scss`
- **Fase:** 1+2B
- **Archivos:** `src/app/shared/footer/footer.component.ts`, `footer.component.html`, `footer.component.scss` (eliminar)
- **Acción:** 1) Reemplazar todas las clases SCSS en el template con clases Tailwind usando la paleta nueva (fondo `bg-malva`, texto `text-crema`). 2) Eliminar `footer.component.scss` y la referencia en `styleUrls`. 3) Si tiene `OnInit` u otros hooks innecesarios, simplificar a `inject()`. 4) Si tiene imágenes, migrar a `<img ngSrc>` con `width`, `height`, `alt`.
- **Criterio de aceptación:**
  - [ ] Footer renderiza con colores nuevos
  - [ ] `ls src/app/shared/footer/*.scss 2>/dev/null` retorna vacío
  - [ ] `ng build` pasa
  - [ ] **Comando "cero rosa" retorna cero coincidencias en este componente**
- **Agente:** @implementer
- **Dependencias:** T0038
- **Paralelizable con:** T0040, T0041
- **Estado del proyecto:** buildeable.

### T0040 — Migrar `TopbarComponent` TS: signals
- **Fase:** 1+2B
- **Archivos:** `src/app/shared/topbar/topbar.component.ts`
- **Acción:** 1) Convertir propiedades a signals: `isMenuOpen = signal(false)`, `activeSection = signal<string>('inicio')`, `showFab = signal(false)`. 2) Reemplazar `@HostListener('window:scroll')` con `afterNextRender(() => { fromEvent(window, 'scroll').pipe(takeUntilDestroyed()).subscribe(...) })` o mantener `@HostListener` actualizando signals. 3) Si usa `@Input`/`@Output`, migrar a `input()`/`output()`. 4) Inyectar dependencias con `inject()`.
- **Criterio de aceptación:**
  - [ ] `isMenuOpen`, `activeSection`, `showFab` son signals
  - [ ] Compila con TypeScript strict
  - [ ] `ng build` pasa
  - [ ] Topbar funciona en navegador (scroll spy, menú, FAB)
- **Agente:** @implementer
- **Dependencias:** T0038
- **Paralelizable con:** T0039
- **Estado del proyecto:** buildeable.

### T0041 — Migrar `TopbarComponent` template a Tailwind + eliminación de `.scss`
- **Fase:** 1+2B
- **Archivos:** `src/app/shared/topbar/topbar.component.html`, `topbar.component.scss` (eliminar)
- **Acción:** 1) Reemplazar todas las clases SCSS con Tailwind. 2) Aplicar paleta nueva: links activos `text-malva`, texto `text-tierra`, fondo `bg-crema`, hover `text-salvia`. 3) Si tiene logo, migrar a `<img ngSrc>`. 4) Eliminar `.scss` y `styleUrls`.
- **Criterio de aceptación:**
  - [ ] Topbar renderiza con colores nuevos
  - [ ] No hay `.scss` residual
  - [ ] `ng build` pasa
  - [ ] **Comando "cero rosa" cero coincidencias en este componente**
- **Agente:** @implementer
- **Dependencias:** T0040
- **Paralelizable con:** —
- **Estado del proyecto:** buildeable.

### T0042 — Migrar `BlogDetailComponent` TS: signal + integración resolver
- **Fase:** 1+2B
- **Archivos:** `src/app/blog/blog-detail.component.ts`
- **Acción:** 1) Inyectar `ActivatedRoute` con `inject()`. 2) Convertir `post` a `signal<BlogPost | null>(null)`. 3) Inicializar desde `route.data['post']` o usando `effect()` que escuche cambios de `:slug`. 4) Mantener la lógica de cookie.
- **Criterio de aceptación:**
  - [ ] `post` es `signal<BlogPost | null>(null)`
  - [ ] Inicializa desde el resolver
  - [ ] `ng build` pasa
  - [ ] Funciona la navegación entre posts
- **Agente:** @implementer
- **Dependencias:** T0034
- **Paralelizable con:** T0043, T0045
- **Estado del proyecto:** buildeable.

### T0043 — Migrar `BlogDetailComponent` template a Tailwind + NgOptimizedImage
- **Fase:** 1+2B
- **Archivos:** `src/app/blog/blog-detail.component.html`, `blog-detail.component.scss` (eliminar)
- **Acción:** 1) Reemplazar SCSS con Tailwind. 2) Migrar `<img>` de la imagen del post a `<img ngSrc>` con `width`, `height`, `alt`, `sizes`. 3) Marcar como `priority` si es la LCP de la página (verificar con DevTools en `http://localhost:4200/blog/<slug>`). 4) Aplicar paleta nueva. 5) Eliminar `.scss` y `styleUrls`.
- **Criterio de aceptación:**
  - [ ] Template usa solo Tailwind
  - [ ] Imagen del post usa `<img ngSrc>` con todas las props
  - [ ] No hay `.scss` residual
  - [ ] `ng build` pasa
  - [ ] **Comando "cero rosa" cero coincidencias**
  - [ ] CLS < 0.1 verificable en DevTools
- **Agente:** @implementer
- **Dependencias:** T0042
- **Paralelizable con:** T0045
- **Estado del proyecto:** buildeable.

### T0044 — Migrar `BlogComponent` TS: signals + computed
- **Fase:** 1+2B
- **Archivos:** `src/app/blog/blog.component.ts`
- **Acción:** 1) Convertir `posts` a `signal<BlogPost[]>([])`, `recommended` a `computed(...)`, `categoryViews` a `computed(...)`, `railState` a `signal<Record<string, number>>({})`. 2) Inyectar `BlogContentService` con `inject()`. 3) Usar `effect()` si necesita reaccionar a cambios del servicio.
- **Criterio de aceptación:**
  - [ ] Todas las propiedades reactivas son signals o computed
  - [ ] Inyección usa `inject()`
  - [ ] `ng build` pasa
  - [ ] Carruseles y filtros funcionan en navegador
- **Agente:** @implementer
- **Dependencias:** T0035
- **Paralelizable con:** T0045
- **Estado del proyecto:** buildeable.

### T0045 — Migrar `BlogComponent` template a Tailwind + NgOptimizedImage
- **Fase:** 1+2B
- **Archivos:** `src/app/blog/blog.component.html`, `blog.component.scss` (eliminar)
- **Acción:** 1) Reemplazar SCSS con Tailwind. 2) Migrar TODAS las `<img>` de cards de posts a `<img ngSrc>` con `width`, `height`, `alt`, `sizes`. 3) Aplicar paleta nueva. 4) Eliminar `.scss` y `styleUrls`.
- **Criterio de aceptación:**
  - [ ] Template usa solo Tailwind
  - [ ] Todas las imágenes usan `<img ngSrc>`
  - [ ] No hay `.scss` residual
  - [ ] `ng build` pasa
  - [ ] **Comando "cero rosa" cero coincidencias**
  - [ ] Lighthouse no reporta imágenes sin dimensiones
- **Agente:** @implementer
- **Dependencias:** T0044
- **Paralelizable con:** —
- **Estado del proyecto:** buildeable.

### T0046 — Migrar `HomeComponent` TS: signals
- **Fase:** 1+2B
- **Archivos:** `src/app/home/home.component.ts`
- **Acción:** 1) Convertir `currentSlide` a `signal(0)`, `whoLinesVisible` a `signal(false)`, `copyStatus` a `signal<string | null>(null)`, `loopedPackages` a `computed(...)`. 2) Mantener `IntersectionObserver` por ahora (será reemplazado en Fase 3). 3) Inyectar dependencias con `inject()`. 4) Quitar cualquier referencia residual a `@angular/animations`.
- **Criterio de aceptación:**
  - [ ] Todas las propiedades reactivas son signals o computed
  - [ ] `ng build` pasa sin warnings de animaciones
  - [ ] Carousel funciona (sin animación visual aún)
- **Agente:** @implementer
- **Dependencias:** T0038
- **Paralelizable con:** T0044, T0047
- **Estado del proyecto:** buildeable.

### T0047 — Migrar `HomeComponent` hero section a Tailwind + NgOptimizedImage LCP
- **Fase:** 1+2B
- **Archivos:** `src/app/home/home.component.html`, `home.component.scss`
- **Acción:** 1) Reemplazar la sección hero del SCSS con clases Tailwind en el template. 2) Migrar `<img>` del hero (slide activo) a `<img ngSrc>` con `width`, `height`, `alt`, `sizes` y `priority` (es la LCP). 3) Aplicar paleta nueva (overlay, texto). 4) No eliminar `home.component.scss` todavía (otras secciones pendientes).
- **Criterio de aceptación:**
  - [ ] Hero usa Tailwind
  - [ ] Imagen LCP tiene `priority`
  - [ ] `ng build` pasa
  - [ ] **Comando "cero rosa" cero coincidencias en hero**
- **Agente:** @implementer
- **Dependencias:** T0046
- **Paralelizable con:** T0048
- **Estado del proyecto:** buildeable.

### T0048 — Migrar `HomeComponent` "Quién soy" section a Tailwind
- **Fase:** 1+2B
- **Archivos:** `src/app/home/home.component.html`, `home.component.scss`
- **Acción:** 1) Reemplazar la sección "Quién soy" del SCSS con clases Tailwind. 2) Migrar imágenes asociadas a `<img ngSrc>` con `width`, `height`, `alt`, `sizes`. 3) Aplicar paleta nueva.
- **Criterio de aceptación:**
  - [ ] Sección "Quién soy" usa Tailwind
  - [ ] Imágenes tienen NgOptimizedImage
  - [ ] `ng build` pasa
  - [ ] **Comando "cero rosa" cero coincidencias**
- **Agente:** @implementer
- **Dependencias:** T0046
- **Paralelizable con:** T0047, T0049
- **Estado del proyecto:** buildeable.

### T0049 — Migrar `HomeComponent` services cards a Tailwind
- **Fase:** 1+2B
- **Archivos:** `src/app/home/home.component.html`, `home.component.scss`
- **Acción:** 1) Reemplazar SCSS de la sección de servicios con Tailwind. 2) Migrar imágenes de íconos/ilustraciones a `<img ngSrc>`. 3) Aplicar paleta nueva.
- **Criterio de aceptación:**
  - [ ] Sección services usa Tailwind
  - [ ] Imágenes con NgOptimizedImage
  - [ ] `ng build` pasa
  - [ ] **Comando "cero rosa" cero coincidencias**
- **Agente:** @implementer
- **Dependencias:** T0046
- **Paralelizable con:** T0048, T0050
- **Estado del proyecto:** buildeable.

### T0050 — Migrar `HomeComponent` packages carousel a Tailwind
- **Fase:** 1+2B
- **Archivos:** `src/app/home/home.component.html`, `home.component.scss`
- **Acción:** 1) Reemplazar SCSS del carrusel de paquetes con Tailwind. 2) Migrar imágenes a `<img ngSrc>`. 3) Aplicar paleta nueva.
- **Criterio de aceptación:**
  - [ ] Sección packages usa Tailwind
  - [ ] Imágenes con NgOptimizedImage
  - [ ] `ng build` pasa
  - [ ] **Comando "cero rosa" cero coincidencias**
- **Agente:** @implementer
- **Dependencias:** T0046
- **Paralelizable con:** T0049, T0051
- **Estado del proyecto:** buildeable.

### T0051 — Migrar `HomeComponent` testimonials a Tailwind
- **Fase:** 1+2B
- **Archivos:** `src/app/home/home.component.html`, `home.component.scss`
- **Acción:** 1) Reemplazar SCSS de testimonials con Tailwind. 2) Migrar imágenes a `<img ngSrc>`. 3) Aplicar paleta nueva.
- **Criterio de aceptación:**
  - [ ] Sección testimonials usa Tailwind
  - [ ] Imágenes con NgOptimizedImage
  - [ ] `ng build` pasa
  - [ ] **Comando "cero rosa" cero coincidencias**
- **Agente:** @implementer
- **Dependencias:** T0046
- **Paralelizable con:** T0050, T0052
- **Estado del proyecto:** buildeable.

### T0052 — Migrar `HomeComponent` contact section a Tailwind
- **Fase:** 1+2B
- **Archivos:** `src/app/home/home.component.html`, `home.component.scss`
- **Acción:** 1) Reemplazar SCSS de la sección de contacto con Tailwind. 2) Migrar imágenes a `<img ngSrc>`. 3) Aplicar paleta nueva.
- **Criterio de aceptación:**
  - [ ] Sección contact usa Tailwind
  - [ ] Imágenes con NgOptimizedImage
  - [ ] `ng build` pasa
  - [ ] **Comando "cero rosa" cero coincidencias**
- **Agente:** @implementer
- **Dependencias:** T0046
- **Paralelizable con:** T0051
- **Estado del proyecto:** buildeable.

### T0053 — Eliminar `home.component.scss` y verificar build
- **Fase:** 1+2B
- **Archivos:** `src/app/home/home.component.scss` (eliminar)
- **Acción:** 1) Confirmar que `home.component.ts` no tiene `styleUrls` con el `.scss`. 2) Eliminar el archivo. 3) `ng build` debe pasar.
- **Criterio de aceptación:**
  - [ ] `ls src/app/home/*.scss 2>/dev/null` retorna vacío
  - [ ] `ng build` pasa
  - [ ] Home renderiza correctamente con todas las secciones
- **Agente:** @implementer
- **Dependencias:** T0047, T0048, T0049, T0050, T0051, T0052
- **Paralelizable con:** T0054
- **Estado del proyecto:** buildeable.

### T0054 — Limpiar `styles.scss` global y configurar `IMAGE_CONFIG`
- **Fase:** 1+2B
- **Archivos:** `src/styles.scss`, `src/app/app.config.ts`
- **Acción:** 1) En `styles.scss`, mantener solo: imports de fonts con `font-display: swap` (migrar de Google Fonts a `@font-face` si aplica), y resets globales que Tailwind no cubre. Eliminar cualquier referencia a la paleta vieja. 2) En `app.config.ts`, agregar provider `provideImageConfig` (Angular 17+) o `IMAGE_CONFIG` con breakpoints responsive (`sizes`). 3) Verificar que `provideZoneChangeDetection` sigue presente y que Zone.js está en polyfills.
- **Criterio de aceptación:**
  - [ ] `styles.scss` no contiene colores rosa/fucsia
  - [ ] `app.config.ts` tiene `provideZoneChangeDetection` + provider de image config
  - [ ] `ng build` pasa
  - [ ] **Comando "cero rosa" retorna cero coincidencias en `styles.scss`**
- **Agente:** @implementer
- **Dependencias:** T0053
- **Paralelizable con:** T0055
- **Estado del proyecto:** buildeable.

### T0055 — Eliminar archivos `.jpg`/`.JPEG` originales de `public/`
- **Fase:** 1+2B
- **Archivos:** `public/**/*.jpg`, `public/**/*.jpeg`, `public/**/*.JPG`
- **Acción:** Confirmar que TODOS los componentes referencian versiones `.webp` o `.avif`. Confirmar que no hay `src` apuntando a `.jpg` en templates. Solo entonces eliminar los originales.
- **Criterio de aceptación:**
  - [ ] `find public -name "*.jpg" -o -name "*.jpeg" -o -name "*.JPG" 2>/dev/null` retorna vacío
  - [ ] `grep -rE "\.jpg|\.jpeg" src/ --include="*.html" --include="*.ts"` retorna solo `.webp` o `.avif` (no originales)
  - [ ] `ng build` pasa
  - [ ] Todas las imágenes se ven en el sitio
- **Agente:** @implementer
- **Dependencias:** T0043, T0045, T0047, T0048, T0049, T0050, T0051, T0052
- **Paralelizable con:** —
- **Estado del proyecto:** buildeable.

### T0056 — 🔒 GATE @tester + @reviewer fin de Fase 1+2B
- **Fase:** 1+2B
- **Archivos:** (verificación)
- **Acción:** Validación completa de fin de Fase 1+2B.
- **Criterio de aceptación:**
  - [ ] `ng build` pasa
  - [ ] **Comando "cero rosa" retorna CERO coincidencias**
  - [ ] `find src -name "*.scss" 2>/dev/null` retorna solo `styles.scss` (no de componentes)
  - [ ] No hay imports de `@angular/animations` ni `@angular/forms`
  - [ ] Blog lista 15 posts desde markdown
  - [ ] Blog detail renderiza markdown con estilos
  - [ ] Todos los componentes usan `signal()`/`computed()`/`inject()`
  - [ ] Zone.js sigue activo como CD (`provideZoneChangeDetection` en `app.config.ts`)
  - [ ] Todas las imágenes usan `<img ngSrc>` con `width`/`height`/`alt`
  - [ ] Hero image tiene `priority`
  - [ ] Contraste WCAG AA verificado con herramienta externa (@reviewer)
  - [ ] Sin estilos rotos en mobile (320px, 768px, 1024px) (@reviewer)
  - [ ] LCP < 2.5s y CLS < 0.1 en Lighthouse sobre deploy preview (@reviewer)
- **Agente:** @tester + @reviewer
- **Dependencias:** T0039-T0055
- **Paralelizable con:** —
- **Estado del proyecto:** buildeable.

---

## Fase 3 — GSAP + ScrollTrigger + Lottie (13 tareas)

**Objetivo:** Reemplazar animaciones CSS/Angular con GSAP + ScrollTrigger. Integrar Lottie en hero. Mantener guards SSR.

### T0057 — Crear skeleton de `GsapService`
- **Fase:** 3
- **Archivos:** `src/app/shared/animations/gsap.service.ts` (nuevo)
- **Acción:** Crear `@Injectable({ providedIn: 'root' })` con: 1) Inyección de `PLATFORM_ID` y `DestroyRef`. 2) Método `init()` que verifica `isPlatformBrowser(platformId)` y registra `gsap.registerPlugin(ScrollTrigger)`. 3) Método `createTimeline()` y `createScrollTrigger()` que wrappean GSAP. 4) Cleanup de triggers en `destroy()`.
- **Criterio de aceptación:**
  - [ ] `gsap.service.ts` existe
  - [ ] `ng build` pasa
  - [ ] En SSR no registra plugins
- **Agente:** @implementer
- **Dependencias:** T0056
- **Paralelizable con:** T0058, T0059
- **Estado del proyecto:** buildeable.

### T0058 — Inicializar GSAP en `afterNextRender` con cleanup `DestroyRef`
- **Fase:** 3
- **Archivos:** `src/app/shared/animations/gsap.service.ts`
- **Acción:** 1) Agregar constructor que llame a `afterNextRender(() => this.init())`. 2) Registrar cleanup en `DestroyRef.onDestroy(() => this.killAll())`. 3) Método `killAll()` que limpia todos los triggers de ScrollTrigger.
- **Criterio de aceptación:**
  - [ ] `gsap` se inicializa solo en browser
  - [ ] `ScrollTrigger.getAll()` retorna vacío tras `ngOnDestroy`
  - [ ] `ng build` pasa
- **Agente:** @implementer
- **Dependencias:** T0057
- **Paralelizable con:** T0059
- **Estado del proyecto:** buildeable.

### T0059 — Crear `scroll-animations.ts` con 4 helpers
- **Fase:** 3
- **Archivos:** `src/app/shared/animations/scroll-animations.ts` (nuevo)
- **Acción:** Crear funciones puras: 1) `fadeIn(element, options)`. 2) `slideUp(element, options)`. 3) `staggerReveal(elements, options)`. 4) `parallax(element, options)`. Cada una retorna un `gsap.core.Animation` o `ScrollTrigger`. Usar tipos de GSAP.
- **Criterio de aceptación:**
  - [ ] Archivo `scroll-animations.ts` existe con 4 funciones exportadas
  - [ ] `ng build` pasa
  - [ ] Las funciones se pueden importar y tipar correctamente
- **Agente:** @implementer
- **Dependencias:** T0057
- **Paralelizable con:** —
- **Estado del proyecto:** buildeable.

### T0060 — Implementar fade entre slides del hero con GSAP timeline
- **Fase:** 3
- **Archivos:** `src/app/home/home.component.ts`
- **Acción:** 1) En `HomeComponent`, inyectar `GsapService`. 2) En `afterNextRender`, crear un `gsap.timeline({ repeat: -1, defaults: { duration: 1, ease: 'power2.inOut' } })` con autoplay cada 8s que hace crossfade entre slides. 3) Reemplazar la lógica actual de cambio de slide (probablemente `setInterval` o evento). 4) Cleanup al destruir.
- **Criterio de aceptación:**
  - [ ] El carousel transiciona con GSAP en navegador
  - [ ] `ng build` pasa
  - [ ] No hay errores de hidratación SSR
- **Agente:** @implementer
- **Dependencias:** T0058
- **Paralelizable con:** T0061
- **Estado del proyecto:** buildeable.

### T0061 — Implementar entrada escalonada de texto en hero
- **Fase:** 3
- **Archivos:** `src/app/home/home.component.ts`, `src/app/home/home.component.html`
- **Acción:** 1) En `afterNextRender`, crear `gsap.from(elements, { y: 30, opacity: 0, duration: 0.8, stagger: 0.15, ease: 'power3.out' })` con los elementos del hero (eyebrow, h1, h2, lead, actions). 2) Respetar `prefers-reduced-motion: reduce` (si está activo, no animar). 3) Agregar clases identificadoras en el template si no existen.
- **Criterio de aceptación:**
  - [ ] Texto del hero entra escalonado
  - [ ] Con `prefers-reduced-motion: reduce`, no hay animación
  - [ ] `ng build` pasa
- **Agente:** @implementer
- **Dependencias:** T0058
- **Paralelizable con:** T0060
- **Estado del proyecto:** buildeable.

### T0062 — Reemplazar `IntersectionObserver` manual con `ScrollTrigger`
- **Fase:** 3
- **Archivos:** `src/app/home/home.component.ts`
- **Acción:** 1) Buscar la lógica actual de `IntersectionObserver` que setea `whoLinesVisible`. 2) Reemplazarla con `ScrollTrigger.create({ trigger: element, onEnter: () => this.whoLinesVisible.set(true), start: 'top 80%' })`. 3) Cleanup en `ngOnDestroy`.
- **Criterio de aceptación:**
  - [ ] No hay `IntersectionObserver` manual
  - [ ] `whoLinesVisible` se activa con scroll
  - [ ] `ng build` pasa
- **Agente:** @implementer
- **Dependencias:** T0058
- **Paralelizable con:** T0063
- **Estado del proyecto:** buildeable.

### T0063 — Implementar scroll reveal para "Quién soy" section
- **Fase:** 3
- **Archivos:** `src/app/home/home.component.ts`
- **Acción:** 1) Usar `staggerReveal()` de `scroll-animations.ts` para animar la entrada de las líneas de "Quién soy" cuando entran en viewport. 2) Trigger con `ScrollTrigger.batch` o `start: 'top 75%'`. 3) `prefers-reduced-motion` respetado.
- **Criterio de aceptación:**
  - [ ] Las líneas aparecen escalonadas al hacer scroll
  - [ ] `ng build` pasa
  - [ ] Animación desactivada con `prefers-reduced-motion`
- **Agente:** @implementer
- **Dependencias:** T0059
- **Paralelizable con:** T0062
- **Estado del proyecto:** buildeable.

### T0064 — Implementar scroll reveal para services, packages, testimonials, contact
- **Fase:** 3
- **Archivos:** `src/app/home/home.component.ts`
- **Acción:** 1) Usar `fadeIn()` o `slideUp()` de `scroll-animations.ts` para animar la entrada de cards/secciones. 2) Aplicar a cada sección con un trigger distinto. 3) `prefers-reduced-motion` respetado.
- **Criterio de aceptación:**
  - [ ] Las 4 secciones revelan al hacer scroll
  - [ ] No hay layout shift (CLS < 0.1)
  - [ ] `ng build` pasa
- **Agente:** @implementer
- **Dependencias:** T0059
- **Paralelizable con:** —
- **Estado del proyecto:** buildeable.

### T0065 — Crear `HeroLottieComponent` standalone
- **Fase:** 3
- **Archivos:** `src/app/shared/animations/hero-lottie.component.ts` (nuevo)
- **Acción:** Crear componente standalone que: 1) Importe `LottieComponent` de `@lottiefiles/ngx-lottie`. 2) Tenga `@Input() options: AnimationOptions` con el JSON de la animación. 3) Use `*ngIf="isBrowser"` o `afterNextRender` para no renderizar en SSR. 4) Estilo inline mínimo (tamaño contenedor).
- **Criterio de aceptación:**
  - [ ] Componente standalone existe
  - [ ] `ng build` pasa
  - [ ] No se renderiza en SSR (placeholder estático)
- **Agente:** @implementer
- **Dependencias:** T0056
- **Paralelizable con:** T0066
- **Estado del proyecto:** buildeable.

### T0066 — Registrar `LottieModule` en `app.config.ts`
- **Fase:** 3
- **Archivos:** `src/app/app.config.ts`
- **Acción:** Agregar `provideLottieOptions({ player: () => import('lottie-web') })` al array de providers. Esto configura el loader lazy del player Lottie.
- **Criterio de aceptación:**
  - [ ] `app.config.ts` tiene `provideLottieOptions`
  - [ ] `ng build` pasa
  - [ ] Lottie se carga solo cuando se necesita (chunks separados)
- **Agente:** @implementer
- **Dependencias:** T0056
- **Paralelizable con:** T0065
- **Estado del proyecto:** buildeable.

### T0067 — Integrar `HeroLottieComponent` en `home.component.html`
- **Fase:** 3
- **Archivos:** `src/app/home/home.component.html`
- **Acción:** 1) Importar `HeroLottieComponent` en `HomeComponent.imports`. 2) Insertar `<app-hero-lottie [options]="...">` en la sección hero, adyacente o reemplazando la imagen actual. 3) Definir el JSON de la animación en `HomeComponent` (referencia a un archivo `.json` en `public/animations/` o inline).
- **Criterio de aceptación:**
  - [ ] Lottie se renderiza en navegador
  - [ ] En SSR/prerender, se ve el placeholder
  - [ ] No hay errores de hidratación
  - [ ] `ng build` pasa
- **Agente:** @implementer
- **Dependencias:** T0065, T0066
- **Paralelizable con:** —
- **Estado del proyecto:** buildeable.

### T0068 — Eliminar `@keyframes` residuales de `styles.scss`
- **Fase:** 3
- **Archivos:** `src/styles.scss`
- **Acción:** Buscar y eliminar todos los `@keyframes` que GSAP haya reemplazado: `heroFadeUp`, `heroBgFloat`, `heroBgFadeA`, `heroBgFadeB`, y cualquier otro. Mantener solo `@keyframes` de terceros (Tailwind).
- **Criterio de aceptación:**
  - [ ] `grep -r "@keyframes" src/styles.scss` retorna cero coincidencias propias
  - [ ] `ng build` pasa
  - [ ] Animaciones GSAP funcionan
- **Agente:** @implementer
- **Dependencias:** T0060, T0061, T0062, T0063, T0064
- **Paralelizable con:** —
- **Estado del proyecto:** buildeable.

### T0069 — 🔒 GATE @tester + @reviewer fin de Fase 3
- **Fase:** 3
- **Archivos:** (verificación)
- **Acción:** Validación completa de fin de Fase 3.
- **Criterio de aceptación:**
  - [ ] `ng build` pasa
  - [ ] Hero carousel anima con GSAP
  - [ ] Secciones revelan al hacer scroll
  - [ ] Lottie se renderiza en browser
  - [ ] No hay errores de consola SSR
  - [ ] `grep -r "@keyframes" src/styles.scss` cero coincidencias
  - [ ] `grep -r "@angular/animations" src/` cero coincidencias
  - [ ] `prefers-reduced-motion: reduce` desactiva animaciones (@reviewer)
  - [ ] LCP < 2.5s en deploy preview (@reviewer)
  - [ ] No hay layout shift (CLS < 0.1) (@reviewer)
- **Agente:** @tester + @reviewer
- **Dependencias:** T0057-T0068
- **Paralelizable con:** —
- **Estado del proyecto:** buildeable.

---

## Fase 4 — SEO + 5 Posts Borradores (13 tareas)

**Objetivo:** Agregar 5 nuevos posts SEO (BORRADORES para revisión de Darla), meta tags, structured data, sitemap, robots.txt.

### T0070 — Crear borrador `plan-de-parto.md`
- **Fase:** 4
- **Archivos:** `content/blog/plan-de-parto.md` (nuevo)
- **Acción:** Redactar borrador SEO con: 1) Comentario HTML de revisión: `<!-- BORRADOR: requiere revisión y edición por Darla Karely Luje antes de publicar -->`. 2) Frontmatter: `title`, `excerpt`, `image`, `categories: ['embarazo-prenatal']`, `publishedAt`, `featured: false`, `slug: 'plan-de-parto'`, `status: 'draft'`. 3) Body: H1, secciones con H2/H3, párrafos informativos, keywords naturales, CTA, disclaimer médico. **NO validar precisión clínica** — eso lo hace Darla.
- **Criterio de aceptación:**
  - [ ] Archivo existe con frontmatter `status: 'draft'`
  - [ ] Comentario de borrador visible al inicio
  - [ ] Disclaimer médico presente
  - [ ] `featured: false`
- **Agente:** @implementer · 🔒 GATE @reviewer
- **Dependencias:** T0069
- **Paralelizable con:** T0071, T0072, T0073, T0074
- **Estado del proyecto:** buildeable.

### T0071 — Crear borrador `control-prenatal-domicilio-quito.md`
- **Fase:** 4
- **Archivos:** `content/blog/control-prenatal-domicilio-quito.md` (nuevo)
- **Acción:** Idem T0070 con `slug: 'control-prenatal-domicilio-quito'`, `categories: ['embarazo-prenatal']`.
- **Criterio de aceptación:** idem T0070
- **Agente:** @implementer · 🔒 GATE @reviewer
- **Dependencias:** T0069
- **Paralelizable con:** T0070, T0072, T0073, T0074
- **Estado del proyecto:** buildeable.

### T0072 — Crear borrador `senales-de-alarma-embarazo.md`
- **Fase:** 4
- **Archivos:** `content/blog/senales-de-alarma-embarazo.md` (nuevo)
- **Acción:** Idem T0070 con `slug: 'senales-de-alarma-embarazo'`, `categories: ['embarazo-prenatal']`.
- **Criterio de aceptación:** idem T0070
- **Agente:** @implementer · 🔒 GATE @reviewer
- **Dependencias:** T0069
- **Paralelizable con:** T0070, T0071, T0073, T0074
- **Estado del proyecto:** buildeable.

### T0073 — Crear borrador `lactancia-primeras-72-horas.md`
- **Fase:** 4
- **Archivos:** `content/blog/lactancia-primeras-72-horas.md` (nuevo)
- **Acción:** Idem T0070 con `slug: 'lactancia-primeras-72-horas'`, `categories: ['postparto-lactancia']`.
- **Criterio de aceptación:** idem T0070
- **Agente:** @implementer · 🔒 GATE @reviewer
- **Dependencias:** T0069
- **Paralelizable con:** T0070, T0071, T0072, T0074
- **Estado del proyecto:** buildeable.

### T0074 — Crear borrador `bolsa-de-maternidad.md`
- **Fase:** 4
- **Archivos:** `content/blog/bolsa-de-maternidad.md` (nuevo)
- **Acción:** Idem T0070 con `slug: 'bolsa-de-maternidad'`, `categories: ['embarazo-prenatal']`.
- **Criterio de aceptación:** idem T0070
- **Agente:** @implementer · 🔒 GATE @reviewer
- **Dependencias:** T0069
- **Paralelizable con:** T0070, T0071, T0072, T0073
- **Estado del proyecto:** buildeable.

### T0075 — Actualizar `BlogContentService` para filtrar drafts en listados
- **Fase:** 4
- **Archivos:** `src/app/content/blog-content.service.ts`
- **Acción:** Confirmar que `posts()` filtra por `status === 'published'`. Los drafts NO aparecen en `/blog` ni en `getBlogSlugs()`. **Decisión explícita:** los drafts Siguen siendo accesibles en prerender si se conoce el slug (para preview), pero el listado público los oculta. Documentar en el servicio.
- **Criterio de aceptación:**
  - [ ] `posts()` retorna solo 15 posts publicados
  - [ ] `getBlogSlugs()` retorna solo 15 slugs
  - [ ] Si Darla quiere previsualizar un draft, puede acceder directo a `/blog/<slug-draft>` (opcional: agregar query param `?preview=true`)
  - [ ] `ng build` pasa
- **Agente:** @implementer
- **Dependencias:** T0070, T0071, T0072, T0073, T0074
- **Paralelizable con:** T0076
- **Estado del proyecto:** buildeable.

### T0076 — Meta tags con Title/Meta services en home
- **Fase:** 4
- **Archivos:** `src/app/home/home.component.ts`
- **Acción:** 1) Inyectar `Title` y `Meta` con `inject()`. 2) En constructor o `ngOnInit`, setear `title.setTitle('Obs. Darla Karely Luje — Salud Sexual y Reproductiva en Quito')` y `meta.updateTag({ name: 'description', content: '...' })`. 3) Agregar OG tags específicos.
- **Criterio de aceptación:**
  - [ ] Home tiene `<title>` único
  - [ ] Home tiene `<meta name="description">` único
  - [ ] OG tags presentes en view source
  - [ ] `ng build` pasa
- **Agente:** @implementer
- **Dependencias:** T0069
- **Paralelizable con:** T0077, T0078
- **Estado del proyecto:** buildeable.

### T0077 — Meta tags en BlogComponent
- **Fase:** 4
- **Archivos:** `src/app/blog/blog.component.ts`
- **Acción:** Idem T0076 con `title: 'Blog — Salud de la Mujer con Obs. Darla Luje'`.
- **Criterio de aceptación:** idem T0076
- **Agente:** @implementer
- **Dependencias:** T0069
- **Paralelizable con:** T0076, T0078
- **Estado del proyecto:** buildeable.

### T0078 — Meta tags dinámicos en BlogDetailComponent
- **Fase:** 4
- **Archivos:** `src/app/blog/blog-detail.component.ts`
- **Acción:** 1) Usar `effect()` que escuche cambios en `post()` y actualice title + meta con el `title` y `excerpt` del post. 2) OG tags con la `image` del post.
- **Criterio de aceptación:**
  - [ ] Cada post tiene `<title>` y `<meta description>` únicos
  - [ ] Cambiar de un post a otro actualiza los meta tags
  - [ ] `ng build` pasa
- **Agente:** @implementer
- **Dependencias:** T0069
- **Paralelizable con:** T0076, T0077
- **Estado del proyecto:** buildeable.

### T0079 — JSON-LD `MedicalBusiness` en HomeComponent
- **Fase:** 4
- **Archivos:** `src/app/home/home.component.html`
- **Acción:** Insertar `<script type="application/ld+json">{...}</script>` con schema `MedicalBusiness` (name, image, url, telephone, address, medicalSpecialty, priceRange, openingHours). Datos hardcoded desde la información de la obstetra.
- **Criterio de aceptación:**
  - [ ] JSON-LD presente en home renderizado
  - [ ] Pasa validación en Google Rich Results Test
  - [ ] `ng build` pasa
- **Agente:** @implementer
- **Dependencias:** T0069
- **Paralelizable con:** T0080, T0081
- **Estado del proyecto:** buildeable.

### T0080 — JSON-LD `BlogPosting` en BlogDetailComponent
- **Fase:** 4
- **Archivos:** `src/app/blog/blog-detail.component.html`
- **Acción:** Insertar JSON-LD `BlogPosting` con `@context: 'https://schema.org'`, `@type: 'BlogPosting'`, headline, image, datePublished, author, publisher. Datos dinámicos desde el `post()` signal.
- **Criterio de aceptación:**
  - [ ] JSON-LD presente en cada blog detail
  - [ ] Pasa validación en Google Rich Results Test
  - [ ] `ng build` pasa
- **Agente:** @implementer
- **Dependencias:** T0069
- **Paralelizable con:** T0079, T0081
- **Estado del proyecto:** buildeable.

### T0081 — Script `generate-sitemap.ts` + postbuild + `robots.txt`
- **Fase:** 4
- **Archivos:** `scripts/generate-sitemap.ts` (nuevo), `package.json`, `public/robots.txt` (nuevo)
- **Acción:** 1) Crear `scripts/generate-sitemap.ts` que lea los `.md` publicados desde `content/blog/`, genere un `sitemap.xml` con todas las URLs (home, blog, blog/:slug) y lo escriba a `public/sitemap.xml` o `src/sitemap.xml`. 2) En `package.json`, agregar `"postbuild": "ts-node scripts/generate-sitemap.ts"` o equivalente. 3) Crear `public/robots.txt` con `User-agent: *`, `Allow: /`, `Sitemap: https://warmymunai.com/sitemap.xml`.
- **Criterio de aceptación:**
  - [ ] `npm run build` genera `dist/.../browser/sitemap.xml` con 17+ URLs
  - [ ] `dist/.../browser/robots.txt` existe
  - [ ] Sitemap no incluye drafts
  - [ ] `ng build` pasa
- **Agente:** @implementer
- **Dependencias:** T0075
- **Paralelizable con:** —
- **Estado del proyecto:** buildeable.

### T0082 — 🔒 GATE @tester + @reviewer fin de Fase 4 (handoff a Darla)
- **Fase:** 4
- **Archivos:** (verificación)
- **Acción:** Validación completa de fin de Fase 4.
- **Criterio de aceptación:**
  - [ ] `ng build` pasa
  - [ ] 15 posts publicados visibles en `/blog` (drafts ocultos)
  - [ ] 5 borradores en `content/blog/` con `status: 'draft'`
  - [ ] Cada página tiene `<title>` y `<meta description>` únicos
  - [ ] OG tags en home, blog list, blog detail
  - [ ] JSON-LD válido en home y blog detail (Google Rich Results Test)
  - [ ] `sitemap.xml` generado con 17+ URLs
  - [ ] `robots.txt` accesible
  - [ ] Los 5 borradores tienen disclaimer médico visible
  - [ ] Borradores marcados como `featured: false`
  - [ ] Cada borrador tiene el comentario HTML de revisión (@reviewer)
  - [ ] **Handoff a Darla Karely:** los 5 archivos están listos para que ella edite, valide, y cambie `status: 'draft'` → `'published'` cuando estén conformes
- **Agente:** @tester + @reviewer
- **Dependencias:** T0070-T0081
- **Paralelizable con:** —
- **Estado del proyecto:** buildeable.

---

## Fase 5 — Tests + CI/CD + Deploy (8 tareas)

**Objetivo:** Tests mínimos, CI/CD en GitHub Actions, deploy en Netlify.

### T0083 — Tests smoke de componentes
- **Fase:** 5
- **Archivos:** 5 archivos `*.spec.ts` nuevos (uno por componente)
- **Acción:** Crear `TestBed`-based tests para: `HomeComponent`, `BlogComponent`, `BlogDetailComponent`, `TopbarComponent`, `FooterComponent`. Cada test verifica: 1) El componente se crea sin errores (`expect(component).toBeTruthy()`). 2) Renderiza el HTML esperado (smoke).
- **Criterio de aceptación:**
  - [ ] 5 archivos `*.spec.ts` existen
  - [ ] `ng test --watch=false --browsers=ChromeHeadless` pasa
  - [ ] Coverage > 0 en componentes
- **Agente:** @tester
- **Dependencias:** T0082
- **Paralelizable con:** T0084
- **Estado del proyecto:** buildeable.

### T0084 — Tests para `BlogContentService`
- **Fase:** 5
- **Archivos:** `src/app/content/blog-content.service.spec.ts` (nuevo)
- **Acción:** Testear: 1) Carga los 15 posts publicados. 2) Filtra drafts. 3) `getPost(slug)` retorna el post correcto. 4) `getPost('slug-inexistente')` retorna `null`. 5) `getBlogSlugs()` retorna 15 slugs. 6) Frontmatter se parsea correctamente (testear un post específico).
- **Criterio de aceptación:**
  - [ ] `*.spec.ts` del servicio existe
  - [ ] `ng test` pasa
  - [ ] Coverage del servicio > 80%
- **Agente:** @tester
- **Dependencias:** T0082
- **Paralelizable con:** T0083, T0085
- **Estado del proyecto:** buildeable.

### T0085 — Tests para `blog.utils.ts` (funciones puras)
- **Fase:** 5
- **Archivos:** `src/app/content/blog.utils.spec.ts` (nuevo)
- **Acción:** Testear: 1) `slugFromTitle('Cómo entender tu ciclo')` → `'como-entender-tu-ciclo'`. 2) `slugFromTitle` maneja acentos y caracteres especiales. 3) `computeReadTime(['palabra '.repeat(220)])` → `'1 min'`. 4) `isRecentlyPublished('2026-06-01', 14)` retorna `true` si hoy es 2026-06-10. 5) `isRecentlyPublished('2026-05-01', 14)` retorna `false`.
- **Criterio de aceptación:**
  - [ ] `*.spec.ts` de utils existe
  - [ ] `ng test` pasa
  - [ ] Coverage de utils = 100%
- **Agente:** @tester
- **Dependencias:** T0082
- **Paralelizable con:** T0084
- **Estado del proyecto:** buildeable.

### T0086 — Tests para `GsapService` y `HeroLottieComponent`
- **Fase:** 5
- **Archivos:** 2 archivos `*.spec.ts` nuevos
- **Acción:** 1) `gsap.service.spec.ts`: verificar que `init()` no se ejecuta en SSR (mockear `PLATFORM_ID` con `'server'`). 2) `hero-lottie.component.spec.ts`: verificar que se crea sin errores.
- **Criterio de aceptación:**
  - [ ] 2 `*.spec.ts` existen
  - [ ] `ng test` pasa
  - [ ] Tests cubren al menos el caso SSR
- **Agente:** @tester
- **Dependencias:** T0082
- **Paralelizable con:** T0087, T0088
- **Estado del proyecto:** buildeable.

### T0087 — Configurar `.github/workflows/ci.yml`
- **Fase:** 5
- **Archivos:** `.github/workflows/ci.yml` (nuevo)
- **Acción:** Crear workflow que ejecute en cada push y PR: 1) `npm ci`. 2) `npm run lint` (si hay lint configurado, si no, skip). 3) `npm test -- --watch=false --browsers=ChromeHeadless`. 4) `npm run build`. 5) Verificar que el directorio `dist/.../browser/` contiene los HTML prerenderizados. Trigger: push a `main` y PRs.
- **Criterio de aceptación:**
  - [ ] Archivo `.github/workflows/ci.yml` existe
  - [ ] El workflow se ejecuta sin errores en GitHub Actions
  - [ ] El job falla si los tests o el build fallan
- **Agente:** @implementer
- **Dependencias:** T0083, T0084, T0085
- **Paralelizable con:** T0088
- **Estado del proyecto:** buildeable.

### T0088 — Crear `netlify.toml`
- **Fase:** 5
- **Archivos:** `netlify.toml` (nuevo)
- **Acción:** Crear con:
  ```toml
  [build]
    command = "npm run build"
    publish = "dist/dportafolio/browser"
  
  [[redirects]]
    from = "/*"
    to = "/index.html"
    status = 200
  ```
- **Criterio de aceptación:**
  - [ ] `netlify.toml` existe
  - [ ] Conectar repo a Netlify (manual) y verificar deploy
  - [ ] Todas las rutas (`/`, `/blog`, `/blog/:slug`) responden con HTML prerenderizado
- **Agente:** @implementer
- **Dependencias:** T0087
- **Paralelizable con:** —
- **Estado del proyecto:** buildeable.

### T0089 — 🔒 GATE @tester fin de Fase 5
- **Fase:** 5
- **Archivos:** (verificación)
- **Acción:** Validación completa de fin de Fase 5.
- **Criterio de aceptación:**
  - [ ] `ng test` pasa con todos los specs
  - [ ] `ng build` genera sitio prerenderizado
  - [ ] CI/CD workflow pasa en GitHub Actions
  - [ ] Netlify deploy exitoso
  - [ ] Todas las rutas responden con HTML prerenderizado
  - [ ] No hay servidor Express en producción
  - [ ] **Comando "cero rosa" retorna CERO coincidencias (re-verificación final)**
  - [ ] Lighthouse en deploy preview: LCP < 2.5s, CLS < 0.1, FID < 100ms
- **Agente:** @tester
- **Dependencias:** T0083-T0088
- **Paralelizable con:** —
- **Estado del proyecto:** buildeable.

---

## Resumen

### Conteo de tareas por fase

| Fase | Tareas | Rango de IDs |
|---|---|---|
| **0** — Preparación y correcciones | 20 | T0001-T0020 |
| **1+2A** — SSG + Blog Markdown | 18 | T0021-T0038 |
| **1+2B** — Migración por componente | 18 | T0039-T0056 |
| **3** — GSAP + Lottie | 13 | T0057-T0069 |
| **4** — SEO + 5 borradores | 13 | T0070-T0082 |
| **5** — Tests + CI/CD + Deploy | 7 | T0083-T0089 |
| **TOTAL** | **89** | T0001-T0089 |

### Distribución de gates

| Gate | ID | Fase |
|---|---|---|
| 🔒 GATE @tester | T0020 | Fin Fase 0 |
| 🔒 GATE @tester | T0038 | Fin Fase 1+2A |
| 🔒 GATE @tester + @reviewer | T0056 | Fin Fase 1+2B |
| 🔒 GATE @tester + @reviewer | T0069 | Fin Fase 3 |
| 🔒 GATE @tester + @reviewer | T0082 | Fin Fase 4 (handoff Darla) |
| 🔒 GATE @tester | T0089 | Fin Fase 5 (deploy OK) |

### Handoffs clave

- **Tras T0020**: proyecto listo para migrar blog.
- **Tras T0038**: blog funcionando con markdown + prerender.
- **Tras T0056**: sitio visualmente migrado a paleta nueva + Signals.
- **Tras T0069**: animaciones GSAP + Lottie integradas.
- **Tras T0082**: **5 borradores entregados a Darla Karely** para validación clínica. El sitio NO los publica hasta que ella cambie `status: 'draft'` → `'published'`.
- **Tras T0089**: deploy automático en Netlify.

> **Handoff del archivo:** @implementer — Empezar por T0001 (crear branch). Cada gate de fin de fase debe pasar antes de continuar. **NO** marcar los borradores de Fase 4 como `status: 'published'` automáticamente: requiere la validación de Darla Karely.
