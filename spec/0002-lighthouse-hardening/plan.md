# Plan de Implementación — Spec 0002: Hardening Lighthouse

**Fecha:** 2026-07-22
**Spec:** `spec/0002-lighthouse-hardening/spec.md`
**Branch base:** `main`
**Branch de trabajo:** `fix/lighthouse-hardening`

---

## Resumen de Decisiones Cerradas

| # | Decisión | Detalle |
|---|---|---|
| D1 | Resolver por **severidad × facilidad**, no por categoría Lighthouse | Wave 1 (críticos) → Wave 2 (importantes) → Wave 3 (backlog) |
| D2 | CSP con `'unsafe-inline'` en `style-src` (sin nonces) | Compatible con prerender estático de Netlify |
| D3 | `provideMarkdown()` scoped al lazy route `/blog/:slug` | Quitar del root, agregar al `@Component` providers |
| D4 | Eliminar `gsap`, `lottie-web`, `ngx-lottie` (cero consumidores) | Higiene de dependencias. **No** reduce el bundle inicial: las tres entran vía `import()` dinámico y ya estaban fuera del arranque. |
| D5 | Cambiar 10 `<h4>` huérfanos → `<h3>` | Coherente con paquetes y servicios |
| D6 | Nuevo token `--arena-text` + ajuste de `--arena-soft`, `--salvia`/`--salvia-700`, `--tierra-muted` | `--arena` no puede usarse para texto ni oscurecido (2.60:1 sobre cream); se separa el rol decorativo del rol de texto. **Ojo:** `--salvia` es la base de `--accent` (`styles.scss:12`), así que oscurecerlo redefine el color de acento en TODO el sitio (botones primarios, hovers, subrayados de nav, flechas de servicios), no solo los pares de contraste. El gate @reviewer debe evaluar ese impacto visual global, no solo el ratio. |
| D7 | Regenerar 2 logos a tamaño real (32×32 y 64×64) + atributos `<img>` | Ahorro 13 KiB |
| D8 | Añadir `size-adjust`/`ascent-override` a fallbacks de fuentes | Mitigar CLS residual |
| D9 | Crear `llms.txt` mínimo + desactivar Email Obfuscation en Cloudflare | Navegación con agentes + email funcional |
| D10 | NO refactorizar a `@defer` blocks | Alto riesgo, sin evidencia de mejora TBT en este sitio |

---

## Fase 1 — Wave 1 (Críticos, ~3-4 h)

**Objetivo:** Eliminar los hallazgos críticos que afectan directamente a usuarios o a la postura de seguridad. Tras esta fase, Lighthouse debería mostrar: Performance ≥ 95, Accesibilidad = 100, Buenas prácticas = 100, errores 500 = 0.

**Gate de salida:** `ng build` pasa + deploy preview de Netlify muestra los 4 recursos ya no en 500 + headers visibles en `curl -I`.

### Tarea 1.1 — Diagnosticar y arreglar errores 500

| Campo | Detalle |
|---|---|
| **Archivos** | (no cambios de código en este paso) `netlify.toml` (potencial), imágenes en `public/` |
| **Acción** | 1) En Netlify dashboard → Deploys → Trigger deploy → **Clear cache and deploy**. 2) Verificar en el preview deploy que `https://obs-darla-tamayo.netlify.app/home-general/who.webp` retorna 200. 3) Si sigue 500, comparar el hash del `dist/dportafolio/browser/index.html` desplegado con el local (`curl -sI`). 4) Si está stale, forzar redeploy desde CLI: `netlify deploy --prod --build`. |
| **Validación** | DevTools Console del deploy preview no muestra errores 500. `curl -sI https://obs-darla-tamayo.netlify.app/home-general/who.webp` retorna `200 OK`. |
| **Esfuerzo** | S |
| **Agente** | @implementer |
| **Dependencias** | — |

### Tarea 1.2 — Paths relativos en imágenes absolutas

