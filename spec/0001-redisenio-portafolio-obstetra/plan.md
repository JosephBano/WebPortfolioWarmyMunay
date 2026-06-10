# Plan de Implementación — Spec 0001: Rediseño Portafolio Obstetra

**Fecha:** 2026-06-10  
**Spec:** `spec/0001-redisenio-portafolio-obstetra/spec.md`  
**Branch:** `feature/redisenio` (desde `main`)

---

## Resumen de Decisiones Cerradas

| # | Decisión | Detalle |
|---|---|---|
| D1 | Fusión Signals + Tailwind por componente | Una sola pasada, leaf→root |
| D2 | Tailwind v4 + Angular CDK puntual | NO Angular Material 3 |
| D3 | SSG: RenderMode.Prerender | Eliminar Express server |
| D4 | Blog: ngx-markdown + prerendering | NO Analog.js |
| D5 | Zone.js se MANTIENE | Componentes migran a Signals; Zone.js sigue como CD |
| D6 | GSAP 100% gratis comercial | Eliminar @angular/animations por completo |
| D7 | @angular/ssr: verificar en Fase 0 | Decisión empírica contra build real |

---

## Fase 0 — Preparación y Correcciones

**Objetivo:** Dejar el proyecto listo para la migración: corregir problemas rápidos, instalar dependencias, verificar que el build de prerender funciona.

### Tarea 0.1 — Crear branch y corregir `lang`

| Campo | Detalle |
|---|---|
| **Archivos** | `src/index.html` |
| **Acción** | Cambiar `<html lang="en">` → `<html lang="es">` |
| **Validación** | `ng build` pasa sin errores; Lighthouse detecta `lang="es"` |
| **Esfuerzo** | S |

### Tarea 0.2 — Eliminar `@angular/forms`

| Campo | Detalle |
|---|---|
| **Archivos** | `package.json` |
| **Acción** | `npm uninstall @angular/forms`. Verificar que ningún archivo lo importa (grep `@angular/forms`). |
| **Validación** | `ng build` pasa; `grep -r "@angular/forms" src/` retorna vacío |
| **Esfuerzo** | S |

### Tarea 0.3 — Eliminar `@angular/animations`

| Campo | Detalle |
|---|---|
| **Archivos** | `package.json`, `src/app/app.config.ts`, `src/app/home/home.component.ts` |
| **Acción** | 1) `npm uninstall @angular/animations`. 2) Eliminar `import { provideAnimations } from '@angular/platform-browser/animations'` y `provideAnimations()` de `app.config.ts`. 3) Eliminar `import { trigger, transition, style, animate } from '@angular/animations'` y el array `animations` de `HomeComponent`. 4) Eliminar `[@slideAnimation]` del template `home.component.html`. |
| **Validación** | `ng build` pasa sin errores; el hero carousel muestra slides sin animación Angular (GSAP las reemplazará en Fase 3). |
| **Esfuerzo** | S |

### Tarea 0.4 — Instalar dependencias nuevas

| Campo | Detalle |
|---|---|
| **Archivos** | `package.json` |
| **Acción** | `npm install tailwindcss@^4 gsap @lottiefiles/ngx-lottie ngx-markdown marked` |
| **Validación** | `ng build` pasa; `package.json` contiene las nuevas deps |
| **Esfuerzo** | S |

### Tarea 0.5 — Configurar Tailwind v4

| Campo | Detalle |
|---|---|
| **Archivos** | `src/styles/tailwind.css` (nuevo), `angular.json`, `src/styles.scss` |
| **Acción** | 1) Crear `src/styles/tailwind.css` con `@import "tailwindcss";` y directivas de tema. 2) Agregar `src/styles/tailwind.css` en `angular.json` → `styles[]` antes de `styles.scss`. 3) En `styles.scss`, mantener solo las variables CSS y directivas que Tailwind no cubre (fonts, resets globales). |
| **Validación** | `ng build` pasa; clases Tailwind como `bg-crema` o `text-tierra` compilan en el CSS output. |
| **Esfuerzo** | M |

### Tarea 0.6 — Crear design tokens CSS

| Campo | Detalle |
|---|---|
| **Archivos** | `src/styles/tokens.css` (nuevo), `src/styles/tailwind.css` |
| **Acción** | Crear `tokens.css` con custom properties de la paleta nueva y registrarlas como theme en Tailwind v4. Paleta: malva `#8B6F7C`, arena `#C4A882`, salvia `#5C7A6B`, crema `#F7F0EA`, tierra `#2D2A27`. Incluir tipografías (Montserrat, Inter, Playfair Display). |
| **Validación** | Inspeccionar en browser: `getComputedStyle(document.documentElement).getPropertyValue('--color-malva')` retorna `#8B6F7C`. Clases Tailwind `bg-malva`, `text-tierra` funcionan. |
| **Esfuerzo** | M |

### Tarea 0.7 — Verificar build de prerender (DECISIÓN D7)

