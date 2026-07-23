# Spec 0002 — Hardening Lighthouse (a11y + perf + seguridad)

**Estado:** Draft
**Autor:** Arquitecto (delegación del orquestador)
**Fecha:** 2026-07-22
**Proyecto:** WebPortfolioWarmyMunay (Angular 19.2)
**Origen:** Reporte Lighthouse sobre `https://obs-darla-tamayo.netlify.app`

---

## 1. Problema

El último reporte de Lighthouse (capturado en `proximo-spec.md`, archivo temporal) muestra scores decentes (Performance 94, Accesibilidad 96, Buenas prácticas 100) **pero contiene varios hallazgos graves** que afectan a usuarios reales y a la postura de seguridad del sitio:

### 1.1. Críticos (impacto directo en usuarios)

- **4 recursos devolviendo HTTP 500 en consola** (Best Practices):
  - `/home-general/who.webp`
  - `/home-header/Slide2img.webp`
  - `/chunk-BIAKWKCO.js`
  - `/chunk-IIH7LEYX.js`

  Los archivos sí existen en `public/` y en el `dist/` actual (`who.webp` 314 KB, `Slide2img.webp` 43 KB) y los chunks listados **no son del build actual** (los chunks reales son `chunk-3FH4OEAZ`, `chunk-6MDQTQU3`, etc.). **Conclusión:** el CDN de Netlify está sirviendo un deploy stale / huérfano. La home carga con imágenes rotas en la grilla del hero y, peor, con chunks JS que faltan → posible **JS no funcional** en la primera carga.

- **Sin headers de seguridad** (`netlify.toml:1-11` no declara `[[headers]]`):
  - **CSP** ausente → ventana abierta a XSS.
  - **COOP** ausente → falta aislamiento cross-origin.
  - **XFO / `frame-ancestors`** ausente → vulnerable a clickjacking.
  - **Trusted Types** no declarado → DOM-XSS sin mitigación.

  Severidad **Alta** en Lighthouse. Combinado con contenido sanitizado de pacientes en el futuro, es un riesgo crítico.

- **Email del footer ofuscado por Cloudflare** (`src/app/shared/footer/footer.component.html:23`):
  ```html
  <li><a href="/cdn-cgi/l/email-protection#620603100e030e17080722050f030b0e4c010d0f">
    <span class="__cf_email__" data-cfemail="...">darla.luje&#64;gmail.com</span>
  </a></li>
  ```
  El `<a>` apunta a `/cdn-cgi/l/email-protection#...` (ruta interna de Cloudflare) **no a `mailto:`**. Sin el script `__cf_email__()` cargado, el enlace está **roto**: clic no abre el cliente de correo. Lighthouse lo reporta como elemento de navegación sin destino accesible.

### 1.2. Graves (accesibilidad + UX)

- **CLS 0.024 por web fonts** (3 woff2 desde `fonts.gstatic.com`, ~95 KiB):
  - Causa: el h1 y los chips cambian de tamaño al cargar la fuente `Libre Caslon Display` y `Hanken Grotesk` (la CSS ya tiene `font-display:swap` pero no hay `size-adjust` en el fallback).
  - Reportado por Lighthouse en `Layout shift elements` con score 0.024 (umbral "good" < 0.1 pero preocupante).

- **Contraste insuficiente**, concentrado en `--arena`:
  - `.idx` (`#C4A882` arena sobre `#F7F0EA` cream → **2.01:1**, falla AA y AA-large)
  - `.idx` (arena sobre `#EDE5DC` cream-alt → **1.82:1**, falla AA y AA-large)
  - `.svc__n` (arena sobre cream, 2rem = texto grande → **2.01:1**, falla AA-large 3:1)
  - `.pkg__tag` (`#5C7A6B` salvia sobre cream → **4.18:1**, falla AA 4.5:1; pasa AA-large)
  - `.pkg__tag` (salvia sobre cream-alt → **3.78:1**, falla AA 4.5:1; pasa AA-large)
  - `.cm small` (`#D8C3A0` arena-soft sobre `#6B4F5C` malva-700 → **4.22:1**, falla AA 4.5:1)

  Pares que **ya cumplen AA** y no requieren cambio (se listan para evitar retrabajo): `.tst__who span` y `.pkg__sub` (`#6B6560` tierra-muted sobre cream-alt → **4.61:1**), tierra-muted sobre cream (**5.09:1**), malva-700 sobre cream (**6.42:1**) y sobre cream-alt (**5.81:1**), arena-soft sobre tierra (**8.31:1**), tierra sobre cream (**12.64:1**).

  Calculado con luminancia relativa WCAG (fórmula sRGB de WCAG 2.1). De los 15 pares críticos auditados, **9 pasan AA y 6 fallan**; los 6 fallos involucran `--arena`, `--salvia` o `--arena-soft`.

