# Spec 0001 — Rediseño Portafolio Obstetra

**Estado:** Draft  
**Autor:** Arquitecto  
**Fecha:** 2026-06-10  
**Proyecto:** WebPortfolioWarmyMunay (Angular 19.1)

---

## 1. Problema

El portafolio actual de la obstetra presenta deudas técnicas y de diseño que limitan su rendimiento, accesibilidad, SEO y mantenibilidad: paleta rosa/fucsia genérica, ~2000 líneas de SCSS custom sin utilidades, Zone.js como change detection, blog hardcoded sin CMS, SSR mal configurado (outputMode static + RenderMode.Server), imágenes sin optimizar (5–12 MB), cero tests, y `lang="en"` en contenido 100% en español. El rediseño busca transformar el sitio en una landing profesional, rápida, accesible y con contenido SEO-optimizado.

---

## 2. Restricciones / Contexto

- **Stack obligado:** Angular 19.1, standalone components, despliegue en Netlify.
- **Equipo:** 1 desarrollador. Deadline flexible pero prioridad alta.
- **Contenido:** 15 posts existentes + 5 nuevos posts SEO. Todo en español.
- **Sin backend:** No hay CMS, no hay autenticación, no hay e-commerce.
- **SSR/SSG actual:** Express server + `outputMode: "static"` + `RenderMode.Server` — conflicto que debe resolverse.
- **Presupuesto de rendimiento:** LCP < 2.5s, FID < 100ms, CLS < 0.1 (Core Web Vitals "good").
- **Accesibilidad:** WCAG 2.1 AA.

---

## 3. Objetivos

1. **Rediseño visual** con nueva paleta cálida-profesional que reemplace la rosa/fucsia.
2. **Migrar a Signals** (desde Zone.js + CD Default), componente por componente.
3. **Sistema de estilos:** Tailwind v4 reemplazando ~2000 líneas de SCSS custom.
4. **Animaciones interactivas:** GSAP + ScrollTrigger con guards SSR.
5. **Ilustraciones animadas del hero:** Lottie (@lottiefiles/ngx-lottie).
6. **Blog en Markdown:** ngx-markdown + RenderMode.Prerender (NO Analog.js).
7. **SSG:** Resolver conflicto outputMode static + RenderMode.Server → Prerender.
8. **Contenido SEO:** 5 nuevos posts + meta tags + structured data + sitemap.
9. **Correcciones:** lang="es", eliminar @angular/forms, NgOptimizedImage, tests, CI/CD, Netlify.

---

## 4. Decisiones de Arquitectura

### 4.1. Orden de Migración: Fusión por componente (Signals + Tailwind en una sola pasada)

**Problema:** El plan inicial separaba Signals (fase 1) de Tailwind (fase 2), tocando cada componente dos veces.

**Opciones evaluadas:**

| | A. Fases separadas | B. Fusión por componente |
|---|---|---|
| **Cómo** | Fase 1: migrar todos los TS a Signals. Fase 2: reemplazar SCSS con Tailwind. | Por cada componente: migrar TS a Signals + reemplazar SCSS con Tailwind de una vez. |
| ✅ | Menor riesgo por cambio; cada fase es atómica. | Menor retrabajo total; cada componente se toca una sola vez. |
| ❌ | Cada componente se modifica dos veces; estado intermedio con Signals + colores rosa. | Diff más grande por componente; requiere más atención por PR. |

**Recomendación: B — Fusión por componente.**

Justificación: Con solo 5 componentes (Topbar, Footer, Home, Blog, BlogDetail), el costo de tocar cada uno dos veces es desproporcionado. La fusión permite eliminar la paleta rosa/fucsia de raíz en el primer componente migrado, evitando el estado intermedio donde Signals convive con colores viejos. El riesgo de diffs grandes se mitiga migrando de componente leaf → root (Footer → Topbar → BlogDetail → Blog → Home).

---