| Campo | Detalle |
|---|---|
| **Archivos** | `src/app/app.routes.server.ts`, `angular.json` |
| **Acción** | 1) Cambiar `RenderMode.Server` → `RenderMode.Prerender` en `app.routes.server.ts`. 2) Ejecutar `ng build`. 3) Verificar que genera HTML estático en `dist/dportafolio/browser/`. 4) Documentar si `@angular/ssr` y `express` son necesarios para el pipeline de prerender. 5) Si `@angular/ssr` es necesario para prerender, mantenerlo; si no, eliminarlo junto con `server.ts` y `main.server.ts`. |
| **Validación** | `ng build` genera archivos `.html` estáticos para `/`, `/blog`, y `/blog/:slug`. No hay servidor Express en el output. |
| **Esfuerzo** | M |
| **Gate @reviewer** | Revisar resultado del build y confirmar decisión sobre `@angular/ssr` |

### Tarea 0.8 — Convertir originales pesados a WebP/AVIF (adelanto de Fase 5)

| Campo | Detalle |
|---|---|
| **Archivos** | `public/**/*.jpg`, `public/**/*.jpeg`, `public/**/*.JPG` |
| **Acción** | 1) Ejecutar `npm run convert:webp` (script ya existe con `sharp`) para regenerar/optimizar WebP. 2) Si es viable, agregar script `convert:avif` para generar AVIF como formato moderno más eficiente. 3) Comparar tamaños: originales (5-12MB) vs WebP resultantes. Documentar reducción. 4) NO eliminar originales todavía — se hará durante la migración de componentes cuando se confirme que las versiones WebP/AVIF funcionan en todos los templates. |
| **Validación** | Todas las imágenes tienen versión WebP. WebP resultantes < 200KB para above-the-fold, < 500KB para el resto. Reducción de al menos 70% vs original. |
| **Esfuerzo** | S |
| **Por qué antes** | Adelantar la conversión evita tocar componentes dos veces. Al migrar cada componente en Fase 1+2B, las imágenes ya están optimizadas y solo se cablea `NgOptimizedImage` con `width`/`height`/`srcset`. |

### Tarea 0.9 — Eliminar `server.ts` (Express server)

| Campo | Detalle |
|---|---|
| **Archivos** | `src/server.ts`, `angular.json` (si referencia server), `package.json` (script `serve:ssr`) |
| **Acción** | Eliminar `src/server.ts`. Eliminar script `serve:ssr:DPortafolio` de `package.json`. Si Tarea 0.7 confirma que `@angular/ssr` no es necesario para prerender, ejecutar `npm uninstall @angular/ssr express @types/express`. Si es necesario, mantener `@angular/ssr` pero eliminar `server.ts` y `main.server.ts` solo si no se usan. |
| **Validación** | `ng build` con `outputMode: "static"` genera sitio prerenderizado sin errores. |
| **Esfuerzo** | S |

### Paralelización en Fase 0

- **0.1, 0.2, 0.3** se pueden hacer en paralelo (archivos distintos).
- **0.4** es prerrequisito de 0.5 y 0.6.
- **0.5 y 0.6** se pueden hacer en paralelo tras instalar deps.
- **0.7** es prerrequisito de 0.9.
- **0.8** (conversión WebP/AVIF) es independiente de 0.7 — se puede hacer en paralelo con el resto de Fase 0.

### Gate @tester — Fin de Fase 0

- [ ] `ng build` pasa sin errores
- [ ] `lang="es"` verificado en `dist/`
- [ ] No hay referencias a `@angular/forms` ni `@angular/animations`
- [ ] Tailwind compila y las clases custom funcionan
- [ ] Build prerender genera HTML estático
- [ ] No hay Express server en producción

---

## Fase 1+2 — SSG + Blog Markdown + Migración por Componente

**Objetivo:** Migrar blog a markdown con prerendering, y migrar cada componente a Signals + Tailwind en una sola pasada (leaf→root).

### Parte A: SSG + Blog Infrastructure

#### Tarea 1A.1 — Crear directorio `content/blog/` y migrar 15 posts

| Campo | Detalle |
|---|---|
| **Archivos** | `content/blog/*.md` (15 archivos nuevos) |
| **Acción** | Migrar cada post de `blog.data.ts` a archivo `.md` con frontmatter YAML. Cada archivo tiene: `title`, `excerpt`, `image`, `categories` (array YAML), `publishedAt`, `featured` (boolean). El body es el contenido markdown (unir el array `content[]` en párrafos separados por doble newline). Nombres de archivo: usar `slugFromTitle()` para generar el slug como nombre de archivo. |
| **Validación** | Los 15 archivos `.md` existen en `content/blog/`. Cada uno tiene frontmatter válido y contenido completo. |
| **Esfuerzo** | M |
| **Paralelizable** | Sí — cada post es independiente |

#### Tarea 1A.2 — Crear `BlogContentService`

| Campo | Detalle |
|---|---|
| **Archivos** | `src/app/content/blog-content.service.ts` (nuevo) |
| **Acción** | Crear servicio que: 1) En build time (prerender), lee los archivos `.md` del directorio `content/blog/`. 2) Parsea frontmatter con `marked` o un parser YAML. 3) Expone signals: `posts()`, `categories()`, `getPost(slug)()`. 4) Usa `inject(PLATFORM_ID)` para SSR safety. Nota: para prerender, los archivos se cargan como assets estáticos via `fetch()` o se importan directamente si el bundler lo permite. |
| **Validación** | El servicio retorna datos correctos en browser y durante prerender. |
| **Esfuerzo** | M |