- **Jerarquía de headings rota**: 10 `<h4>` huérfanos (sin `<h3>` padre) en:
  - `home.component.html:125-129` (5 etapas en `#etapas`)
  - `home.component.html:286` ("Mi cobertura" en `#contacto`)
  - `home.component.html:306-309` (4 políticas en `#politicas`)

  Lighthouse marca "Los elementos de encabezado no están ordenados en una secuencia descendente" → rompe navegación asistiva y la semántica SEO.

- **M5 — `llms.txt` ausente**: navegadores de IA y crawlers nuevos no tienen guía del sitio. El reporte `Navegación con agentes` lo marca como faltante.

### 1.3. Medios (performance)

- **Imágenes sobredimensionadas** (ahorro estimado **13 KiB**):
  - `shared/logowpp.webp` 128×128 → se muestra a 20×20 en `.btn--wa` (`styles.scss:61`).
  - `shared/ginecologia_logo.webp` 128×128 → se muestra a 44×44 en `.brand img` (`styles.scss:78`).

  Verificado con `file public/shared/*.webp` → ambos son 128×128 reales. Lighthouse sugiere servir variantes más pequeñas.

- **Tarea larga de 782 ms al boot** (main-thread, empieza a 51 ms tras navegación):
  - Causa probable: `provideMarkdown()` (ngx-markdown) cargado eagerly en `app.config.ts:37` aunque solo se usa en `/blog/:slug`. Es la **única** de las tres deps que sí entra en el bundle inicial.
  - `gsap` y `lottie-web` **no explican esta tarea larga**: ambas se cargan con `import()` dinámico (`gsap.service.ts:17-18` y `app.config.ts:40`), así que webpack/esbuild las emite en chunks aparte que, sin consumidores, nunca se descargan ni se ejecutan. Son código muerto en `package.json`, no peso en el arranque.
  - **Pendiente de diagnóstico:** el origen real de los 782 ms no está confirmado. Antes de atribuirlo, medir con `ng build --stats-json` + `source-map-explorer` y un perfil de DevTools Performance sobre el deploy. Si tras T0014 la tarea larga persiste, reabrir el análisis en lugar de darlo por resuelto.
  - Verificado con `grep -rn 'gsap\|lottie\|MarkdownComponent' src/`.

### 1.4. Bajo (informativo, no se actúa)

- DOM 335 elementos, profundidad 11 (umbral "good" hasta 1500 / 32) → **dentro de rango**, no requiere refactor.
- Features "Newly Available" (`backdrop-filter`, `scrollbar-width`, `masks`) — el proyecto ya tiene fallbacks.
- 10 auditorías manuales de a11y (revisar con NVDA/VoiceOver).
- 1 auditoría manual SEO (datos estructurados).

---

## 2. Restricciones / Contexto

- **Stack actual:** Angular 19.2 con SSR/prerender (`app.routes.server.ts`), standalone components, sin NgModules, Tailwind v4 disponible pero la app aún usa SCSS custom.
- **Despliegue:** Netlify (`netlify.toml`). El sitio público es `obs-darla-tamayo.netlify.app`. SPA con prerender (no hay server runtime en el edge).
- **Sin backend** ni autenticación. El sitio es contenido estático + blog markdown (26 posts en `public/blog/*.md`).
- **Cloudflare Email Protection** está activo en el dominio (configurado fuera del repo, en el panel de Cloudflare) y está re-ofuscando el email en cada deploy. Esto **no es modificable desde el código** sin acción en el dashboard.
- **Políticas de marca:** la paleta cálida (`arena`, `salvia`, `malva`, `cream`, `tierra`) está definida en `src/styles.scss:1-7` y aprobada en Spec 0001. Cualquier cambio de tono debe mantener la identidad visual "warm/cálida profesional".
- **Presupuesto:** Performance ≥ 95, Accesibilidad = 100, Buenas prácticas = 100, SEO = 100. Core Web Vitals "good" (LCP < 2.5 s, CLS < 0.1, INP < 200 ms).
- **Accesibilidad objetivo:** WCAG 2.1 AA estricto (4.5:1 texto normal, 3:1 texto grande ≥ 18 pt o 14 pt bold).
- **Idiomas:** español (es-EC). Sin i18n.
- **Equipo:** 1 desarrollador. Cambios deben ser revisables en PRs < 300 líneas cada uno.