### 4.2. Angular Material 3 vs Angular CDK: Tailwind v4 + Angular CDK (puntual)

**Problema:** Evaluar si sumar Angular Material 3 o quedarse con Tailwind + CDK puntual.

**Opciones evaluadas:**

| | A. Tailwind v4 + Angular Material 3 | B. Tailwind v4 + Angular CDK puntual |
|---|---|---|
| **Cómo** | Instalar Material 3, usar componentes (button, card, dialog, etc.) con theming M3. | Usar Tailwind para todo el layout y estilos visuales. Usar CDK solo para overlays, scrolling, a11y. |
| ✅ | Componentes accesibles out-of-the-box; theming M3 con design tokens. | Máxima libertad visual; sin lucha contra estilos opinionados de Material; bundle más pequeño. |
| ❌ | Material impone estilos que hay que sobre-escribir para la paleta cálida; aumenta bundle; curva de theming M3; el sitio es landing/portfolio, no app data-heavy. | Hay que construir componentes accesibles manualmente (botones, cards, form elements) con ARIA. |

**Recomendación: B — Tailwind v4 + Angular CDK puntual.**

Justificación: El sitio es una landing/portfolio con identidad visual muy custom (paleta cálida profesional, animaciones GSAP, Lottie). Angular Material 3 aportaría componentes que requerirían sobre-escritura extensa para alinearse con la marca, generando CSS muerto y fricción de diseño. CDK proporciona las primitivas de comportamiento (overlay positioning, scroll management, focus trap) sin imponer estilos, que es exactamente lo que necesita un sitio con diseño custom. Los componentes interactivos simples (botones, cards, nav) se construyen con Tailwind + ARIA manual, que es trivial para la complejidad de este sitio.

---

### 4.3. SSG: RenderMode.Prerender + outputMode static

**Decisión:** Eliminar `RenderMode.Server` y el server Express. Configurar `RenderMode.Prerender` para todas las rutas (home + blog slugs). Esto permite despliegue estático en Netlify sin servidor Node.

**Justificación:** El contenido es 100% estático (landing + blog posts en markdown). No hay datos dinámicos por request. Prerender genera HTML estático en build time, eliminando la necesidad de un servidor Express y resolviendo el conflicto actual `outputMode: "static"` + `RenderMode.Server`.

---

### 4.4. Blog: Markdown con ngx-markdown + Prerender

**Decisión:** Migrar los 15 posts de `blog.data.ts` a archivos `.md` con frontmatter YAML. Usar `ngx-markdown` para renderizar. Las rutas de blog se prerenderizan en build time.

**Estructura:**
```
content/blog/
  como-entender-tu-ciclo-menstrual.md
  metodos-anticonceptivos-modernos.md
  ...
```

Cada archivo tiene frontmatter:
```yaml
---
title: "Cómo entender tu ciclo menstrual sin confusiones"
excerpt: "Aprende a identificar tus fases..."
image: "blog-post/post1.webp"
categories: ["salud-sexual-reproductiva"]
publishedAt: "2025-12-09"
featured: true
---
Contenido en markdown...
```

---

### 4.5. Animaciones: GSAP + ScrollTrigger con guards SSR

**Decisión:** Reemplazar `@angular/animations` y CSS keyframes con GSAP + ScrollTrigger. **Eliminar `@angular/animations` por completo** — no mantener dos sistemas de animación. Todas las animaciones se inicializan dentro de `afterNextRender()` o con guard `isPlatformBrowser()`. GSAP se registra como plugin global en `afterNextRender` para evitar ejecución en servidor.

**Justificación:** GSAP ofrece control granular de timelines, ScrollTrigger para animaciones basadas en scroll, y mejor rendimiento que @angular/animations para animaciones complejas. El guard SSR es obligatorio porque GSAP requiere DOM. **Nota de licencia:** GSAP es 100% gratis para uso comercial desde abril 2025 (Webflow/GreenSock acquisition). No hay restricción de licencia.