#### Tarea 1A.3 — Crear `getBlogSlugs()` para rutas de prerender

| Campo | Detalle |
|---|---|
| **Archivos** | `src/app/content/blog-slugs.ts` (nuevo), `src/app/app.routes.server.ts` |
| **Acción** | Crear función `getBlogSlugs()` que retorna la lista de slugs para prerender. Modificar `app.routes.server.ts` para usar `RenderMode.Prerender` con las rutas estáticas: `/`, `/blog`, y `/blog/:slug` para cada slug. |
| **Validación** | `ng build` genera HTML para cada slug de blog. |
| **Esfuerzo** | S |

#### Tarea 1A.4 — Configurar assets para markdown

| Campo | Detalle |
|---|---|
| **Archivos** | `angular.json` |
| **Acción** | Agregar `content/blog/**/*.md` a la configuración de assets para que los archivos markdown estén disponibles como recursos estáticos. |
| **Validación** | Los archivos `.md` están en `dist/dportafolio/browser/content/blog/`. |
| **Esfuerzo** | S |

#### Tarea 1A.5 — Actualizar rutas y resolver

| Campo | Detalle |
|---|---|
| **Archivos** | `src/app/app.routes.ts` |
| **Acción** | Agregar resolver para `blog/:slug` que cargue el markdown del post correspondiente usando `BlogContentService`. El resolver debe obtener el slug del route param y retornar el post data. |
| **Validación** | Navegar a `/blog/como-entender-tu-ciclo-menstrual` carga el post correcto. |
| **Esfuerzo** | M |

#### Tarea 1A.6 — Actualizar `BlogDetailComponent` con `ngx-markdown`

| Campo | Detalle |
|---|---|
| **Archivos** | `src/app/blog/blog-detail.component.ts`, `src/app/blog/blog-detail.component.html`, `src/app/app.config.ts` |
| **Acción** | 1) Registrar `MarkdownModule` en `app.config.ts`. 2) Modificar `BlogDetailComponent` para usar el resolver y obtener datos del post. 3) En el template, usar `<markdown>` de `ngx-markdown` para renderizar el contenido del post. 4) Mantener la lógica de cookies para marcar como leído. |
| **Validación** | `/blog/:slug` renderiza markdown correctamente con estilos. |
| **Esfuerzo** | M |

#### Tarea 1A.7 — Actualizar `BlogComponent` para usar `BlogContentService`

| Campo | Detalle |
|---|---|
| **Archivos** | `src/app/blog/blog.component.ts`, `src/app/blog/blog.component.html` |
| **Acción** | Modificar `BlogComponent` para inyectar `BlogContentService` y obtener posts y categories como signals. Eliminar imports de `BLOG_POSTS` y `BLOG_CATEGORIES`. |
| **Validación** | `/blog` lista los 15 posts correctamente con categorías. |
| **Esfuerzo** | M |

#### Tarea 1A.8 — Eliminar `blog.data.ts` y `blog.model.ts`

| Campo | Detalle |
|---|---|
| **Archivos** | `src/app/blog/blog.data.ts`, `src/app/blog/blog.model.ts` |
| **Acción** | Eliminar ambos archivos. Mover `slugFromTitle`, `computeReadTime`, `isRecentlyPublished` a `BlogContentService` o a un archivo de utilidades `src/app/content/blog.utils.ts`. |
| **Validación** | `ng build` pasa sin errores; no hay imports a `blog.data.ts` ni `blog.model.ts`. |
| **Esfuerzo** | S |

### Parte B: Migración por Componente (Signals + Tailwind, leaf→root)

Orden: Footer → Topbar → BlogDetail → Blog → Home → Limpieza Global

#### Tarea 1B.1 — FooterComponent (Signals + Tailwind)

| Campo | Detalle |
|---|---|
| **Archivos** | `src/app/shared/footer/footer.component.ts`, `footer.component.html`, `footer.component.scss` |
| **Acción** | 1) El footer es estático (sin estado reactivo), así que la migración a Signals es mínima — verificar que usa `inject()` si necesita dependencias. 2) Reemplazar todas las clases SCSS del template con clases Tailwind usando la paleta nueva (malva para fondo, crema para texto). 3) Eliminar `footer.component.scss`. 4) Actualizar `styleUrls` → eliminar referencia al `.scss`. |
| **Validación** | Footer renderiza con colores nuevos (fondo malva, texto crema). No hay archivo `.scss` residual. |
| **Esfuerzo** | S |

#### Tarea 1B.2 — TopbarComponent (Signals + Tailwind + NgOptimizedImage si tiene logo)