---

## 3. Objetivos

1. **Eliminar los 4 errores 500** (imágenes y chunks stale en Netlify).
2. **Endurecer la postura de seguridad** con CSP, COOP, XFO y permisos restrictivos en `netlify.toml`.
3. **Llevar Accesibilidad a 100** corrigiendo los 6 pares que fallan WCAG AA (de 15 auditados) y la jerarquía de headings (10 `<h4>` → `<h3>`).
4. **Reducir CLS a < 0.01** con `size-adjust`/`ascent-override` en el fallback de fuentes + preload del woff2 crítico.
5. **Bajar el bundle inicial** moviendo `provideMarkdown()` al lazy route del blog (único de los tres que pesa en el arranque) y **limpiar deps muertas** (gsap, lottie-web, ngx-lottie) por higiene de dependencias, no por peso.
6. **Optimizar imágenes críticas** regenerando los dos logos a su tamaño de display real (32×32 y 64×64) y añadiendo `width`/`height`/`loading`.
7. **Añadir `llms.txt`** mínimo para la categoría "Navegación con agentes".
8. **Restaurar el `mailto:` funcional** en el footer y desactivar la ofuscación on-wire en Cloudflare.

---

## 4. Decisiones de Arquitectura

### 4.1. Orden de ejecución por severidad × facilidad

**Problema:** Hay hallazgos críticos, graves, medios y bajos mezclados. Resolver todo en paralelo es ineficiente y abre la puerta a regresiones.

**Opciones evaluadas:**

| | A. Resolver por categoría Lighthouse | B. Resolver por severidad × facilidad |
|---|---|---|
| **Cómo** | Agrupar por Performance / A11y / Best Practices / SEO y resolver cada categoría completa. | Wave 1 (críticos + triviales) → Wave 2 (importantes) → Wave 3 (backlog). |
| ✅ | Trazabilidad directa con el reporte. | Desbloquea rápido lo urgente, deja tests estables pronto. |
| ❌ | Performance toca 4 archivos, A11y otros 4 — PRs entrelazados; wave 1A11y puede romper contraste que wave 2A2M asume. | Hay que numerar hallazgos para que las dependencias crucen waves. |

**Recomendación: B — Por severidad × facilidad.**

Justificación: los 4 hallazgos "críticos" (C1, C2, email obfuscation, M4 heading) son **independientes entre sí** y pueden mergearse en commits separados, cada uno con su test. Wave 2 ataca mejoras que requieren refactor de providers (B1) o regenerar assets (M3), donde un commit grande por hallazgo es preferible a PRs minúsculos. Wave 3 son mejoras continuas sin presión.

### 4.2. CSP con `unsafe-inline` en `style-src` (no nonces/hashes)

**Problema:** Lighthouse marca "CSP eficaz contra XSS". Implementar CSP estricto con nonces por request en Angular 19 SSR/prerender requiere middleware de plataforma que no aplica al modelo de Netlify static.

**Opciones evaluadas:**

| | A. CSP estricta con nonces por request | B. CSP permisiva con `unsafe-inline` en `style-src` |
|---|---|---|
| **Cómo** | Generar nonce por render, inyectar en cada `<style>` y `<script>`. | `'self' 'unsafe-inline' 'unsafe-eval'` en scripts y styles, restrictivo en connect-src/img-src. |
| ✅ | Máxima protección XSS. | Compatible con Angular 19 prerender sin runtime; baja fricción; cubre 90% de vectores XSS prácticos. |
| ❌ | Requiere runtime server-side (no aplica a static + Netlify); cambia arquitectura. | `<style>` inline sigue siendo vector XSS si un atacante puede inyectar HTML. |

**Recomendación: B — CSP permisiva (con scope mínimo).**