---

### 4.6. Zone.js: Mantener, migrar componentes a Signals

**Decisión:** Migrar todos los componentes a Signals (`signal()`, `computed()`, `effect()`, `input()`, `output()`), pero **mantener Zone.js** como change detection mechanism. NO migrar a `provideExperimentalZonelessChangeDetection()`.

**Justificación:** Este es el sitio en producción de una clienta real. `provideExperimentalZonelessChangeDetection()` sigue marcado como experimental en Angular 19, con riesgos conocidos en hidratación SSR y posibles cambios de API. Los beneficios de rendimiento reales vienen de la migración a Signals (reactividad granular, menos checks), no de eliminar Zone.js per se. Mantener Zone.js garantiza estabilidad en producción.

**Mejora futura:** Cuando Angular estabilice zoneless (esperado en 20.x), quitar Zone.js será un cambio de una línea: reemplazar `provideZoneChangeDetection()` por `provideExperimentalZonelessChangeDetection()` (o la API estable) y eliminar `zone.js` de polyfills. Documentar como deuda técnica conocida.

### 4.7. @angular/ssr: Verificar en implementación, no decidir ahora

**Decisión:** NO decidir ahora si se elimina `@angular/ssr` del package.json. Se elimina el server Express (`server.ts`), pero `@angular/platform-server` probablemente siga siendo necesario para el pipeline de prerender. Se verificará contra el build real en Fase 0 qué paquetes requiere `RenderMode.Prerender` con `outputMode: "static"`.

**Justificación:** Decidir prematuramente qué eliminar puede romper el build de prerender. Es una verificación empírica, no una decisión arquitectónica.

### 4.8. Paleta de Colores

| Token | Hex | Uso |
|---|---|---|
| **malva** (primario) | `#8B6F7C` | Headers, links, acentos principales |
| **arena** (acento) | `#C4A882` | Borders, badges, highlights sutiles |
| **salvia** (CTA) | `#5C7A6B` | Botones de acción, CTAs, links hover |
| **crema** (fondo) | `#F7F0EA` | Fondo de página, cards |
| **tierra** (texto) | `#2D2A27` | Texto body, headings |

**Reemplaza:** `#9c3f63`, `#7f2f4c`, `#ae567b`, `#b02875`, `#8a4565`, `#6d5960`, `#43363c`, `#fff9fb`, `#fffaf7`, `#fff6ef`, `#efe0e9`, `#d8c1cc`, `#f2d9e6`, etc.

---

## 5. Alcance Detallado

### 5.1. Fase 0 — Fundaciones y Correcciones

- [ ] Crear branch `feature/redisenio` desde `main`
- [ ] Corregir `lang="en"` → `lang="es"` en `src/index.html`
- [ ] Eliminar `@angular/forms` de `package.json` y de cualquier import
- [ ] Eliminar `@angular/animations` de `package.json` y de `app.config.ts` (`provideAnimations()`) — eliminar por completo, GSAP lo reemplaza
- [ ] Configurar Tailwind v4: instalar `tailwindcss` v4, crear `tailwind.config.ts` con paleta custom, configurar `@import "tailwindcss"` en `styles.scss`
- [ ] Instalar dependencias nuevas: `gsap` (licencia comercial gratuita), `@lottiefiles/ngx-lottie`, `ngx-markdown`, `marked`
- [ ] Configurar `angular.json`: agregar `tailwindcss` como stylesheet, ajustar budget si es necesario
- [ ] Crear archivo de design tokens CSS: `src/styles/tokens.css` con custom properties de la paleta nueva
- [ ] **Verificar build de prerender:** ejecutar `ng build` con `outputMode: "static"` y `RenderMode.Prerender` para confirmar qué paquetes se necesitan (`@angular/ssr`, `@angular/platform-server`, `express`). Documentar resultado y actualizar dependencias según corresponda