| Campo | Detalle |
|---|---|
| **Archivos** | `src/app/shared/topbar/topbar.component.ts`, `topbar.component.html`, `topbar.component.scss` |
| **Acción** | 1) Migrar TS: `isMenuOpen` → `signal(false)`, `activeSection` → `signal('inicio')`, `showFab` → `signal(false)`. 2) Reemplazar `@HostListener('window:scroll')` con `afterNextRender` + `fromEvent` o mantener `@HostListener` pero actualizar valores via signals. 3) Reemplazar `topbar.component.scss` (222 líneas) con clases Tailwind. Paleta: malva para links activos, tierra para texto, crema para fondo. 4) Si tiene logo/imagen, migrar `<img>` a `<img ngSrc>` con `width`, `height`, `alt` (NgOptimizedImage). 5) Eliminar `.scss`. |
| **Validación** | Topbar funciona: navegación, scroll spy, menú hamburguesa, FAB WhatsApp. Colores nuevos aplicados. Si tiene imagen, no causa CLS. |
| **Esfuerzo** | M |

#### Tarea 1B.3 — BlogDetailComponent (Signals + Tailwind + ngx-markdown + NgOptimizedImage)

| Campo | Detalle |
|---|---|
| **Archivos** | `src/app/blog/blog-detail.component.ts`, `blog-detail.component.html`, `blog-detail.component.scss` |
| **Acción** | 1) Migrar TS: `post` → `signal()`, `currentSlug` → signal. Usar resolver data en vez de buscar en array. 2) Integrar `ngx-markdown` para renderizar contenido. 3) Reemplazar `blog-detail.component.scss` (156 líneas) con Tailwind. Paleta nueva. 4) Migrar `<img>` (imagen del post) a `<img ngSrc>` con `width`, `height`, `alt`, `priority` (imagen LCP del detail), `sizes` para responsive. 5) Eliminar `.scss`. |
| **Validación** | `/blog/:slug` renderiza markdown con estilos correctos. Navegación "Volver al blog" funciona. Imagen del post no causa CLS (CLS < 0.1 medible con DevTools). |
| **Esfuerzo** | M |

#### Tarea 1B.4 — BlogComponent (Signals + Tailwind + NgOptimizedImage en cards)

| Campo | Detalle |
|---|---|
| **Archivos** | `src/app/blog/blog.component.ts`, `blog.component.html`, `blog.component.scss` |
| **Acción** | 1) Migrar TS: `posts` → `signal()`, `recommended` → `computed()`, `categoryViews` → `computed()`, `railState` → `signal({})`. 2) Reemplazar `blog.component.scss` (433 líneas) con Tailwind. Paleta nueva. 3) Migrar todas las `<img>` de cards de posts a `<img ngSrc>` con `width`, `height`, `alt`, `sizes`. 4) Eliminar `.scss`. |
| **Validación** | `/blog` lista posts con carruseles funcionando. Categorías filtran correctamente. Cards no causan CLS. Lighthouse no reporta imágenes sin dimensiones. |
| **Esfuerzo** | M |

#### Tarea 1B.5 — HomeComponent (Signals + Tailwind + NgOptimizedImage en todas las imágenes) — Componente más complejo

| Campo | Detalle |
|---|---|
| **Archivos** | `src/app/home/home.component.ts`, `home.component.html`, `home.component.scss` |
| **Acción** | 1) Migrar TS: `currentSlide` → `signal(0)`, `whoLinesVisible` → `signal(false)`, `copyStatus` → `signal<string|null>(null)`, `loopedPackages` → `computed()`. 2) Reemplazar `IntersectionObserver` manual con preparación para GSAP (Fase 3) — por ahora, usar `afterNextRender` + signal para `whoLinesVisible`. 3) Eliminar `@angular/animations` trigger (ya eliminado en Fase 0). 4) Reemplazar `home.component.scss` (~1194 líneas) con Tailwind. Este es el archivo más grande — requiere atención especial a: hero carousel, who section, services cards, packages carousel, testimonials, contact section. 5) **Migrar TODAS las `<img>`** a `<img ngSrc>` con `width`, `height`, `alt`, `sizes`. La imagen del hero (slide activo) lleva `priority` (es la LCP). El resto lleva `loading="lazy"` (default en NgOptimizedImage). 6) Aplicar paleta nueva. 7) Eliminar `.scss`. |
| **Validación** | Home renderiza correctamente con nueva paleta. Carousel funciona (sin animación Angular, GSAP vendrá en Fase 3). Secciones visibles. LCP image tiene `priority` (verificable con DevTools/Lighthouse). Ninguna imagen causa CLS. |
| **Esfuerzo** | L |

#### Tarea 1B.6 — Limpieza Global de Estilos + NgOptimizedImage config

| Campo | Detalle |
|---|---|
| **Archivos** | `src/styles.scss`, `src/styles/tokens.css`, `src/styles/tailwind.css`, `src/app/app.config.ts` |
| **Acción** | 1) Reemplazar `styles.scss` global (~56 líneas) con Tailwind + tokens. Mantener solo: `@import` de fonts (o migrar a `@font-face` con `font-display: swap`), custom properties de tipografía, y resets globales que Tailwind no cubre. 2) **Configurar `IMAGE_CONFIG` provider** en `app.config.ts` con breakpoints responsive (`sizes`), y opcionalmente `provideImgixLoader` si aplica. 3) **Eliminar archivos `.jpg`/`.JPEG` originales** de `public/` (ahora que todas las imágenes están migradas a WebP/AVIF en componentes). 4) Verificar que NO hay referencias a colores rosa/fucsia. 5) Confirmar que `provideZoneChangeDetection` está en `app.config.ts` y Zone.js en polyfills. |
| **Validación** | `grep -r "#9c3f63\|#7f2f4c\|#ae567b\|#b02875\|#8a4565\|#6d5960\|#43363c\|#fff9fb\|#fffaf7\|#fff6ef\|#efe0e9\|#d8c1cc\|#f2d9e6" src/ public/` retorna **cero coincidencias**. No hay archivos `.scss` de componentes. No hay `.jpg`/`.JPEG` en `public/`. `IMAGE_CONFIG` configurado. |
| **Esfuerzo** | M |