Justificación: el modelo de despliegue es prerender estático + Netlify edge. Implementar nonces requeriría un runtime server (Express/Functions) que añadiría coste y complejidad desproporcionados al riesgo actual (sitio de portafolio sin inputs de usuario, sin auth). La CSP con `'unsafe-inline'` en `style-src` (necesario por los `[style.background-image]` de Angular) y restrictivo en `script-src`, `connect-src`, `frame-src` cierra los vectores prácticos. **Anotar como deuda:** si el sitio pasa a manejar datos de pacientes o autenticación, migrar a nonces (ADR-0003 futuro).

### 4.3. `provideMarkdown()` solo en el lazy route del blog

**Problema:** `provideMarkdown()` está en el root provider (`app.config.ts:37`). Aunque `BlogDetailComponent` está code-split (`loadComponent` en `app.routes.ts:10`), ngx-markdown y marked se incluyen en el bundle inicial porque el provider se evalúa eagerly.

**Opciones evaluadas:**

| | A. Mantener global | B. Scoped al lazy route `/blog/:slug` |
|---|---|---|
| **Cómo** | Provider en root. | Quitar de `app.config.ts`, agregar `providers: [provideMarkdown()]` en el `@Component` de `BlogDetailComponent`. |
| ✅ | Simple. | ngx-markdown + marked salen del bundle inicial (marked ~35 KB min, ~12 KB gz; medir el delta real con `source-map-explorer` antes y después); es la hipótesis más plausible del long task de 782 ms, a confirmar con perfil. |
| ❌ | Bundle inicial paga por un feature que solo usa el 5% de las sesiones. | Migración de provider requiere tocar 2 archivos; test que verifique lazy loading. |

**Recomendación: B — Scoped al lazy route.**

Justificación: el patrón estándar de Angular 19 standalone para providers de feature es route-scoped. `BlogDetailComponent` ya está en su propio chunk lazy; alinear el provider con el chunk da máximo beneficio de code splitting. Beneficio medible: la home (que es el LCP crítico) no paga el coste de marked.

### 4.4. Eliminación de `gsap` y `lottie-web` como código muerto

**Problema:** `package.json` declara `gsap`, `lottie-web` y `ngx-lottie` pero **no hay consumidores en runtime** (verificado por grep). Ambas se referencian solo mediante `import()` dinámico, así que **no están en el bundle inicial** — el coste no es de arranque, sino de mantenimiento y de superficie de auditoría de dependencias.

**Opciones evaluadas:**

| | A. Mantener deps "por si acaso" | B. Eliminar deps + archivos muertos |
|---|---|---|
| **Cómo** | Dejar `package.json` y `app.config.ts` como están. | `npm uninstall gsap lottie-web ngx-lottie` + borrar `shared/animations/gsap.service.ts` + quitar `provideLottieOptions` de `app.config.ts` + actualizar `home.component.spec.ts` que importa el provider. |
| ✅ | Cero riesgo de regresión. | Elimina ~3 deps y sus chunks huérfanos del `dist/` (sin impacto medible en el bundle inicial, que no las incluye); menos superficie de mantenimiento y de escaneo de vulnerabilidades. |
| ❌ | Bundle inicial más pesado; vuln scanner seguirá marcando deps no usadas. | Si en el futuro se quiere GSAP/Lottie, hay que reinstalar y reconectar. |

**Recomendación: B — Eliminar.**

Justificación: deps sin consumidores en runtime **son** código muerto por definición. El proyecto puede reintroducirlas con un `npm install` cuando haya caso de uso real. Mantenerlas "por si acaso" viola YAGNI y aumenta la superficie de auditoría de seguridad. **No** se justifica por performance de arranque: al ser dynamic imports, su eliminación no cambia el bundle inicial.

---

## 5. Alcance

### 5.1. Incluido (Wave 1 — crítico + fácil, ~3-4 h)

- **C1** Diagnosticar y resolver los 4 errores 500 (forzar redeploy limpio, paths relativos en lugar de absolutos).
- **C2** Añadir `[[headers]]` en `netlify.toml` con CSP, COOP, XFO, Permissions-Policy, HSTS, cache-control.
- **Email ofuscado** Reemplazar el `<span class="__cf_email__">` en `footer.component.html:23` por un `mailto:` limpio. Documentar acción manual en Cloudflare dashboard.
- **M4** Cambiar 10 `<h4>` → `<h3>` en `home.component.html:125-129, 286, 306-309`. Actualizar selectores CSS en `styles.scss:163, 217, 226`.
- **M2** Ajustar `--arena-soft`, `--salvia`/`--salvia-700` y `--tierra-muted` en `src/styles.scss:3-6` e introducir un token de texto dedicado `--arena-text` (`--arena` no puede oscurecerse lo suficiente sin perder su rol decorativo), para que los 15 pares pasen WCAG AA.
- **M5** Crear `public/llms.txt` con H1, secciones y enlaces a los 26 posts.