### 5.2. Fase 1 — SSG + Blog Markdown

- [ ] Crear directorio `content/blog/` con los 15 posts existentes migrados a `.md` con frontmatter
- [ ] Crear `BlogContentService` que lea archivos markdown en build time (para prerender) y los exponga como signals
- [ ] Crear función `getBlogSlugs()` para generar rutas estáticas de prerender
- [ ] Modificar `app.routes.server.ts`: cambiar `RenderMode.Server` → `RenderMode.Prerender` para todas las rutas
- [ ] Eliminar `src/server.ts` (ya no se necesita Express server)
- [ ] **NO eliminar `@angular/ssr` ni `express` todavía** — verificar primero contra el build de prerender (ver Fase 0). Decidir según resultado empírico
- [ ] Actualizar `app.routes.ts`: agregar resolver para `blog/:slug` que cargue el markdown
- [ ] Actualizar `BlogDetailComponent` para renderizar markdown con `ngx-markdown`
- [ ] Actualizar `BlogComponent` para consumir `BlogContentService` en lugar de `BLOG_POSTS` hardcoded
- [ ] Eliminar `blog.data.ts` y `blog.model.ts` (reemplazados por el servicio)
- [ ] Configurar `angular.json` assets para incluir `content/blog/**/*.md`
- [ ] Verificar que `ng build` genera HTML estático para todas las rutas

### 5.3. Fase 2 — Migración por Componente (Signals + Tailwind)

Orden: leaf → root (menor dependencia → mayor dependencia).

#### 5.3.1. FooterComponent

- [ ] Migrar TS: convertir propiedades estáticas a signals si aplica (el footer actual es estático, mínimo cambio)
- [ ] Reemplazar `footer.component.scss` con clases Tailwind en el template
- [ ] Aplicar nueva paleta (malva para fondo, crema para texto)
- [ ] Eliminar archivo `.scss` del componente

#### 5.3.2. TopbarComponent

- [ ] Migrar TS: `isMenuOpen` → `signal()`, `activeSection` → `signal()`, `showFab` → `signal()`
- [ ] Reemplazar `@HostListener('window:scroll')` con `afterNextRender` + `fromEvent` o `@HostListener` con signal
- [ ] Reemplazar `topbar.component.scss` con clases Tailwind
- [ ] Aplicar nueva paleta (malva para links activos, tierra para texto, crema para fondo)
- [ ] Eliminar archivo `.scss` del componente

#### 5.3.3. BlogDetailComponent

- [ ] Migrar TS: `post` → `signal()`, `currentSlug` → signal
- [ ] Reemplazar `blog-detail.component.scss` con clases Tailwind
- [ ] Integrar `ngx-markdown` para renderizar contenido
- [ ] Aplicar nueva paleta
- [ ] Eliminar archivo `.scss` del componente

#### 5.3.4. BlogComponent

- [ ] Migrar TS: `posts` → `signal()`, `recommended` → `computed()`, `categoryViews` → `computed()`, `railState` → `signal()`
- [ ] Reemplazar `blog.component.scss` con clases Tailwind
- [ ] Aplicar nueva paleta
- [ ] Eliminar archivo `.scss` del componente

#### 5.3.5. HomeComponent

- [ ] Migrar TS: `currentSlide` → `signal()`, `whoLinesVisible` → `signal()`, `copyStatus` → `signal()`, `loopedPackages` → `computed()`
- [ ] Reemplazar `IntersectionObserver` manual con GSAP ScrollTrigger
- [ ] Reemplazar `@angular/animations` trigger con GSAP timeline
- [ ] Reemplazar `home.component.scss` (~1194 líneas) con clases Tailwind
- [ ] Integrar Lottie para ilustraciones del hero
- [ ] Aplicar nueva paleta
- [ ] Eliminar archivo `.scss` del componente

#### 5.3.6. Limpieza Global