### Paralelización en Fase 1+2

- **1A.1** (crear .md) y **1A.2** (BlogContentService) se pueden hacer en paralelo.
- **1A.3, 1A.4** se pueden hacer en paralelo.
- **1A.5–1A.8** son secuenciales (dependen de 1A.2).
- **1B.1 y 1B.2** (Footer y Topbar) se pueden hacer en paralelo.
- **1B.3** depende de 1A.6 (ngx-markdown integrado).
- **1B.4** depende de 1A.7 (BlogComponent usa BlogContentService).
- **1B.5** (Home) es independiente de 1B.3 y 1B.4 pero es la más compleja.
- **1B.6** (limpieza global) va al final, después de todos los componentes.

### Gate @tester — Fin de Fase 1+2

- [ ] `ng build` pasa sin errores
- [ ] Todas las rutas generan HTML prerenderizado
- [ ] No hay archivos `.scss` de componentes
- [ ] **Comando `grep -rE "#(9c3f63|7f2f4c|ae567b|b02875|8a4565|6d5960|43363c|fff9fb|fffaf7|fff6ef|efe0e9|d8c1cc|f2d9e6)" src/ public/` retorna cero coincidencias** (automatizable)
- [ ] No hay imports de `@angular/animations` ni `@angular/forms`
- [ ] Blog lista 15 posts desde markdown
- [ ] Blog detail renderiza markdown correctamente
- [ ] Todos los componentes usan Signals (`signal()`, `computed()`, `inject()`)
- [ ] Zone.js sigue activo como mecanismo de CD
- [ ] Navegación completa funciona (topbar, footer, links)
- [ ] Nueva paleta aplicada consistentemente
- [ ] Todas las imágenes usan `<img ngSrc>` con `width`/`height`/`alt` (CLS < 0.1 verificable en DevTools)
- [ ] Hero image tiene `priority`

### Gate @reviewer — Fin de Fase 1+2

- [ ] Revisar que la paleta nueva tiene contraste WCAG AA (verificar con herramienta)
- [ ] Revisar que no hay estilos rotos en mobile (320px, 768px, 1024px)
- [ ] Revisar que el prerender genera HTML para todas las rutas
- [ ] Revisar que LCP < 2.5s y CLS < 0.1 en Lighthouse sobre deploy preview

---

## Fase 3 — GSAP + ScrollTrigger + Angular CDK

**Objetivo:** Reemplazar animaciones CSS y lo que queda de transiciones con GSAP + ScrollTrigger. Integrar Lottie para hero.

### Tarea 3.1 — Crear `GsapService`

| Campo | Detalle |
|---|---|
| **Archivos** | `src/app/shared/animations/gsap.service.ts` (nuevo) |
| **Acción** | Crear servicio que: 1) Registra `gsap` y `ScrollTrigger` plugins en `afterNextRender()`. 2) Expone métodos para crear timelines y scroll triggers. 3) Limpia animaciones en `ngOnDestroy` (usando `DestroyRef`). 4) Usa `isPlatformBrowser` para SSR safety. |
| **Validación** | El servicio se inicializa sin errores en browser y no ejecuta nada en SSR. |
| **Esfuerzo** | M |

### Tarea 3.2 — Crear `scroll-animations.ts`

| Campo | Detalle |
|---|---|
| **Archivos** | `src/app/shared/animations/scroll-animations.ts` (nuevo) |
| **Acción** | Crear funciones reutilizables de animación: `fadeIn()`, `slideUp()`, `parallax()`, `staggerReveal()`. Cada función recibe un elemento/selector y opciones, y retorna un ScrollTrigger o timeline GSAP. |
| **Validación** | Las funciones se pueden importar y usar en componentes sin errores. |
| **Esfuerzo** | M |

### Tarea 3.3 — Animaciones del hero (HomeComponent)

| Campo | Detalle |
|---|---|
| **Archivos** | `src/app/home/home.component.ts`, `home.component.html` |
| **Acción** | 1) Implementar fade entre slides del carousel con GSAP timeline. 2) Implementar entrada escalonada de texto (eyebrow → h1 → h2 → lead → actions) con `gsap.from()` en `afterNextRender`. 3) Reemplazar la lógica actual de `updateHeroImage()` que usa CSS custom properties y `@keyframes heroBgFadeA/B` con GSAP. 4) Mantener autoplay (8s) con `gsap.timeline().repeat(-1)`. |
| **Validación** | Carousel transiciona suavemente entre slides. Texto entra con animación escalonada. No hay `@keyframes` residuales. |
| **Esfuerzo** | L |

### Tarea 3.4 — Animaciones de secciones (scroll reveal)