| Campo | Detalle |
|---|---|
| **Archivos** | `src/app/home/home.component.html:16, 31, 46`, `src/app/shared/topbar/topbar.component.html:5` |
| **Acción** | Reemplazar `https://obs-darla-tamayo.netlify.app/...` por rutas relativas (`shared/logowpp.webp`, `home-general/who.webp`, etc.) en los `<img src>`. Esto desacopla el deploy del dominio y previene 404 si el dominio cambia. |
| **Validación** | `grep -rn "obs-darla-tamayo.netlify.app" src/` retorna solo el `<link rel="alternate" hreflang>` (que sí debe ser absoluto). |
| **Esfuerzo** | S |
| **Agente** | @implementer |
| **Dependencias** | — |

### Tarea 1.3 — Email `mailto:` en footer

| Campo | Detalle |
|---|---|
| **Archivos** | `src/app/shared/footer/footer.component.html:23` |
| **Acción** | Reemplazar la línea actual por: `<li><a href="mailto:darla.luje@gmail.com">darla.luje&#64;gmail.com</a></li>`. |
| **Validación** | `grep -n "__cf_email__\|email-protection" src/app/shared/footer/` retorna vacío. El build renderiza `<a href="mailto:...">`. |
| **Esfuerzo** | S |
| **Agente** | @implementer |
| **Dependencias** | — |
| **Nota** | Acción complementaria manual: Cloudflare dashboard → Scrape Shield → Email Address Obfuscation → **OFF**. Documentar en T0008. |

### Tarea 1.4 — Cambiar `<h4>` huérfanos a `<h3>`

| Campo | Detalle |
|---|---|
| **Archivos** | `src/app/home/home.component.html:125-129, 286, 306-309` (10 ocurrencias), `src/styles.scss:163, 217, 226` (3 selectores CSS) |
| **Acción** | En el HTML, reemplazar `<h4>` por `<h3>` en las 10 líneas indicadas. En el SCSS, renombrar los selectores `.stage h4`, `.cover-card h4`, `.pol h4` por `.stage h3`, `.cover-card h3`, `.pol h3` respectivamente. |
| **Validación** | `grep -n '<h4' src/app/home/home.component.html` retorna 0 ocurrencias. Lighthouse Accessibility → "Headings are not in a sequentially-descending order" desaparece. |
| **Esfuerzo** | S |
| **Agente** | @implementer |
| **Dependencias** | — |

### Tarea 1.5 — Ajustar paleta para WCAG AA

| Campo | Detalle |
|---|---|
| **Archivos** | `src/styles.scss:3-6` |
| **Acción** | Introducir `--arena-text: #7A5E36` como token de texto (5.34:1 sobre cream, 4.84:1 sobre cream-alt) y usarlo en `.idx` y `.svc__n`; `--arena` se mantiene como color decorativo (bordes, dots) y solo se oscurece a `#B5915A` — a 2.60:1 sobre cream **no es apto para texto**. Además: `--arena-soft: #CFB786` (era `#D8C3A0`), `--salvia: #3F5A4B` (era `#5C7A6B`), `--salvia-700: #2F4538` (era `#46604F`), `--tierra-muted: #5A5550` (era `#6B6560`). Para `.cm small`, arena-soft sobre malva-700 baja a 3.72:1 → usar `--cream` (6.42:1). |
| **Validación** | WebAIM Contrast Checker: cada uno de los 15 pares identificados en spec.md §1.2 retorna ≥ 4.5:1 (texto normal) o ≥ 3:1 (texto grande ≥ 18 pt). Lighthouse Accessibility → "Background and foreground colors have a sufficient contrast ratio" desaparece. |
| **Esfuerzo** | S |
| **Agente** | @implementer |
| **Dependencias** | — |
| **Gate @reviewer** | Aprobar cambio de paleta (afecta identidad visual). Adjuntar screenshot before/after. |

### Tarea 1.6 — Crear `llms.txt`

| Campo | Detalle |
|---|---|
| **Archivos** | `public/llms.txt` (nuevo) |
| **Acción** | Crear archivo con frontmatter H1 + secciones (Sitio, Servicios, Blog con 26 slugs, Contacto). Usar `ls public/blog/*.md | xargs -n1 basename | sed 's/\.md$//'` para generar la lista de slugs automáticamente. |
| **Validación** | `curl -s https://obs-darla-tamayo.netlify.app/llms.txt | head -5` retorna H1 + sección "Sitio". Lighthouse "Navegación con agentes → llms.txt" pasa. |
| **Esfuerzo** | S |
| **Agente** | @implementer |
| **Dependencias** | — |