- [ ] Reemplazar `styles.scss` global (~56 líneas) con Tailwind + tokens CSS
- [ ] Eliminar `@import` de Google Fonts si Tailwind los maneja, o migrar a `@font-face` con `font-display: swap`
- [ ] **Mantener `provideZoneChangeDetection`** en `app.config.ts` — NO migrar a zoneless (decisión 4.6)
- [ ] **Mantener `zone.js`** en polyfills de `angular.json` — NO eliminar (decisión 4.6)
- [ ] Eliminar `provideAnimations()` de `app.config.ts`
- [ ] Verificar que todos los componentes usan Signals (`signal()`, `computed()`, `inject()`) pero Zone.js sigue activo como mecanismo de change detection

### 5.4. Fase 3 — Animaciones GSAP + Lottie

- [ ] Crear `src/app/shared/animations/gsap.service.ts` con inicialización en `afterNextRender`
- [ ] Crear `src/app/shared/animations/scroll-animations.ts` con triggers reutilizables (fade-in, slide-up, parallax)
- [ ] Implementar animaciones del hero: fade entre slides, entrada de texto escalonada
- [ ] Implementar animaciones de secciones: reveal on scroll para "Quién soy", servicios, paquetes, testimonios, contacto
- [ ] Integrar Lottie en hero: crear componente `HeroLottieComponent` con `@lottiefiles/ngx-lottie`
- [ ] Guard SSR: todas las animaciones se inicializan en `afterNextRender` o `isPlatformBrowser`
- [ ] Eliminar CSS `@keyframes` restantes (heroFadeUp, heroBgFloat, heroBgFadeA/B)

### 5.5. Fase 4 — Contenido SEO + Nuevos Posts

- [ ] Crear 5 nuevos posts en markdown:
  - [ ] `plan-de-parto.md` — Plan de parto: qué es, cómo elaborarlo, derechos de la paciente
  - [ ] `control-prenatal-domicilio-quito.md` — Control prenatal a domicilio en Quito: beneficios, cobertura, qué incluye
  - [ ] `senales-de-alarma-embarazo.md` — Señales de alarma durante el embarazo: cuándo acudir a urgencias
  - [ ] `lactancia-primeras-72-horas.md` — Lactancia en las primeras 72 horas: calostro, agarre, frecuencia
  - [ ] `bolsa-de-maternidad.md` — Bolsa de maternidad: lista completa para el parto
- [ ] Agregar meta tags SEO por página: `<title>`, `<meta name="description">`, Open Graph, Twitter Card
- [ ] Agregar structured data (JSON-LD): `MedicalBusiness`, `BlogPosting`, `BreadcrumbList`
- [ ] Generar `sitemap.xml` en build time
- [ ] Agregar `robots.txt`

### 5.6. Fase 5 — Optimización de Imágenes

- [ ] Eliminar archivos `.jpg` y `.JPEG` originales de `public/` (mantener solo `.webp`)
- [ ] Agregar `NgOptimizedImage` a todos los `<img>` del proyecto
- [ ] Especificar `width` y `height` en todas las imágenes para evitar CLS
- [ ] Agregar `priority` al hero image (LCP)
- [ ] Configurar `IMAGE_CONFIG` provider con breakpoints responsive
- [ ] Verificar que todas las imágenes tienen `alt` descriptivo (accesibilidad)

### 5.7. Fase 6 — Tests + CI/CD + Deploy

- [ ] Crear tests unitarios mínimos para cada componente (al menos smoke test: crea sin errores)
- [ ] Crear tests para `BlogContentService` (carga de markdown, frontmatter parsing)
- [ ] Crear tests para `slugFromTitle` y utilidades del blog
- [ ] Configurar `karma.conf.js` o migrar a Jest (según preferencia)
- [ ] Crear `.github/workflows/ci.yml`: lint → test → build → prerender
- [ ] Crear `netlify.toml` con configuración de deploy:
  ```toml
  [build]
    command = "ng build"
    publish = "dist/dportafolio/browser"
  
  [[redirects]]
    from = "/*"
    to = "/index.html"
    status = 200
  ```