| Campo | Detalle |
|---|---|
| **Archivos** | `src/app/home/home.component.ts`, `home.component.html` |
| **Acción** | 1) Implementar reveal on scroll para "Quién soy" (reemplaza IntersectionObserver manual). 2) Implementar reveal para services cards, packages, testimonials, contact. 3) Usar `ScrollTrigger` de GSAP para trigger basado en scroll. 4) Todo dentro de `afterNextRender()`. |
| **Validación** | Las secciones aparecen con animación al hacer scroll. No hay `IntersectionObserver` manual. |
| **Esfuerzo** | M |

### Tarea 3.5 — Integrar Lottie en hero

| Campo | Detalle |
|---|---|
| **Archivos** | `src/app/shared/animations/hero-lottie.component.ts` (nuevo), `home.component.html`, `app.config.ts` |
| **Acción** | 1) Crear `HeroLottieComponent` standalone que use `@lottiefiles/ngx-lottie`. 2) Registrar `LottieModule` en `app.config.ts` con `provideLottieOptions`. 3) Integrar en `home.component.html` como ilustración del hero (reemplazar o complementar la imagen actual). 4) Guard SSR: renderizar solo en browser con `*ngIf="isBrowser"` o `afterNextRender`. |
| **Validación** | Lottie se renderiza en browser. En SSR, se muestra un placeholder estático. No hay errores de hidratación. |
| **Esfuerzo** | M |

### Tarea 3.6 — Eliminar CSS `@keyframes` residuales

| Campo | Detalle |
|---|---|
| **Archivos** | `src/styles.scss` o cualquier `.scss` residual |
| **Acción** | Eliminar todos los `@keyframes` que ya no se usan: `heroFadeUp`, `heroBgFloat`, `heroBgFadeA`, `heroBgFadeB`, y cualquier otra animación CSS reemplazada por GSAP. |
| **Validación** | `grep -r "@keyframes" src/` retorna vacío (o solo keyframes de Tailwind si aplica). |
| **Esfuerzo** | S |

### Paralelización en Fase 3

- **3.1 y 3.2** se pueden hacer en paralelo.
- **3.3 y 3.4** son secuenciales (hero primero, luego secciones).
- **3.5** (Lottie) es independiente de 3.3 y 3.4.
- **3.6** va al final.

### Gate @tester — Fin de Fase 3

- [ ] `ng build` pasa sin errores
- [ ] Hero carousel anima suavemente con GSAP
- [ ] Secciones revelan al hacer scroll
- [ ] Lottie se renderiza en browser
- [ ] No hay errores de consola relacionados con SSR
- [ ] No hay `@keyframes` CSS residuales
- [ ] No hay imports de `@angular/animations`
- [ ] Performance: LCP < 2.5s en deploy preview

### Gate @reviewer — Fin de Fase 3

- [ ] Revisar que las animaciones no causan layout shift (CLS < 0.1)
- [ ] Revisar accesibilidad: las animaciones respetan `prefers-reduced-motion`
- [ ] Revisar que el hero funciona correctamente en mobile

---

## Fase 4 — Contenido SEO + Nuevos Posts

**Objetivo:** Agregar 5 nuevos posts SEO, meta tags, structured data, sitemap y robots.txt.

### Tarea 4.1 — Redactar 5 nuevos posts en markdown (BORRADORES para revisión del usuario)

| Campo | Detalle |
|---|---|
| **Archivos** | `content/blog/plan-de-parto.md`, `content/blog/control-prenatal-domicilio-quito.md`, `content/blog/senales-de-alarma-embarazo.md`, `content/blog/lactancia-primeras-72-horas.md`, `content/blog/bolsa-de-maternidad.md` |
| **Acción** | **IMPORTANTE: contenido médico de obstetra real — el agente NO es fuente de verdad clínica.** Por cada post: 1) Redactar un **borrador inicial** con estructura SEO: frontmatter YAML (title, excerpt, image, categories, publishedAt, featured), H1, secciones con H2/H3, párrafos informativos, keywords naturales, llamado a la acción, disclaimer "Este contenido es orientativo y no reemplaza la consulta médica". 2) Marcar el post con `status: draft` en el frontmatter. 3) En la parte superior del archivo, agregar comentario HTML `<!-- BORRADOR: requiere revisión y edición por Darla Karely Luje antes de publicar -->` para hacerlo explícito. 4) **NO marcar como `featured: true`** — quedan en estado de borrador hasta que la obstetra los valide. |
| **Validación** | Los 5 archivos `.md` existen con frontmatter `status: draft`, comentario de borrador visible, y contenido redactado. **No se valida precisión clínica** — eso lo hace Darla. El usuario confirma que la estructura y el tono le sirven como punto de partida. |
| **Esfuerzo** | M |
| **Paralelizable** | Sí — cada post es independiente |
| **Gate @reviewer** | Revisar tono, estructura SEO, disclaimer presente, marcado como draft |
| **Handoff al usuario** | El usuario (Darla Karely) edita cada borrador, valida la información médica, ajusta el tono a su voz, y cuando está conforme cambia `status: draft` → `status: published` y opcionalmente `featured: true` |

### Tarea 4.2 — Meta tags SEO por página