### Tarea 1.7 — Documentar acción manual en Cloudflare (Email Obfuscation)

| Campo | Detalle |
|---|---|
| **Archivos** | (no código) + actualizar `README.md` con nota |
| **Acción** | 1) Capturar screenshot del paso en Cloudflare dashboard → Scrape Shield → Email Address Obfuscation → OFF. 2) Documentar en `README.md` bajo "Despliegue → Post-deploy manual" la acción. 3) Tras hacer el toggle, redeploy y verificar que `curl -s https://obs-darla-tamayo.netlify.app/ | grep -i mailto` muestra `mailto:darla.luje@gmail.com` (no `__cf_email__`). |
| **Validación** | El HTML servido por Netlify NO contiene `__cf_email__`. El footer tiene `<a href="mailto:...">`. |
| **Esfuerzo** | S |
| **Agente** | @implementer (acción manual + doc) |
| **Dependencias** | Tarea 1.3 |

---

## Fase 2 — Wave 1.5 (Headers de seguridad, ~2 h)

**Objetivo:** Endurecer la postura de seguridad con CSP, COOP, XFO, etc. Gate explícito: `Report-Only` durante 24 h antes de enforce.

### Tarea 2.1 — Añadir `[[headers]]` a `netlify.toml` (Report-Only primero)

| Campo | Detalle |
|---|---|
| **Archivos** | `netlify.toml` (agregar bloque al final) |
| **Acción** | Añadir bloque con `Content-Security-Policy-Report-Only` para validar sin romper. Lista de orígenes permitidos: `'self'`, `https://fonts.googleapis.com`, `https://fonts.gstatic.com`, `https://www.openstreetmap.org`, `data:`, `https://wa.me`. Directivas: `default-src 'self'`, `script-src 'self' 'wasm-unsafe-eval'`, `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`, `font-src 'self' https://fonts.gstatic.com data:`, `img-src 'self' data: blob: https:`, `connect-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com`, `frame-src https://www.openstreetmap.org`, `form-action 'self' mailto: https://wa.me tel:`, `base-uri 'self'`, `frame-ancestors 'none'`, `upgrade-insecure-requests`. También `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`, y `Cache-Control: public, max-age=31536000, immutable` para `/*.js` y `/*.css` (**no** `/assets/*`: el build de Angular emite los bundles con hash en la raíz del publish dir, ese glob no haría match), más `max-age=0, must-revalidate` para `/index.html`. |
| **Validación** | `curl -sI https://preview-deploy.netlify.app/ | grep -i "content-security-policy"` muestra la directiva. La consola del navegador no muestra violaciones propias (las de extensiones del navegador OK). |
| **Esfuerzo** | M |
| **Agente** | @implementer + @security-auditor (gate de validación) |
| **Dependencias** | Tarea 1.1 |

### Tarea 2.2 — Promover a `Content-Security-Policy` (enforce) tras 24 h

| Campo | Detalle |
|---|---|
| **Archivos** | `netlify.toml` |
| **Acción** | Sustituir `Content-Security-Policy-Report-Only` por `Content-Security-Policy` (mismo valor). Verificar que el build no genere HTML que viole la CSP (especialmente `[style.background-image]` inlineados en home.component.html:5). |
| **Validación** | Lighthouse "Asegúrate de que la CSP sea eficaz contra los ataques XSS" pasa. `curl -sI` muestra el header `Content-Security-Policy`. |
| **Esfuerzo** | S |
| **Agente** | @implementer |
| **Dependencias** | Tarea 2.1 + 24 h de telemetría sin violaciones |
| **Gate @security-auditor** | Aprobar promoción a enforce. |

---

## Fase 3 — Wave 2 (Importantes, ~4-6 h)

**Objetivo:** Optimizaciones de performance que requieren regenerar assets, eliminar deps muertas y mejorar la carga de fuentes.

### Tarea 3.1 — Regenerar `logowpp.webp` y `ginecologia_logo.webp` a tamaño real