### 5.2. Incluido (Wave 2 — importante, ~4-6 h)

- **M3** Regenerar `public/shared/logowpp.webp` a 32×32 y `public/shared/ginecologia_logo.webp` a 64×64 (incluyendo variantes `.avif`). Añadir `width`/`height`/`loading` a los `<img>` correspondientes.
- **M1** Añadir `size-adjust`/`ascent-override` en `src/styles.scss` para los fallbacks de Caslon y Hanken. Considerar preload del woff2 crítico.
- **B1** Eliminar `gsap`/`lottie-web`/`ngx-lottie`. Mover `provideMarkdown()` a `BlogDetailComponent` providers.

### 5.3. Incluido (Wave 3 — backlog, opcional)

- **B2** DOM depth 11: documentar pero no refactorizar (score OK).
- **PWA** Crear `public/manifest.webmanifest` con íconos 192/512 (mejora Best Practices, no Lighthouse Performance).

### 5.4. NO incluido (out of scope)

- Trusted Types (deuda futura — ver §4.2).
- Refactor del componente home para usar `@defer` blocks (alto riesgo, sin evidencia de que mejore TBT en este sitio).
- Cambiar a Angular Image directive (`NgOptimizedImage`) — aplazado, las imágenes son pocas y se sirven manualmente.
- Implementar dark mode.
- Internacionalización (i18n).
- Analytics / tracking.
- Cambios de paleta visual más allá del ajuste de contraste mínimo.

---

## 6. Criterios de Éxito

### 6.1. Scores Lighthouse (objetivo verificable)

| Categoría | Antes | Objetivo | Cómo verificar |
|---|---|---|---|
| Performance | 94 | ≥ 95 | Lighthouse CI en Netlify preview deploy |
| Accesibilidad | 96 | 100 | Mismo |
| Buenas prácticas | 100 | 100 (sin errores 500) | Mismo |
| SEO | "2/3" | 100 | Mismo |
| Navegación con agentes | sin llms.txt | llms.txt válido (H1 + secciones) | `curl https://obs-darla-tamayo.netlify.app/llms.txt` |

### 6.2. Métricas web (Core Web Vitals "good")

- **CLS** < 0.01 (ahora 0.024)
- **LCP** < 2.0 s (ahora retardo de render del elemento 160 ms)
- **TBT** < 150 ms (ahora 1 tarea de 782 ms)

### 6.3. Seguridad

- CSP activa sin reportar violaciones propias en consola.
- Email del footer funciona con clic normal (`mailto:` abre cliente de correo).
- Headers presentes en `curl -I`:
  ```
  Content-Security-Policy: default-src 'self'; ...
  X-Frame-Options: DENY
  Cross-Origin-Opener-Policy: same-origin
  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
  ```

### 6.4. Accesibilidad

- 0 errores `axe-core` o `pa11y-ci` en producción.
- Contraste verificado con WebAIM Contrast Checker en los 15 pares identificados en §1.2 (los 6 fallidos + los 9 que ya cumplen, para detectar regresiones).
- Headings secuenciales: h1 → h2 → h3 sin saltos.

---

## 7. Dependencias entre hallazgos

```
Wave 1 ─────────────────────────────────────────────────────────
  C1 (redeploy)            ─ sin deps, se puede ejecutar primero
  C2 (headers)             ─ independiente; mejor deployar después de C1
  Email obfuscation        ─ independiente
  M4 (headings)            ─ independiente; toca 1 archivo
  M2 (contraste)           ─ independiente; toca 1 archivo
  M5 (llms.txt)            ─ independiente

Wave 2 ─────────────────────────────────────────────────────────
  M3 (imágenes)            ─ depende de regenerar assets (puede ir en cualquier momento)
  M1 (CLS / fuentes)       ─ independiente; el size-adjust no rompe nada
  B1 (eliminar deps)       ─ INDEP de M1/M3 pero rompe 1 test
                              ├─ quitar gsap.service.ts
                              ├─ quitar provideLottieOptions de app.config.ts
                              ├─ quitar provideMarkdown del root, agregar a BlogDetailComponent
                              └─ actualizar home.component.spec.ts
```