| Campo | Detalle |
|---|---|
| **Archivos** | `src/app/app.config.ts` (providers), `src/index.html`, componentes |
| **Acción** | 1) Agregar `<title>` y `<meta name="description">` únicos por página usando Angular `Title` service y `Meta` service. 2) Home: "Obs. Darla Karely Luje — Salud Sexual y Reproductiva en Quito". 3) Blog: "Blog — Salud de la Mujer con Obs. Darla Luje". 4) Blog detail: usar título y excerpt del post. 5) Agregar Open Graph tags (`og:title`, `og:description`, `og:image`, `og:url`). 6) Agregar Twitter Card tags. |
| **Validación** | Cada página tiene `<title>` y `<meta description>` únicos. View source muestra OG tags. |
| **Esfuerzo** | M |

### Tarea 4.3 — Structured data (JSON-LD)

| Campo | Detalle |
|---|---|
| **Archivos** | `src/app/home/home.component.ts`, `src/app/blog/blog-detail.component.ts` |
| **Acción** | 1) Agregar `MedicalBusiness` JSON-LD en HomeComponent. 2) Agregar `BlogPosting` JSON-LD en BlogDetailComponent. 3) Agregar `BreadcrumbList` JSON-LD en BlogComponent y BlogDetailComponent. Insertar via `<script type="application/ld+json">` en el template. |
| **Validación** | Google Rich Results Test valida los JSON-LD sin errores. |
| **Esfuerzo** | M |

### Tarea 4.4 — Generar `sitemap.xml` en build time

| Campo | Detalle |
|---|---|
| **Archivos** | `scripts/generate-sitemap.ts` (nuevo) o configuración en `angular.json` |
| **Acción** | Crear script que genera `sitemap.xml` con todas las rutas del sitio (home, blog, y cada post slug). Ejecutar como parte del build. Alternativa: usar un postbuild script. |
| **Validación** | `sitemap.xml` existe en `dist/dportafolio/browser/` con todas las URLs. |
| **Esfuerzo** | S |

### Tarea 4.5 — Agregar `robots.txt`

| Campo | Detalle |
|---|---|
| **Archivos** | `public/robots.txt` (nuevo) |
| **Acción** | Crear `robots.txt` con: `User-agent: *`, `Allow: /`, `Sitemap: https://warmymunai.com/sitemap.xml`. |
| **Validación** | `robots.txt` accesible en `/robots.txt`. |
| **Esfuerzo** | S |

### Paralelización en Fase 4

- **4.1** (posts) es completamente paralelizable.
- **4.2, 4.3** se pueden hacer en paralelo (archivos distintos).
- **4.4, 4.5** se pueden hacer en paralelo.

### Gate @tester — Fin de Fase 4

- [ ] `ng build` pasa sin errores
- [ ] 20 posts visibles en `/blog` (15 existentes + 5 nuevos)
- [ ] Cada página tiene `<title>` y `<meta description>` únicos
- [ ] OG tags presentes en todas las páginas
- [ ] JSON-LD válido en home y blog detail
- [ ] `sitemap.xml` generado con todas las URLs
- [ ] `robots.txt` accesible

### Gate @reviewer — Fin de Fase 4

- [ ] Revisar que los 5 nuevos posts tienen contenido SEO de calidad
- [ ] Revisar que los meta tags son descriptivos y únicos
- [ ] Revisar que JSON-LD pasa validación de Google

---

## Fase 5 — Tests + CI/CD + Deploy

**Objetivo:** Agregar tests mínimos, configurar CI/CD y deploy en Netlify.

### Tarea 5.1 — Tests unitarios mínimos

| Campo | Detalle |
|---|---|
| **Archivos** | `src/app/**/*.spec.ts` (nuevos) |
| **Acción** | Crear smoke tests para: 1) Cada componente se crea sin errores. 2) `BlogContentService` carga markdown y parsea frontmatter. 3) `slugFromTitle` genera slugs correctos. 4) `computeReadTime` calcula tiempo de lectura. |
| **Validación** | `ng test` pasa todos los tests. |
| **Esfuerzo** | M |

### Tarea 5.2 — Configurar CI/CD

| Campo | Detalle |
|---|---|
| **Archivos** | `.github/workflows/ci.yml` (nuevo) |
| **Acción** | Crear workflow: lint → test → build → prerender. Ejecutar en cada push y PR. |
| **Validación** | El workflow se ejecuta en GitHub Actions sin errores. |
| **Esfuerzo** | S |

### Tarea 5.3 — Configurar Netlify deploy

| Campo | Detalle |
|---|---|
| **Archivos** | `netlify.toml` (nuevo) |
| **Acción** | Crear `netlify.toml` con: `[build] command = "ng build"`, `publish = "dist/dportafolio/browser"`. Agregar redirect para SPA fallback: `[[redirects]] from = "/*" to = "/index.html" status = 200`. |
| **Validación** | Deploy en Netlify exitoso. Todas las rutas responden con HTML prerenderizado. |
| **Esfuerzo** | S |

### Gate @tester — Fin de Fase 5 (Tests + CI/CD + Deploy)