| Campo | Detalle |
|---|---|
| **Archivos** | `public/shared/logowpp.webp`, `public/shared/logowpp.avif`, `public/shared/ginecologia_logo.webp`, `public/shared/ginecologia_logo.avif` |
| **Acción** | 1) Identificar dimensiones display reales: `logowpp` se usa en `.btn--wa img` con `width:20px; height:20px` (`styles.scss:61`) → servir 32×32 (suficiente para DPR=2 retina). `ginecologia_logo` se usa en `.brand img` con `width:44px; height:44px` (`styles.scss:78`) → servir 64×64. 2) Usar `scripts/convert-to-webp.js` y `scripts/convert-to-avif.js` con el tamaño correcto. Si los scripts existentes no soportan redimensionado, agregar opción `--width=32 --height=32` o usar `sharp` directamente: `node -e "require('sharp')('public/shared/logowpp.webp').resize(32,32).webp({quality:80}).toFile('public/shared/logowpp.webp')"`. 3) Verificar con `file public/shared/*.webp`. |
| **Validación** | `file public/shared/logowpp.webp` retorna `WebP image, 32x32`. `file public/shared/ginecologia_logo.webp` retorna `WebP image, 64x64`. Lighthouse "Improve image delivery" savings = 0 KiB (ya optimizado). |
| **Esfuerzo** | M |
| **Agente** | @implementer |
| **Dependencias** | — |

### Tarea 3.2 — Añadir atributos `width`/`height`/`loading` a `<img>` críticos

| Campo | Detalle |
|---|---|
| **Archivos** | `src/app/home/home.component.html:16, 31, 46, 199, 239, 246, 253` (logos y fotos), `src/app/shared/topbar/topbar.component.html:5` |
| **Acción** | Añadir `width="44" height="44" alt=""` al logo del topbar, `width="20" height="20" alt=""` al WhatsApp logo del hero, `width="280" height="360" alt="Obstetra Darla Karely Luje Tamayo" fetchpriority="high"` al `who.webp` del hero (above-the-fold), `width="280" height="360" loading="lazy" alt="Darla Luje en consulta"` al `who.webp` de la sección "Quién soy" (below-the-fold). |
| **Validación** | `grep -n '<img' src/app/home/home.component.html src/app/shared/topbar/topbar.component.html` muestra `width` y `height` en cada uno. Lighthouse CLS no se incrementa. |
| **Esfuerzo** | S |
| **Agente** | @implementer |
| **Dependencias** | Tarea 3.1 |

### Tarea 3.3 — `size-adjust` y `ascent-override` en fallbacks de fuentes

| Campo | Detalle |
|---|---|
| **Archivos** | `src/styles.scss` (después de la línea 11, antes de `body`) |
| **Acción** | Añadir 2 `@font-face` para los fallbacks antes de las variables `--font-display` y `--font-body`: `@font-face { font-family: "Caslon Fallback"; src: local("Georgia"); size-adjust: 105%; ascent-override: 92%; descent-override: 22%; line-gap-override: 0%; }` y `@font-face { font-family: "Hanken Fallback"; src: local("system-ui"); size-adjust: 95%; ascent-override: 95%; descent-override: 25%; line-gap-override: 0%; }`. Actualizar variables: `--font-display: "Libre Caslon Display", "Caslon Fallback", Georgia, serif;` y `--font-body: "Hanken Grotesk", "Hanken Fallback", system-ui, sans-serif;`. |
| **Validación** | Lighthouse CLS sobre `<h1>` = 0 (en DevTools Performance → Layout Shifts). |
| **Esfuerzo** | M |
| **Agente** | @implementer |
| **Dependencias** | — |
| **Nota** | Si el CLS sigue > 0.01, considerar preload del woff2 crítico en `src/index.html`: `<link rel="preload" as="font" href="<URL del woff2 400 weight de Hanken>" crossorigin>`. Extraer URL del CSS de Google Fonts. |

### Tarea 3.4 — Eliminar `gsap` y mover `provideMarkdown` al lazy route