Las Wave 1 pueden mergear en cualquier orden. Wave 2 puede ir en paralelo si se hace en PRs separados.

---

## 8. Riesgos

### 8.1. C2 — CSP rompe el build de prerender

**Riesgo:** Si la CSP incluye directivas incompatibles con Angular CLI critical CSS o con los `color-mix()` inline, el prerender podría generar HTML que viola su propia CSP.

**Mitigación:**
- Hacer deploy con `Content-Security-Policy-Report-Only` primero.
- Inspeccionar violaciones en `report-uri` o `report-to` durante 24 h.
- Solo entonces endurecer a `Content-Security-Policy` (enforce).
- Tarea T0010 documenta este gate.

### 8.2. M2 — Cambio de paleta afecta identidad visual

**Riesgo:** Oscurecer `--arena` y `--salvia` cambia el tono del sitio. Stakeholder puede objetar. **Amplificador:** `--salvia` es la base de `--accent` (`styles.scss:12: --accent:var(--salvia)`), por lo que el cambio no es localizado — repinta botones primarios, hovers, subrayados de navegación y flechas de servicios en todo el sitio.

**Mitigación:**
- Cambio mínimo verificable: solo se modifican 4 valores hex.
- Diff visual adjuntar al PR con screenshot before/after (Playwright o manual).
- Si el cambio rompe la calidez, fallback: usar `--arena` solo donde hay contraste insuficiente y dejar el resto.

### 8.3. C1 — El redeploy no resuelve

**Riesgo:** Si los 500 vienen de un CDN cacheado o un edge worker bug, el redeploy no los arregla.

**Mitigación:**
- Paso 1: purgar cache en Netlify dashboard (`Trigger deploy → Clear cache and deploy`).
- Paso 2: si persiste, comparar el hash de `dist/dportafolio/browser/index.html` desplegado con el local.
- Paso 3: contactar soporte Netlify con los logs.

### 8.4. Email — Cloudflare re-ofusca tras deploy

**Riesgo:** Aunque arreglemos el HTML, Cloudflare Email Protection re-ofusca en cada respuesta HTTP.

**Mitigación:**
- Acción manual (no en código): en Cloudflare dashboard → Scrape Shield → **Email Address Obfuscation → OFF** para `obs-darla-tamayo.netlify.app`.
- O aplicar Page Rule exempt para `/cdn-cgi/email-protection`.
- Documentar en T0008 con un screenshot del paso.

### 8.5. B1 — Eliminar gsap/lottie rompe alguna referencia inadvertida

**Riesgo:** Si hay un consumer en runtime que el grep no detectó (e.g., cargado por string en alguna dynamic import).

**Mitigación:**
- T0009 incluye un grep exhaustivo pre-eliminación.
- Test E2E o smoke test post-merge.

---

## 9. Out of Scope

- Trusted Types (CSP `require-trusted-types-for`).
- Refactor del componente home a `@defer` blocks.
- Migración a `NgOptimizedImage`.
- PWA completa (Service Workers, offline).
- Dark mode.
- i18n (internacionalización).
- Analytics / tracking.
- Datos estructurados (Schema.org JSON-LD) — auditoría manual pendiente.
- Headless CMS.
- Backend / API.
- E-commerce / reservas online.

---

> **Handoff sugerido:** `@architect` — Revisar las decisiones §4.1, §4.2, §4.3, §4.4 antes de ejecutar. Si alguna se rechaza, ajustar plan.md y tasks.md. Si todas se aprueban, ejecutar Wave 1 (T0001-T0008) en orden.

> **Handoff adicional:** `@security-auditor` — Validar la CSP propuesta en §4.2 contra el runtime de Angular 19 prerender antes de mergear T0009-T0010. Verificar nonces vs `'unsafe-inline'` según el modelo de amenaza del sitio.

> **Handoff final:** `@documenter` — Registrar ADR-0003 (CSP con `unsafe-inline` y rationale) tras merge de Wave 1. Actualizar `docs/adr/`.