- [ ] Verificar que `ng build` con `outputMode: "static"` genera el sitio prerenderizado correctamente

---

## 6. Estructura de Archivos (Post-Migración)

```
src/
├── app/
│   ├── app.component.ts              (Signals + Zone.js CD)
│   ├── app.config.ts                 (Signals, router, hydration, provideZoneChangeDetection)
│   ├── app.routes.ts                 (lazy loading, blog resolver)
│   ├── app.routes.server.ts          (RenderMode.Prerender)
│   ├── home/
│   │   ├── home.component.ts         (Signals + GSAP)
│   │   └── home.component.html        (Tailwind classes)
│   ├── blog/
│   │   ├── blog.component.ts         (Signals)
│   │   ├── blog.component.html        (Tailwind classes)
│   │   ├── blog-detail.component.ts   (Signals + ngx-markdown)
│   │   └── blog-detail.component.html (Tailwind classes)
│   ├── shared/
│   │   ├── topbar/topbar.component.ts  (Signals)
│   │   ├── footer/footer.component.ts
│   │   └── animations/
│   │       ├── gsap.service.ts
│   │       └── scroll-animations.ts
│   └── content/
│       └── blog-content.service.ts     (lee .md, expone signals)
├── content/
│   └── blog/
│       ├── como-entender-tu-ciclo-menstrual.md
│       ├── metodos-anticonceptivos-modernos.md
│       ├── ... (15 existentes + 5 nuevos)
│       └── bolsa-de-maternidad.md
├── styles/
│   ├── tokens.css                     (custom properties de paleta)
│   └── tailwind.css                   (directivas Tailwind v4)
├── index.html                         (lang="es")
└── main.ts                            (bootstrap standalone)
```

---

## 7. Dependencias Nuevas

| Paquete | Propósito |
|---|---|
| `tailwindcss` v4 | Sistema de estilos utilitarios |
| `gsap` | Animaciones y timelines |
| `@lottiefiles/ngx-lottie` | Ilustraciones animadas del hero |
| `ngx-markdown` | Renderizado de markdown en blog |
| `marked` | Parser markdown (peer dep de ngx-markdown) |

**Dependencias eliminadas:**

| Paquete | Razón |
|---|---|
| `@angular/animations` | Reemplazado por GSAP (eliminación completa, no mantener dos sistemas) |
| `@angular/forms` | Sin uso en el proyecto |

**Dependencias a verificar (Fase 0):**

| Paquete | Nota |
|---|---|
| `@angular/ssr` + `express` | Se elimina `server.ts` (Express server). Se verifica en Fase 0 si `@angular/ssr` y `express` son necesarios para el pipeline de prerender. Decidir según resultado empírico. |

**Dependencias que se mantienen (decisión explícita):**

| Paquete | Razón |
|---|---|
| `zone.js` | Se mantiene como change detection mechanism. Los componentes migran a Signals, pero Zone.js sigue activo. Eliminar Zone.js queda como mejora futura para Angular 20.x (cambio de una línea). |

---

## 8. Criterios de Aceptación

### 8.1. Rendimiento (Core Web Vitals)

- [ ] **LCP < 2.5s** en móvil (medido con Lighthouse CI en Netlify deploy preview)
- [ ] **FID < 100ms** (o INP < 200ms como métrica moderna)
- [ ] **CLS < 0.1** (sin layout shifts por imágenes sin dimensiones)
- [ ] **Bundle JS < 200KB** gzipped (sin @angular/animations; Zone.js se mantiene)
- [ ] **Imágenes:** todas en WebP, tamaño total < 500KB para above-the-fold

### 8.2. Accesibilidad (WCAG 2.1 AA)