| Campo | Detalle |
|---|---|
| **Archivos** | `package.json`, `src/app/app.config.ts`, `src/app/shared/animations/gsap.service.ts` (eliminar), `src/app/blog/blog-detail.component.ts` |
| **Acción** | 1) `npm uninstall gsap`. 2) Borrar `src/app/shared/animations/gsap.service.ts` y, si existe, `src/app/shared/animations/index.ts`. 3) En `src/app/app.config.ts`: quitar `import { provideMarkdown } from 'ngx-markdown'` (línea 4) y la línea `provideMarkdown()` del array providers (línea 37). 4) En `src/app/blog/blog-detail.component.ts` (línea 1-15): agregar `import { provideMarkdown } from 'ngx-markdown'` y `providers: [provideMarkdown()]` al `@Component` decorator. 5) `ng build` debe pasar. |
| **Validación** | `grep -rn "gsap\|provideMarkdown\|GsapService" src/` retorna solo el `provideMarkdown()` en `BlogDetailComponent`. `npm run build` pasa. Smoke test: abrir `/blog/<slug>` y verificar que el markdown se renderiza. |
| **Esfuerzo** | M |
| **Agente** | @implementer + @tester (gate de smoke test del blog) |
| **Dependencias** | — |

### Tarea 3.5 — Eliminar `lottie-web` y `ngx-lottie`

| Campo | Detalle |
|---|---|
| **Archivos** | `package.json`, `src/app/app.config.ts:4-5, 39-41`, `src/app/home/home.component.spec.ts:5, 22` |
| **Acción** | 1) `npm uninstall lottie-web ngx-lottie`. 2) En `src/app/app.config.ts`: quitar los imports de `provideLottieOptions` y `lottie-web` (líneas 4-5) y el bloque `provideLottieOptions({...})` del providers (líneas 39-41). 3) En `src/app/home/home.component.spec.ts`: quitar el import `provideLottieOptions` (línea 5) y la línea `provideLottieOptions({...})` del TestBed (línea 22). 4) `ng build` debe pasar; `ng test --watch=false` debe pasar. 5) Confirmar que no hay más referencias con `grep -rn "lottie" src/`. |
| **Validación** | `grep -rn "lottie" src/` retorna 0. `ng build` pasa. `npm test --watch=false` pasa. |
| **Esfuerzo** | S |
| **Agente** | @implementer + @tester (gate de tests) |
| **Dependencias** | — |

---

## Fase 4 — Wave 3 (Backlog, opcional)

### Tarea 4.1 — Crear `public/manifest.webmanifest`

| Campo | Detalle |
|---|---|
| **Archivos** | `public/manifest.webmanifest` (nuevo), `src/index.html` (agregar `<link rel="manifest">`) |
| **Acción** | Crear manifest mínimo con `name`, `short_name`, `start_url`, `display: standalone`, `theme_color: #3F5A4B` (nuevo valor de `--salvia` tras T0006; mantener sincronizado), `background_color: #F7F0EA`, `icons: [{src: "shared/ginecologia_logo.webp", sizes: "64x64", type: "image/webp"}, {src: "shared/ginecologia_logo.webp", sizes: "192x192", type: "image/webp"}, {src: "shared/ginecologia_logo.webp", sizes: "512x512", type: "image/webp"}]`. Añadir a `index.html`: `<link rel="manifest" href="manifest.webmanifest">`. |
| **Validación** | DevTools → Application → Manifest muestra el JSON parseado correctamente. |
| **Esfuerzo** | S |
| **Agente** | @implementer |
| **Dependencias** | — |

---

## Gates de validación entre waves

| Gate | Condición | Agente |
|---|---|---|
| **Salida Wave 1** | `ng build` pasa + Lighthouse preview deploy: 0 errores 500 + headers `mailto:` restaurados + h3 en todas las secciones | @reviewer |
| **Salida Wave 2 headers** | 24 h con CSP-Report-Only sin violaciones propias | @security-auditor |
| **Salida Wave 3 (todo)** | Lighthouse mobile: Performance ≥ 95, A11y = 100, Best Practices = 100, SEO = 100. CLS < 0.01. LCP < 2.0 s. | @reviewer |
| **Final** | `npm test` pasa, `ng build` pasa, ADRs actualizados | @tester + @documenter |