- [ ] `ng test` pasa
- [ ] `ng build` genera sitio prerenderizado
- [ ] CI/CD workflow pasa en GitHub Actions
- [ ] Netlify deploy exitoso
- [ ] Todas las rutas responden con HTML prerenderizado
- [ ] No hay servidor Express en producción

---

## Resumen de Fases y Estimaciones

| Fase | Descripción | Esfuerzo | Archivos Clave | Paralelizable |
|---|---|---|---|---|
| **0** | Preparación, correcciones, conversión WebP/AVIF | **S** | `index.html`, `package.json`, `app.config.ts`, `app.routes.server.ts`, `tailwind.css`, `tokens.css`, `public/*.jpg`→`.webp` | Parcialmente |
| **1+2A** | SSG + Blog Markdown | **M** | `content/blog/*.md`, `blog-content.service.ts`, `app.routes.server.ts`, `app.routes.ts`, `blog-detail.component.ts`, `blog.component.ts` | Parcialmente |
| **1+2B** | Migración por componente (Signals + Tailwind + NgOptimizedImage) | **L** | Todos los componentes `.ts` y `.html`, eliminación de `.scss` y `.jpg` originales | Parcialmente (Footer y Topbar en paralelo) |
| **3** | GSAP + ScrollTrigger + Lottie | **M** | `gsap.service.ts`, `scroll-animations.ts`, `hero-lottie.component.ts`, `home.component.ts` | Parcialmente |
| **4** | SEO + 5 Nuevos Posts (BORRADORES) | **M** | `content/blog/*.md` (5 borradores), componentes (meta tags), `sitemap.xml`, `robots.txt` | Sí (posts en paralelo) |
| **5** | Tests + CI/CD + Deploy | **M** | `*.spec.ts`, `ci.yml`, `netlify.toml` | Parcialmente |

### Estimación Total

| Fase | Esfuerzo |
|---|---|
| 0 — Preparación (incluye conversión WebP) | **S** (0.5-1 día) |
| 1+2A — SSG + Blog | **M** (2-3 días) |
| 1+2B — Migración componentes (incluye NgOptimizedImage) | **L** (4-5 días) |
| 3 — GSAP + Animaciones | **M** (2-3 días) |
| 4 — SEO + Posts (borradores) | **M** (2-3 días) |
| 5 — Tests + CI/CD | **M** (1-2 días) |
| **Total estimado** | **11-16 días** (1 desarrollador) |

### Nota sobre Fase 5 (Optimización de Imágenes) — ELIMINADA

La optimización de imágenes se absorbió en:
- **Fase 0** (Tarea 0.8): convertir originales 5-12MB a WebP/AVIF antes de tocar componentes.
- **Fase 1+2B** (cada componente): cablear `<img ngSrc>` con `width`/`height`/`srcset`/`priority` en la misma pasada que se migra el componente a Tailwind.
- **Fase 1+2B** (Tarea 1B.6): eliminar `.jpg`/`.JPEG` originales de `public/` cuando todas las imágenes están migradas.

### Orden de Ejecución Recomendado

```
Fase 0 → Fase 1+2A → Fase 1+2B → Fase 3 → Fase 4 → Fase 5
```

Las fases 4 y 5 pueden solaparse parcialmente (tests se pueden escribir mientras se redactan borradores de posts).

---

## Riesgos y Mitigaciones Específicos del Plan

| Riesgo | Fase | Mitigación |
|---|---|---|
| Tailwind v4 breaking changes | 0 | Fijar versión exacta en `package.json`; tener rollback a v3 como plan B |
| Prerender no genera rutas de blog dinámicas | 1+2A | Usar `getBlogSlugs()` explícito en `app.routes.server.ts`; verificar con `ls dist/` |
| Migración de HomeComponent (1194 líneas SCSS) introduce bugs visuales | 1+2B | Migrar sección por sección; comparar screenshots antes/después |
| Imágenes con CLS por falta de dimensiones | 1+2B | `NgOptimizedImage` con `width`/`height`/`sizes` desde el primer componente migrado; DevTools para verificar CLS < 0.1 |
| GSAP causa errores de hidratación SSR | 3 | Todas las animaciones en `afterNextRender()`; verificar que HTML prerenderizado no tiene estilos inline de GSAP |
| Lottie no renderiza en SSR | 3 | Usar `*ngIf="isBrowser"` o `afterNextRender`; placeholder estático en prerender |
| Contraste insuficiente con paleta nueva | 1+2B | Verificar con contrast-ratio.com antes de implementar; ajustar si es necesario |
| Posts markdown con frontmatter mal formateado | 1+2A | Script de validación de frontmatter; test automático |
| Contenido médico de los 5 posts nuevos tiene imprecisiones | 4 | Posts marcados como `status: draft`; disclaimer visible; **validación obligatoria de Darla Karely** antes de marcar como `published` |

---

> **Handoff sugerido:** @implementer — Ejecutar Fase 0 primero (correcciones rápidas + verificación de prerender). Luego proceder con Fase 1+2A (SSG + Blog) antes de tocar componentes. Fase 1+2B (migración) es la más larga — empezar por Footer y Topbar en paralelo. Crear ADR-0001 para fusión Signals+Tailwind y ADR-0002 para CDK vs Material si no existen aún.