- [ ] Todas las imágenes tienen `alt` descriptivo
- [ ] Contraste de color ≥ 4.5:1 para texto normal, ≥ 3:1 para texto grande (verificar con nueva paleta)
- [ ] Navegación completa por teclado (focus visible, skip links)
- [ ] Landmarks semánticos (`<nav>`, `<main>`, `<footer>`, `<article>`)
- [ ] `lang="es"` correcto en `<html>`
- [ ] ARIA labels en botones de interacción (carousel, scroll, menú móvil)

### 8.3. SEO

- [ ] Cada página tiene `<title>` y `<meta name="description">` únicos
- [ ] Open Graph tags (`og:title`, `og:description`, `og:image`, `og:url`)
- [ ] JSON-LD structured data: `MedicalBusiness` en home, `BlogPosting` en cada post
- [ ] `sitemap.xml` generado en build time
- [ ] `robots.txt` presente
- [ ] URLs canónicas sin trailing slash

### 8.4. Funcionalidad

- [ ] Blog lista 20 posts (15 existentes + 5 nuevos) renderizados desde markdown
- [ ] Navegación entre posts funciona con URLs slug
- [ ] Carousel del hero funciona con GSAP (sin @angular/animations)
- [ ] Animaciones de scroll funcionan en browser (no en SSR)
- [ ] Lottie se renderiza en hero (con fallback para SSR)
- [ ] Menú móvil funciona (hamburger toggle)
- [ ] WhatsApp FAB funciona y es visible en móvil
- [ ] Formulario de contacto muestra datos (no envía — sin backend)

### 8.5. Despliegue

- [ ] `ng build` genera sitio estático prerenderizado sin errores
- [ ] Netlify deploy exitoso con `netlify.toml`
- [ ] Todas las rutas (home, blog, blog/:slug) responden con HTML prerenderizado
- [ ] No hay servidor Express en producción

### 8.6. Código

- [ ] Cero archivos `.scss` de componentes (todo Tailwind en templates)
- [ ] Cero referencias a paleta rosa/fucsia (`#9c3f63`, `#7f2f4c`, etc.)
- [ ] Cero uso de `@angular/animations`
- [ ] Cero uso de `@angular/forms`
- [ ] Zone.js presente como change detection (mejora futura: eliminar cuando Angular zoneless sea estable)
- [ ] `blog.data.ts` eliminado (reemplazado por markdown)
- [ ] Todos los componentes usan Signals (`signal()`, `computed()`, `inject()`) con Zone.js como mecanismo de CD
- [ ] Tests pasan en CI

---

## 9. Riesgos y Mitigaciones

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Zoneless change detection inestable en Angular 19 | Alto | **Decisión: NO migrar a zoneless.** Mantener Zone.js + `provideZoneChangeDetection`. Los componentes migran a Signals para reactividad granular, pero Zone.js sigue como mecanismo de CD. Eliminar Zone.js queda como mejora futura para Angular 20.x (cambio de una línea). |
| GSAP + SSR: errores de hidratación | Medio | Todas las animaciones GSAP se inicializan en `afterNextRender()`. Verificar que el HTML prerenderizado no tiene estilos de animación inline. |
| Tailwind v4 aún en beta/RC | Medio | Usar la versión estable más reciente. Si hay breaking changes, bloquear versión en `package.json`. |
| Lottie no renderiza en SSR | Bajo | Usar `@lottiefiles/ngx-lottie` con `*ngIf="isBrowser"` o `afterNextRender`. El prerender muestra placeholder estático. |
| Migración de blog.data.ts a markdown pierde datos | Alto | Script de migración automatizado + verificación manual de los 15 posts. Mantener `blog.data.ts` en git hasta confirmar la migración. |
| Bundle size aumenta con GSAP | Medio | Usar GSAP modular (importar solo `gsap` + `ScrollTrigger`). Tree-shake el resto. Verificar con `source-map-explorer`. |
| Paleta nueva no tiene contraste suficiente | Medio | Verificar contraste WCAG AA con herramienta (ej. contrast-ratio.com) antes de implementar. Ajustar si es necesario. |