---

## Riesgos heredados (de spec.md §8)

| # | Riesgo | Mitigación operativa |
|---|---|---|
| R1 | CSP rompe prerender | Fase 2 usa Report-Only primero; gate explícito de 24 h. |
| R2 | Cambio de paleta objetiva visualmente | Gate @reviewer con screenshot before/after en T0006. |
| R3 | Redeploy Netlify no resuelve 500 | Tarea 1.1 incluye escalación a soporte Netlify. |
| R4 | Cloudflare re-ofusca email | Tarea 1.3 + 1.7 (acción manual en dashboard). |
| R5 | Eliminar gsap/lottie rompe referencia inadvertida | Tarea 3.4 y 3.5 incluyen grep pre/post y test suite. |

---

## Archivos totales a tocar

**Crear (3):**
- `public/llms.txt`
- `public/manifest.webmanifest`
- `scripts/check-wave2-providers.js` + script `check:wave2` en `package.json` — guard automatizado que verifica el contrato de T0014/T0015/T0016 (provideMarkdown fuera del root y presente en `BlogDetailComponent`, cero gsap/lottie en `package.json`, manifest con sus 3 íconos resolubles en disco).

**Modificar (10):**
- `netlify.toml` (Fase 2)
- `src/index.html` (`<link rel="manifest">` — Tarea 4.1; NO tiene `<img>` con URL absoluta — solo el `hreflang`, que debe permanecer absoluto)
- `src/styles.scss` (paleta WCAG AA — Tarea 1.5; size-adjust fuentes — Tarea 3.3)
- `src/app/home/home.component.html` (paths relativos, h4→h3, atributos img)
- `src/app/shared/footer/footer.component.html` (mailto limpio)
- `src/app/shared/topbar/topbar.component.html` (paths relativos, atributos img)
- `src/app/app.config.ts` (quitar provideMarkdown + provideLottieOptions)
- `src/app/blog/blog-detail.component.ts` (agregar provideMarkdown scoped)
- `src/app/home/home.component.spec.ts` (quitar provideLottieOptions)
- `README.md` (nota de post-deploy manual sobre Cloudflare Email Obfuscation — Tarea 1.7)

**Eliminar (2):**
- `src/app/shared/animations/gsap.service.ts`
- `public/lottie/hero.json` (asset huérfano de la dep Lottie)

**Deprecar (3 packages):**
- `gsap` (de `package.json`)
- `lottie-web` (de `package.json`)
- `ngx-lottie` (de `package.json`)

**Acciones externas (no código):**
- Netlify dashboard → Clear cache + redeploy
- Cloudflare dashboard → Email Address Obfuscation → OFF

---

## Métricas de éxito esperadas (tras Wave 1 + 2 + 3)

| Métrica | Antes | Después esperado |
|---|---|---|
| Performance | 94 | 97-99 |
| Accesibilidad | 96 | 100 |
| Buenas prácticas | 100 | 100 (sin 500s) |
| SEO | 2/3 | 100 |
| Navegación con agentes | — | pasa |
| CLS | 0.024 | < 0.01 |
| LCP render delay | 160 ms | < 80 ms |
| TBT long task | 782 ms | < 200 ms — atribución sin confirmar; si tras T0014 sigue alto, perfilar de nuevo (ver spec §1.3) |
| Bundle inicial | (medir con `source-map-explorer`) | Solo baja lo que aporte sacar marked/ngx-markdown del root; gsap y lottie no estaban en el bundle inicial |
| Errores 500 | 4 | 0 |
| Headers de seguridad | 0 | 7 (CSP, COOP, XFO, HSTS, Permissions-Policy, X-Content-Type-Options, Referrer-Policy) |
| Contraste WCAG AA | 9 de 15 pares | 15 de 15 pares |

---

> **Handoff a implementación:** Spec, plan y tasks están listos. Empezar por T0001-T0008 (Wave 1) en commits separados. Tras Wave 1, pedir gate a `@reviewer`. Luego Wave 2 (headers + imágenes + fuentes + deps). Wave 3 (manifest) puede ir al final como cleanup.