---

## 10. Plan de Salida (Rollback)

Si la migración a Signals presenta problemas críticos:
1. Los componentes ya usan Zone.js como mecanismo de CD — no hay rollback necesario para CD.
2. Si un componente específico falla con Signals, se puede revertir a propiedades tradicionales con `@Input`/`@Output` manteniendo Zone.js.

Si GSAP presenta problemas de hidratación SSR:
1. Revertir a `@angular/animations` para transiciones simples.
2. Mantener GSAP solo para ScrollTrigger (animaciones de scroll).

Si Tailwind v4 presenta breaking changes:
1. Fijar versión en `package.json`.
2. Migrar a Tailwind v3 si v4 no es estable.
3. Alternativa: mantener SCSS modular con variables CSS de la nueva paleta.

**Nota:** Zone.js se mantiene en todos los escenarios. No hay rollback de zoneless porque no se migra a zoneless.

---

## 11. Diagrama de Arquitectura

```mermaid
graph TB
    subgraph "Build Time"
        MD[content/blog/*.md] --> BCS[BlogContentService]
        BCS --> PRERENDER[RenderMode.Prerender]
        PRERENDER --> STATIC[Static HTML + JSON]
    end

    subgraph "Runtime Browser"
        APP[AppComponent] --> TOPBAR[TopbarComponent<br/>Signals]
        APP --> ROUTER[RouterOutlet]
        ROUTER --> HOME[HomeComponent<br/>Signals + GSAP + Lottie]
        ROUTER --> BLOG[BlogComponent<br/>Signals]
        ROUTER --> DETAIL[BlogDetailComponent<br/>Signals + ngx-markdown]
        APP --> FOOTER[FooterComponent<br/>Signals]
        
        HOME --> GSAP_SVC[GsapService<br/>afterNextRender]
        HOME --> LOTTIE[HeroLottieComponent<br/>afterNextRender]
        DETAIL --> MD_SVC[BlogContentService<br/>Signal-based]
    end

    subgraph "Deploy"
        STATIC --> NETLIFY[Netlify CDN]
    end

    style GSAP_SVC fill:#5C7A6B,color:#fff
    style LOTTIE fill:#C4A882,color:#2D2A27
    style BCS fill:#8B6F7C,color:#fff
    style PRERENDER fill:#5C7A6B,color:#fff
```

```mermaid
flowchart LR
    subgraph "Paleta Nueva"
        MALVA[malva<br/>#8B6F7C<br/>Primario]
        ARENA[arena<br/>#C4A882<br/>Acento]
        SALVIA[salvia<br/>#5C7A6B<br/>CTA]
        CREMA[crema<br/>#F7F0EA<br/>Fondo]
        TIERRA[tierra<br/>#2D2A27<br/>Texto]
    end

    style MALVA fill:#8B6F7C,color:#fff
    style ARENA fill:#C4A882,color:#2D2A27
    style SALVIA fill:#5C7A6B,color:#fff
    style CREMA fill:#F7F0EA,color:#2D2A27
    style TIERRA fill:#2D2A27,color:#F7F0EA
```

---

## 12. Out of Scope

- Headless CMS (Contentful, Strapi, etc.)
- Autenticación / login
- Backend nuevo o API
- E-commerce / reservas online
- PWA / Service Workers
- Internacionalización (i18n)
- Dark mode
- Analytics / tracking (Google Analytics, etc.)

---

> **Handoff sugerido:** @implementer — Ejecutar las fases del spec en orden. Empezar por Fase 0 (fundaciones) y Fase 1 (SSG + blog markdown) antes de tocar componentes. Luego Fase 2 (migración por componente de leaf a root). Crear ADR-0001 para la decisión de fusión Signals+Tailwind y ADR-0002 para CDK vs Material.