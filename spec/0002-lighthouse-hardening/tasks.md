# Tareas Atómicas — Spec 0002: Hardening Lighthouse

**Fecha:** 2026-07-22
**Spec:** `spec/0002-lighthouse-hardening/spec.md`
**Plan:** `spec/0002-lighthouse-hardening/plan.md`
**Branch base:** `main`
**Branch de trabajo:** `fix/lighthouse-hardening`

---

## Convenciones

- **Esfuerzo**: S = 15-30 min · M = 30-90 min · L = 90-180 min.
- **Estado del proyecto**: tras completar la tarea, `ng build` debe pasar. Si no, la tarea está mal dividida.
- **Agentes**: `@tester` (verifica criterios de aceptación), `@reviewer` (revisión de código/decisiones), `@security-auditor` (CSP), `@implementer` (ejecuta la tarea).
- **Gates**: tareas marcadas con `🔒 GATE @<agente>` son validaciones formales al final de una fase.
- **Comandos de verificación** (automatizables):
  ```bash
  # Sin errores 500
  curl -sI https://obs-darla-tamayo.netlify.app/home-general/who.webp | head -1
  # Esperado: HTTP/2 200

  # Sin __cf_email__
  curl -s https://obs-darla-tamayo.netlify.app/ | grep -c "__cf_email__"
  # Esperado: 0

  # Sin h4 huérfanos
  grep -c '<h4' src/app/home/home.component.html
  # Esperado: 0

  # Sin gsap/lottie en src
  grep -rn "gsap\|lottie\|GsapService" src/
  # Esperado: solo provideMarkdown() en BlogDetailComponent

  # Headers presentes
  curl -sI https://obs-darla-tamayo.netlify.app/ | grep -iE "content-security-policy|x-frame-options|cross-origin-opener|strict-transport"
  # Esperado: 4 líneas
  ```

---

## Fase 1 — Wave 1 (Críticos, ~3-4 h)

### T0001 — Crear branch `fix/lighthouse-hardening`

- **Fase:** 1
- **Archivos:** ninguno (operación git)
- **Acción:**
  ```bash
  git checkout main
  git pull
  git checkout -b fix/lighthouse-hardening
  ```
- **Criterio de aceptación:**
  - [ ] `git branch --show-current` retorna `fix/lighthouse-hardening`
  - [ ] `git log main..HEAD --oneline` retorna vacío
- **Agente:** @implementer
- **Dependencias:** —
- **Paralelizable con:** —
- **Estado del proyecto:** buildeable (sin cambios).

---

### T0002 — Diagnosticar y resolver errores 500 (forzar redeploy limpio)

- **Fase:** 1
- **Archivos:** (no código propio; posible ajuste en `netlify.toml`)
- **Acción:**
  1. Verificar archivos locales:
     ```bash
     file public/home-general/who.webp public/home-header/Slide2img.webp
     ls -la dist/dportafolio/browser/home-general/who.webp dist/dportafolio/browser/home-header/Slide2img.webp
     ```
     Esperado: ambos existen y son WebP válidos.
  2. Verificar chunks reales del build actual:
     ```bash
     ls dist/dportafolio/browser/ | grep chunk
     ```
     Esperado: NO debe contener `chunk-BIAKWKCO.js` ni `chunk-IIH7LEYX.js` (esos son de un deploy stale).
  3. Si los chunks stale NO están en el `dist/` local → **es problema de Netlify CDN cacheado**. Solución: Netlify dashboard → Deploys → Trigger deploy → **Clear cache and deploy**.
  4. Tras el redeploy, verificar:
     ```bash
     curl -sI https://obs-darla-tamayo.netlify.app/home-general/who.webp | head -1
     curl -sI https://obs-darla-tamayo.netlify.app/home-header/Slide2img.webp | head -1
     ```
     Esperado: `HTTP/2 200` en ambos.
  5. Si persiste el 500, comparar el HTML desplegado con el local:
     ```bash
     curl -s https://obs-darla-tamayo.netlify.app/ | sha256sum
     sha256sum dist/dportafolio/browser/index.html
     ```
     Si difieren → el CDN sirve un deploy viejo. Escalar a soporte Netlify con el log del deploy.

- **Criterio de aceptación:**
  - [ ] `curl -sI https://obs-darla-tamayo.netlify.app/home-general/who.webp` retorna 200
  - [ ] `curl -sI https://obs-darla-tamayo.netlify.app/home-header/Slide2img.webp` retorna 200
  - [ ] DevTools Console del sitio público no muestra errores 500

- **Esfuerzo:** S
- **Agente:** @implementer
- **Dependencias:** T0001
- **Paralelizable con:** T0003, T0004, T0005, T0006
- **Estado del proyecto:** sin cambios en código (solo CDN).

---

### T0003 — Reemplazar URLs absolutas por paths relativos en `<img>`

- **Fase:** 1
- **Archivos:** hay **7 ocurrencias en `home.component.html`** (no 3) + 1 en el topbar. Enumerar siempre con `grep -n "obs-darla-tamayo" src/app/**/*.html` antes de editar, porque los números de línea se desplazan con T0005/T0012:
  - `src/app/home/home.component.html:16` (WhatsApp logo del hero)
  - `src/app/home/home.component.html:31` (`who.webp` del hero)
  - `src/app/home/home.component.html:46` (`who.webp` de "Quién soy")
  - `src/app/home/home.component.html:199` (WhatsApp logo del CTA de paquetes)
  - `src/app/home/home.component.html:239, 246, 253` (3 fotos de testimonios, `home-general/testimonial{1,2,3}.webp`)
  - `src/app/shared/topbar/topbar.component.html:5` (logo del topbar)

- **Acción:** Reemplazar cada `src="https://obs-darla-tamayo.netlify.app/..."` por la ruta relativa.

  En `src/app/home/home.component.html:16`:
  ```html
  <!-- ANTES -->
  <img src="https://obs-darla-tamayo.netlify.app/shared/logowpp.webp" alt="" />
  <!-- DESPUÉS -->
  <img src="shared/logowpp.webp" alt="" />
  ```

  En `src/app/home/home.component.html:31`:
  ```html
  <!-- ANTES -->
  <img src="https://obs-darla-tamayo.netlify.app/home-general/who.webp" alt="Obstetra Darla Karely Luje Tamayo" />
  <!-- DESPUÉS -->
  <img src="home-general/who.webp" alt="Obstetra Darla Karely Luje Tamayo" />
  ```

  En `src/app/home/home.component.html:46`:
  ```html
  <!-- ANTES -->
  <img src="https://obs-darla-tamayo.netlify.app/home-general/who.webp" alt="Darla Luje en consulta" />
  <!-- DESPUÉS -->
  <img src="home-general/who.webp" alt="Darla Luje en consulta" />
  ```

  En `src/app/home/home.component.html:199` (mismo patrón que la 16) y en `:239, 246, 253`:
  ```html
  <!-- ANTES -->
  <img src="https://obs-darla-tamayo.netlify.app/home-general/testimonial1.webp" alt="Mariana y bebé Sofía" />
  <!-- DESPUÉS -->
  <img src="home-general/testimonial1.webp" alt="Mariana y bebé Sofía" />
  ```

  En `src/app/shared/topbar/topbar.component.html:5`:
  ```html
  <!-- ANTES -->
  <img src="https://obs-darla-tamayo.netlify.app/shared/ginecologia_logo.webp" alt="Warmi Munay" />
  <!-- DESPUÉS -->
  <img src="shared/ginecologia_logo.webp" alt="Warmi Munay" />
  ```

  Nota: las imágenes en `.ts` (`bgImages = ['/home-header/Slide1img.webp', ...]` en `home.component.ts:13-17`) **ya son relativas con `/` inicial**, OK.

- **Criterio de aceptación:**
  - [ ] `grep -n "obs-darla-tamayo.netlify.app" src/app/home/home.component.html src/app/shared/topbar/topbar.component.html` retorna vacío
  - [ ] Las URLs absolutas restantes de `grep -rn "obs-darla-tamayo.netlify.app" src/` son **legítimas y deben permanecer absolutas**: el `hreflang` en `src/index.html:13`, las `og:image`/`twitter:image` en `src/app/core/seo.service.ts:30,38`, y la `image`/`url` del JSON-LD en `src/app/blog/blog-detail.component.ts:55,88`. Los tags de meta social y structured data **requieren** URL absoluta — no convertir a relativas.
  - [ ] `ng build` pasa
  - [ ] En `dist/.../index.html`, los `<img src>` no tienen URL absoluta

- **Esfuerzo:** S
- **Agente:** @implementer
- **Dependencias:** T0001
- **Paralelizable con:** T0002, T0004, T0005, T0006
- **Estado del proyecto:** buildeable.

---

### T0004 — Reemplazar email ofuscado por `mailto:` limpio en footer

- **Fase:** 1
- **Archivos:** `src/app/shared/footer/footer.component.html:23`
- **Acción:** Reemplazar la línea completa:
  ```html
  <!-- ANTES -->
  <li><a href="/cdn-cgi/l/email-protection#620603100e030e17080722050f030b0e4c010d0f"><span class="__cf_email__" data-cfemail="82e6e3f0eee3eef7e8e7c2e5efe3ebeeace1edef">darla.luje&#64;gmail.com</span></a></li>
  <!-- DESPUÉS -->
  <li><a href="mailto:darla.luje@gmail.com">darla.luje&#64;gmail.com</a></li>
  ```
- **Criterio de aceptación:**
  - [ ] `grep -n "__cf_email__\|email-protection\|data-cfemail" src/app/shared/footer/footer.component.html` retorna vacío
  - [ ] `grep -n "mailto:darla.luje@gmail.com" src/app/shared/footer/footer.component.html` retorna 1 línea
  - [ ] `ng build` pasa
  - [ ] En `dist/.../index.html` aparece `<a href="mailto:darla.luje@gmail.com">darla.luje@gmail.com</a>` (sin `__cf_email__` — siempre que Cloudflare Email Obfuscation también esté OFF, ver T0008)
- **Esfuerzo:** S
- **Agente:** @implementer
- **Dependencias:** T0001
- **Paralelizable con:** T0002, T0003, T0005, T0006
- **Estado del proyecto:** buildeable.

---

### T0005 — Cambiar `<h4>` huérfanos por `<h3>` en home.component.html

- **Fase:** 1
- **Archivos:**
  - `src/app/home/home.component.html:125-129` (5 etapas)
  - `src/app/home/home.component.html:286` (Mi cobertura)
  - `src/app/home/home.component.html:306-309` (4 políticas)
  - `src/styles.scss:163` (`.stage h4`)
  - `src/styles.scss:217` (`.cover-card h4`)
  - `src/styles.scss:226` (`.pol h4`)

- **Acción:** En `src/app/home/home.component.html`, reemplazar `<h4>` por `<h3>` en las 10 líneas. Ejemplo línea 125:

  ```html
  <!-- ANTES -->
  <div class="stage reveal"><span class="stage__dot"></span><span class="stage__n">ETAPA 01</span><h4>Planificación</h4><p>Elegir el método ideal y prepararte para un embarazo seguro.</p></div>
  <!-- DESPUÉS -->
  <div class="stage reveal"><span class="stage__dot"></span><span class="stage__n">ETAPA 01</span><h3>Planificación</h3><p>Elegir el método ideal y prepararte para un embarazo seguro.</p></div>
  ```

  Repetir análogamente para líneas 126, 127, 128, 129, 286, 306, 307, 308, 309.

  En `src/styles.scss:163`:
  ```scss
  /* ANTES */ .stage h4{ font-size:1.35rem; margin:14px 0 10px; color:var(--inverse); }
  /* DESPUÉS */ .stage h3{ font-size:1.35rem; margin:14px 0 10px; color:var(--inverse); }
  ```

  En `src/styles.scss:217`:
  ```scss
  /* ANTES */ .cover-card h4{ font-size:1.3rem; margin-bottom:14px; }
  /* DESPUÉS */ .cover-card h3{ font-size:1.3rem; margin-bottom:14px; }
  ```

  En `src/styles.scss:226`:
  ```scss
  /* ANTES */ .pol h4{ font-size:1.18rem; margin-bottom:10px; }
  /* DESPUÉS */ .pol h3{ font-size:1.18rem; margin-bottom:10px; }
  ```

- **Criterio de aceptación:**
  - [ ] `grep -c '<h4' src/app/home/home.component.html` retorna `0`
  - [ ] `grep -c '<h3' src/app/home/home.component.html` retorna al menos `10` (más los existentes en paquetes y servicios)
  - [ ] `grep -n '\.stage h4\|\.cover-card h4\|\.pol h4' src/styles.scss` retorna vacío
  - [ ] `ng build` pasa
  - [ ] Lighthouse Accessibility → "Headings are not in a sequentially-descending order" desaparece

- **Esfuerzo:** S
- **Agente:** @implementer
- **Dependencias:** T0001
- **Paralelizable con:** T0002, T0003, T0004, T0006
- **Estado del proyecto:** buildeable.

---

### T0006 — Ajustar paleta de colores para WCAG AA

- **Fase:** 1
- **Archivos:** `src/styles.scss:3-6`
- **Acción:** Ajustar la paleta y separar el rol decorativo del rol de texto en `--arena`:
  ```scss
  /* ANTES */
   --arena:#C4A882; --arena-soft:#D8C3A0;
   --salvia:#5C7A6B; --salvia-700:#46604F;
   --cream:#F7F0EA; --cream-alt:#EDE5DC; --cream-deep:#E4D8CB;
   --tierra:#2D2A27; --tierra-muted:#6B6560;

  /* DESPUÉS */
   --arena:#B5915A; --arena-soft:#CFB786; --arena-text:#7A5E36;
   --salvia:#3F5A4B; --salvia-700:#2F4538;
   --cream:#F7F0EA; --cream-alt:#EDE5DC; --cream-deep:#E4D8CB;
   --tierra:#2D2A27; --tierra-muted:#5A5550;
  ```

  Notas sobre los cambios (ratios recalculados con la fórmula sRGB de WCAG 2.1):
  - `--arena: #C4A882` → `#B5915A`: sube de 2.01:1 a **2.60:1** contra cream. **Sigue reprobando AA y AA-large**, así que `--arena` queda restringido a usos decorativos (`.stage__dot`, bordes, iconografía) donde no aplica el criterio 1.4.3.
  - **Nuevo** `--arena-text: #7A5E36` para todo texto que antes usaba `--arena`: **5.34:1** sobre cream y **4.84:1** sobre cream-alt. Aplicar en `.idx` (`styles.scss:46`) y `.svc__n` (`styles.scss:148`).
  - `--arena-soft: #D8C3A0` → `#CFB786`: consistencia con arena. **Ojo:** contra malva-700 el ratio *baja* de 4.22:1 a 3.72:1, así que `.cm small` (`styles.scss:212`) no puede seguir usando `--arena-soft` — cambiar a `--cream` (**6.42:1**).
  - `--salvia: #5C7A6B` → `#3F5A4B`: sube de 4.18:1 a **6.70:1** contra cream y de 3.78:1 a **6.07:1** contra cream-alt.
  - `--salvia-700: #46604F` → `#2F4538`: consistencia con salvia (**9.17:1** contra cream).
  - `--tierra-muted: #6B6560` → `#5A5550`: sube de 4.61:1 a **5.91:1** contra cream-alt. Nota: el valor anterior **ya cumplía AA** (4.61:1 ≥ 4.5:1); el cambio da margen, no corrige un fallo.

- **Criterio de aceptación:**
  - [ ] Verificación con WebAIM Contrast Checker (https://webaim.org/resources/contrastchecker/) para los 15 pares críticos:

    | Par | Umbral | Antes | Después |
    |---|---|---|---|
    | `--arena-text` `#7A5E36` sobre `#F7F0EA` cream (`.idx` en `.hero`) | ≥ 4.5:1 | ❌ 2.01:1 | ✅ 5.34:1 |
    | `--arena-text` `#7A5E36` sobre `#EDE5DC` cream-alt (`.idx` en `.about`, `.pkgs`) | ≥ 4.5:1 | ❌ 1.82:1 | ✅ 4.84:1 |
    | `--arena-text` `#7A5E36` sobre cream (`.svc__n`, 2rem ≈ texto grande) | ≥ 3:1 | ❌ 2.01:1 | ✅ 5.34:1 |
    | `#B5915A` arena decorativo sobre cream (`.stage__dot`, bordes) | n/a (no texto) | 2.01:1 | 2.60:1 |
    | `#6B4F5C` malva-700 sobre `#F7F0EA` cream (`.chip`) | ≥ 4.5:1 | ✅ 6.42:1 | ✅ 6.42:1 |
    | `#6B4F5C` malva-700 sobre `#EDE5DC` cream-alt (`.sign`) | ≥ 4.5:1 | ✅ 5.81:1 | ✅ 5.81:1 |
    | `#3F5A4B` salvia sobre cream (`.pkg__tag`) | ≥ 4.5:1 | ❌ 4.18:1 | ✅ 6.70:1 |
    | `#3F5A4B` salvia sobre cream-alt (`.pkg__tag` en `.pkgs`) | ≥ 4.5:1 | ❌ 3.78:1 | ✅ 6.07:1 |
    | `#CFB786` arena-soft sobre `#2D2A27` tierra (`.pkg--feat .pkg__tag`) | ≥ 4.5:1 | ✅ 8.31:1 | ✅ 7.32:1 |
    | `#5A5550` tierra-muted sobre cream (`.pkg__sub`) | ≥ 4.5:1 | ✅ 5.09:1 | ✅ 6.53:1 |
    | `#5A5550` tierra-muted sobre cream-alt (`.pkg__sub` en `.pkgs`) | ≥ 4.5:1 | ✅ 4.61:1 | ✅ 5.91:1 |
    | `color-mix(inverse 72%)` ≈ `#CFC8C0` sobre tierra (`.pkg--feat .pkg__sub`) | ≥ 4.5:1 | ✅ 8.61:1 | ✅ 8.61:1 |
    | `#6B4F5C` malva-700 sobre cream (`.pkg__out`) | ≥ 4.5:1 | ✅ 6.42:1 | ✅ 6.42:1 |
    | `#CFB786` arena-soft sobre tierra (`.pkg--feat .pkg__out`) | ≥ 4.5:1 | ✅ 8.31:1 | ✅ 7.32:1 |
    | `#2D2A27` tierra sobre cream (`.btn--ghost`) | ≥ 4.5:1 | ✅ 12.64:1 | ✅ 12.64:1 |
    | `#5A5550` tierra-muted sobre cream-alt (`.tst__who span`) | ≥ 4.5:1 | ✅ 4.61:1 | ✅ 5.91:1 |
    | `--cream` `#F7F0EA` sobre `#6B4F5C` malva-700 (`.cm small`) | ≥ 4.5:1 | ❌ 4.22:1 (arena-soft) | ✅ 6.42:1 |

    Ningún par de texto puede quedar por debajo de su umbral. Si `.idx` sobre cream-alt falla en la verificación real, oscurecer `--arena-text` a `#6E5430` (5.60:1 sobre cream-alt) — **no** revertir a `--arena`, que reprueba en ambos fondos (`#A57E48`, el fallback propuesto originalmente, da 3.28:1 y tampoco sirve).

  - [ ] `ng build` pasa
  - [ ] Lighthouse Accessibility → "Background and foreground colors have a sufficient contrast ratio" desaparece

- **Esfuerzo:** S
- **Agente:** @implementer
- **Dependencias:** T0001
- **Paralelizable con:** T0002, T0003, T0004, T0005
- **🔒 GATE @reviewer:** Aprobar cambio de paleta. Adjuntar screenshot before/after de la home.
- **Estado del proyecto:** buildeable.

---

### T0007 — Crear `public/llms.txt`

- **Fase:** 1
- **Archivos:** `public/llms.txt` (nuevo)
- **Acción:** Generar la lista de slugs del blog:
  ```bash
  ls public/blog/*.md | xargs -n1 basename | sed 's/\.md$//' > /tmp/slugs.txt
  cat /tmp/slugs.txt
  ```
  Esperado: 26 líneas (un slug por línea).

  Crear `public/llms.txt` con el siguiente contenido (reemplazar la sección `## Posts del blog (26)` con los slugs reales):

  ```markdown
  # Warmi Munay — llms.txt

  > Sitio oficial de la Obstetra Darla Karely Luje Tamayo. Acompañamiento en salud sexual y reproductiva, control prenatal, posparto, climaterio y bienestar íntimo en Quito, Tumbaco y Cumbayá, Ecuador.

  ## Sitio
  - [Inicio](https://obs-darla-tamayo.netlify.app/): Presentación, servicios y contacto.
  - [Blog](https://obs-darla-tamayo.netlify.app/blog): Artículos sobre salud femenina, embarazo, lactancia y bienestar íntimo.
  - [Contacto](https://obs-darla-tamayo.netlify.app/#contacto): WhatsApp +593 96 111 3999, correo darla.luje@gmail.com.

  ## Servicios principales
  - Salud sexual y planificación familiar
  - Control prenatal y posparto integral
  - Control ginecológico y bienestar íntimo
  - Menopausia y climaterio

  ## Paquetes
  - Método Anticonceptivo Ideal
  - Revisión Anual Integral
  - Consulta Preconcepcional
  - Plan Prenatal (más elegido)
  - Plan Postparto

  ## Posts del blog (26)
  - [Acompañamiento](https://obs-darla-tamayo.netlify.app/blog/cuando-una-paciente-encuentra-su-voz-una-historia-real)
  - [Autocuidado](https://obs-darla-tamayo.netlify.app/blog/autocuidado-realista-pequenas-acciones-que-generan-impacto)
  - [Autoexploración mamaria](https://obs-darla-tamayo.netlify.app/blog/autoexploracion-mamaria-como-hacerla-correctamente)
  - [Bolsa de maternidad](https://obs-darla-tamayo.netlify.app/blog/como-preparar-bolsa-de-maternidad)
  - [Cambios en la sexualidad durante la menopausia](https://obs-darla-tamayo.netlify.app/blog/cambios-en-la-sexualidad-durante-la-menopausia)
  - [Ciclo menstrual](https://obs-darla-tamayo.netlify.app/blog/como-entender-tu-ciclo-menstrual-sin-confusiones)
  - [Control prenatal a domicilio Quito](https://obs-darla-tamayo.netlify.app/blog/control-prenatal-a-domicilio-quito)
  - [El cuerpo que cambia](https://obs-darla-tamayo.netlify.app/blog/el-cuerpo-que-cambia-reflexion-sobre-las-etapas-femeninas)
  - [Energía diaria](https://obs-darla-tamayo.netlify.app/blog/como-mejorar-tu-energia-diaria-sin-recurrir-a-estimulantes)
  - [Etapas femeninas](https://obs-darla-tamayo.netlify.app/blog/ser-mujer-en-el-consultorio-lo-que-aprendi-acompanando-vidas)
  - [Flujo vaginal](https://obs-darla-tamayo.netlify.app/blog/flujo-vaginal-lo-normal-lo-que-no-y-cuando-consultar)
  - [ITS más frecuentes](https://obs-darla-tamayo.netlify.app/blog/its-mas-frecuentes-en-mujeres-sintomas-y-prevencion)
  - [Lactancia materna primeras 72 horas](https://obs-darla-tamayo.netlify.app/blog/lactancia-materna-primeras-72-horas)
  - [Métodos anticonceptivos](https://obs-darla-tamayo.netlify.app/blog/metodos-anticonceptivos-modernos-como-elegir-uno-para-ti)
  - [Nutrición en el embarazo](https://obs-darla-tamayo.netlify.app/blog/nutricion-segura-durante-el-embarazo-que-priorizar)
  - [Papanicolaou y VPH](https://obs-darla-tamayo.netlify.app/blog/papanicolaou-y-vph-por-que-son-esenciales-en-tu-prevencion)
  - [Perimenopausia](https://obs-darla-tamayo.netlify.app/blog/perimenopausia-primeros-signos-y-como-manejarlos)
  - [Plan de parto](https://obs-darla-tamayo.netlify.app/blog/que-es-el-plan-de-parto-y-como-hacerlo)
  - [Posparto recuperación](https://obs-darla-tamayo.netlify.app/blog/recuperacion-fisica-del-posparto-pasos-realistas)
  - [Primer trimestre](https://obs-darla-tamayo.netlify.app/blog/primer-trimestre-que-esperar-y-como-prepararte)
  - [Primeras semanas de lactancia](https://obs-darla-tamayo.netlify.app/blog/primeras-semanas-de-lactancia-lo-que-nadie-te-explica)
  - [Salud emocional femenina](https://obs-darla-tamayo.netlify.app/blog/salud-emocional-femenina-cuando-pedir-ayuda)
  - [Salud mental posparto](https://obs-darla-tamayo.netlify.app/blog/salud-mental-posparto-comprender-las-emociones)
  - [Salud ósea después de los 45](https://obs-darla-tamayo.netlify.app/blog/salud-osea-despues-de-los-45-prevencion-de-osteoporosis)
  - [Señales de alarma en el embarazo](https://obs-darla-tamayo.netlify.app/blog/senales-de-alarma-en-el-embarazo)
  - [Signos de alarma durante el embarazo](https://obs-darla-tamayo.netlify.app/blog/signos-de-alarma-durante-el-embarazo-cuando-consultar)

  ## Cobertura
  - Quito (Cumbayá, Tumbaco y valles de los Chillos)
  - Modalidad: consulta presencial y visitas a domicilio.

  ## Contacto
  - WhatsApp: https://wa.me/593961113999
  - Teléfono: +593 96 111 3999
  - Correo: darla.luje@gmail.com

  ## Idioma
  - Español (es-EC).
  ```

  ⚠️ Verificar que cada slug existe en `public/blog/<slug>.md`. Si `cat /tmp/slugs.txt` tiene 26 líneas pero la lista de arriba tiene menos, agregar las faltantes.

- **Criterio de aceptación:**
  - [ ] `wc -l public/llms.txt` retorna al menos 30 líneas
  - [ ] `head -1 public/llms.txt` retorna `# Warmi Munay — llms.txt`
  - [ ] `grep -c '/blog/' public/llms.txt` retorna 26 (los posts del blog; usar el path `/blog/` evita contar los enlaces de las secciones Sitio/Servicios que también empiezan con `- [`)
  - [ ] `ng build` pasa
  - [ ] `curl -s https://obs-darla-tamayo.netlify.app/llms.txt | head -3` retorna el H1 y la primera sección

- **Esfuerzo:** S
- **Agente:** @implementer
- **Dependencias:** T0001
- **Paralelizable con:** T0002, T0003, T0004, T0005, T0006
- **Estado del proyecto:** buildeable.

---

### T0008 — Desactivar Cloudflare Email Address Obfuscation + documentar

- **Fase:** 1
- **Archivos:** `README.md` (nueva sección "Post-despliegue manual")
- **Acción:**
  1. **Acción manual en Cloudflare dashboard:**
     - Login en `https://dash.cloudflare.com/`
     - Seleccionar dominio `obs-darla-tamayo.netlify.app`
     - Ir a **Scrape Shield**
     - Toggle **Email Address Obfuscation** → **OFF**
     - Capturar screenshot del paso para adjuntar al PR.
  2. **Verificar** que el HTML servido ya no contiene `__cf_email__`:
     ```bash
     curl -s https://obs-darla-tamayo.netlify.app/ | grep -c "__cf_email__"
     ```
     Esperado: `0`.
  3. **Documentar** en `README.md`, agregar sección tras "Despliegue":
     ```markdown
     ## Post-despliegue manual

     Tras cada deploy a Netlify, verificar en Cloudflare dashboard (https://dash.cloudflare.com/) → **Scrape Shield** → **Email Address Obfuscation** que esté en **OFF**. Si Cloudflare la reactiva, el email del footer vuelve a quedar roto (apunta a `/cdn-cgi/l/email-protection#...` en lugar de `mailto:`).

     Comando de verificación rápida:

     ```bash
     curl -s https://obs-darla-tamayo.netlify.app/ | grep -c "__cf_email__"
     # Debe retornar 0
     ```
     ```

- **Criterio de aceptación:**
  - [ ] Screenshot del dashboard Cloudflare adjunto al PR
  - [ ] `curl -s https://obs-darla-tamayo.netlify.app/ | grep -c "__cf_email__"` retorna `0`
  - [ ] `curl -s https://obs-darla-tamayo.netlify.app/ | grep -o 'mailto:[^"]*'` retorna `mailto:darla.luje@gmail.com`
  - [ ] `README.md` contiene la nueva sección

- **Esfuerzo:** S
- **Agente:** @implementer (acción manual + doc)
- **Dependencias:** T0004
- **Paralelizable con:** T0009, T0010, T0011, T0012, T0013, T0014
- **Estado del proyecto:** sin cambios de código fuente.

---

## Fase 2 — Wave 1.5 (Headers de seguridad, ~2 h)

### T0009 — Añadir `[[headers]]` a `netlify.toml` (Report-Only)

- **Fase:** 2
- **Archivos:** `netlify.toml`
- **Acción:** Agregar al final del archivo (después del bloque `[build.environment]`):

  ```toml
  [[headers]]
    for = "/*"
    [headers.values]
      X-Frame-Options = "DENY"
      X-Content-Type-Options = "nosniff"
      Referrer-Policy = "strict-origin-when-cross-origin"
      Permissions-Policy = "camera=(), microphone=(), geolocation=(), interest-cohort=()"
      Cross-Origin-Opener-Policy = "same-origin"
      Cross-Origin-Resource-Policy = "same-origin"
      Strict-Transport-Security = "max-age=31536000; includeSubDomains; preload"
      Content-Security-Policy-Report-Only = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; connect-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com; frame-src https://www.openstreetmap.org; form-action 'self' mailto: https://wa.me tel:; base-uri 'self'; frame-ancestors 'none'; upgrade-insecure-requests"

  # OJO: el build de Angular NO genera un directorio /assets — emite los
  # bundles con hash en la raíz del publish dir. Una regla for = "/assets/*"
  # no haría match con nada. Cachear por extensión:
  [[headers]]
    for = "/*.js"
    [headers.values]
      Cache-Control = "public, max-age=31536000, immutable"

  [[headers]]
    for = "/*.css"
    [headers.values]
      Cache-Control = "public, max-age=31536000, immutable"

  [[headers]]
    for = "/index.html"
    [headers.values]
      Cache-Control = "public, max-age=0, must-revalidate"
  ```

  Notas críticas:
  - **`Content-Security-Policy-Report-Only`** (no enforce aún) para validar sin romper.
  - `object-src 'none'` se añade además de lo listado en el plan (cierra el vector `<object>`/`<embed>`, que `default-src` no cubre en navegadores antiguos).
  - `'unsafe-inline'` en `style-src` es **necesario** por los `[style.background-image]` que Angular usa en `home.component.html:5` (`[style.background-image]="'url(' + bg + ')'"`) y los `color-mix()` inlineados en `home.component.html:217`.
  - `frame-src` permite solo OpenStreetMap (usado en `home.component.html:284`).
  - `form-action` permite solo `mailto:`, `https://wa.me`, `tel:`.
  - `frame-ancestors 'none'` refuerza `X-Frame-Options: DENY`.

- **Criterio de aceptación:**
  - [ ] `cat netlify.toml` muestra los nuevos bloques `[[headers]]`
  - [ ] Deploy preview funciona sin errores
  - [ ] `curl -sI https://preview--obs-darla-tamayo.netlify.app/ | grep -i "content-security-policy-report-only"` retorna 1 línea
  - [ ] `curl -sI https://preview--obs-darla-tamayo.netlify.app/ | grep -iE "x-frame-options|cross-origin-opener|strict-transport"` retorna 3 líneas
  - [ ] DevTools Console del preview no muestra violaciones propias (las de extensiones del navegador OK)
  - [ ] El home renderiza igual (hero carousel funciona, topbar visible, paquetes, contacto)

- **Esfuerzo:** M
- **Agente:** @implementer
- **Dependencias:** T0002 (el sitio debe estar desplegado limpio antes)
- **Paralelizable con:** T0008, T0010, T0011, T0012
- **🔒 GATE @security-auditor:** Validar CSP propuesta contra el runtime de Angular 19 prerender.

---

### T0010 — Promover `Content-Security-Policy-Report-Only` a enforce

- **Fase:** 2
- **Archivos:** `netlify.toml`
- **Acción:** Tras 24 h con Report-Only sin violaciones propias en consola:
  1. Reemplazar `Content-Security-Policy-Report-Only` por `Content-Security-Policy` (mismo valor):
     ```toml
     # ANTES
     Content-Security-Policy-Report-Only = "default-src 'self'; ..."
     # DESPUÉS
     Content-Security-Policy = "default-src 'self'; ..."
     ```
  2. Verificar que el build prerender no genere HTML que viole la CSP. Especialmente los `[style.background-image]` inlineados en `home.component.html:5`.

- **Criterio de aceptación:**
  - [ ] 24 h con Report-Only sin violaciones propias
  - [ ] `netlify.toml` usa `Content-Security-Policy` (enforce), no `Report-Only`
  - [ ] `curl -sI https://obs-darla-tamayo.netlify.app/ | grep -i "content-security-policy"` retorna 1 línea (sin "Report-Only")
  - [ ] Lighthouse "Asegúrate de que la CSP sea eficaz contra los ataques XSS" pasa (severidad "Alta" desaparece)
  - [ ] DevTools Console del sitio público no muestra violaciones propias

- **Esfuerzo:** S
- **Agente:** @implementer
- **Dependencias:** T0009 + 24 h de telemetría
- **🔒 GATE @security-auditor:** Aprobar promoción a enforce.

---

## Fase 3 — Wave 2 (Importantes, ~4-6 h)

### T0011 — Regenerar `logowpp.webp` y `ginecologia_logo.webp` a tamaño display real

- **Fase:** 3
- **Archivos:**
  - `public/shared/logowpp.webp` (regenerar a 32×32)
  - `public/shared/ginecologia_logo.webp` (regenerar a 64×64)
  - `public/shared/logowpp.avif`, `public/shared/ginecologia_logo.avif` — **no tocar**: existen en disco pero `grep -rn "avif" src/` retorna 0, es decir, ningún `<img>` ni `<picture>` los referencia. Regenerarlos es trabajo sin efecto en Lighthouse. Decidir en su lugar: borrarlos (backlog) o cablearlos con `<picture>` (fuera de alcance de este spec).

- **Acción:** Los originales son 128×128 y se sirven a displays de 20×20 y 44×44 respectivamente (4× sobredimensionados). Regenerar al tamaño exacto + retina (@2x):

  ```bash
  # logowpp.webp → 32×32 (cubre DPR=2 retina en display 16×16, suficiente para los 20×20 reales)
  node -e "require('sharp')('public/shared/logowpp.webp').resize(32, 32).webp({quality: 80}).toFile('public/shared/logowpp.webp')"
  file public/shared/logowpp.webp
  # Esperado: WebP image, 32x32

  # ginecologia_logo.webp → 64×64 (cubre DPR=2 retina en display 32×32, suficiente para los 44×44 reales)
  node -e "require('sharp')('public/shared/ginecologia_logo.webp').resize(64, 64).webp({quality: 80}).toFile('public/shared/ginecologia_logo.webp')"
  file public/shared/ginecologia_logo.webp
  # Esperado: WebP image, 64x64
  ```

  Los `.avif` hermanos quedan fuera: no están referenciados desde `src/`, así que regenerarlos no cambia ningún byte servido.

- **Criterio de aceptación:**
  - [ ] `file public/shared/logowpp.webp` retorna `WebP image, 32x32`
  - [ ] `file public/shared/ginecologia_logo.webp` retorna `WebP image, 64x64`
  - [ ] `ls -la public/shared/logowpp.webp public/shared/ginecologia_logo.webp` muestra tamaños < 3 KB cada uno
  - [ ] `ng build` pasa
  - [ ] Lighthouse "Improve image delivery" savings = 0 KiB sobre estos 2 archivos

- **Esfuerzo:** M
- **Agente:** @implementer
- **Dependencias:** T0001
- **Paralelizable con:** T0012, T0013, T0014

---

### T0012 — Añadir `width`, `height`, `loading` a `<img>` críticos

- **Fase:** 3
- **Archivos:**
  - `src/app/shared/topbar/topbar.component.html:5` (logo del topbar, 44×44 display)
  - `src/app/home/home.component.html:16` (WhatsApp logo, 20×20 display)
  - `src/app/home/home.component.html:31` (`who.webp` del hero, above-the-fold, render ~280×360)
  - `src/app/home/home.component.html:46` (`who.webp` de "Quién soy", below-the-fold)

- **Acción:**

  En `src/app/shared/topbar/topbar.component.html:5`:
  ```html
  <!-- ANTES -->
  <img src="shared/ginecologia_logo.webp" alt="Warmi Munay" />
  <!-- DESPUÉS -->
  <img src="shared/ginecologia_logo.webp" alt="Warmi Munay" width="44" height="44" decoding="async" />
  ```

  En `src/app/home/home.component.html:16`:
  ```html
  <!-- ANTES -->
  <img src="shared/logowpp.webp" alt="" />
  <!-- DESPUÉS -->
  <img src="shared/logowpp.webp" alt="" width="20" height="20" decoding="async" />
  ```

  En `src/app/home/home.component.html:31` (above-the-fold, crítica para LCP):
  ```html
  <!-- ANTES -->
  <img src="home-general/who.webp" alt="Obstetra Darla Karely Luje Tamayo" />
  <!-- DESPUÉS -->
  <img src="home-general/who.webp" alt="Obstetra Darla Karely Luje Tamayo" width="280" height="360" fetchpriority="high" decoding="async" />
  ```

  En `src/app/home/home.component.html:46` (below-the-fold):
  ```html
  <!-- ANTES -->
  <img src="home-general/who.webp" alt="Darla Luje en consulta" />
  <!-- DESPUÉS -->
  <img src="home-general/who.webp" alt="Darla Luje en consulta" width="280" height="360" loading="lazy" decoding="async" />
  ```

- **Criterio de aceptación:**
  - [ ] `grep -n '<img' src/app/home/home.component.html src/app/shared/topbar/topbar.component.html` muestra `width` y `height` en cada uno
  - [ ] El `<img>` del hero tiene `fetchpriority="high"`
  - [ ] El `<img>` de "Quién soy" tiene `loading="lazy"`
  - [ ] `ng build` pasa
  - [ ] Lighthouse no marca nuevos warnings de CLS por imágenes sin dimensiones

- **Esfuerzo:** S
- **Agente:** @implementer
- **Dependencias:** T0011 (que los assets ya estén regenerados)
- **Paralelizable con:** T0013, T0014

---

### T0013 — Añadir `size-adjust` y `ascent-override` a fallbacks de fuentes

- **Fase:** 3
- **Archivos:** `src/styles.scss` (insertar entre línea 11 y la sección `*{box-sizing:...}`)
- **Nota (C3 — preconnect "no usado"):** El reporte marca `<link rel="preconnect" href="https://fonts.googleapis.com">` en `src/index.html:9` como "Conexión previa no utilizada". Esto es **falso positivo típico de Lighthouse**: el preconnect SÍ se usa (el CSS de Google Fonts se carga desde `googleapis.com`), pero Lighthouse lo flaguea porque en esta corrida el CSS llegó desde cache y el handshake fue innecesario. **Acción: NO modificar los preconnects** — están bien. Esta advertencia desaparece automáticamente al reducir el CLS mediante los fallbacks de esta tarea.
- **Acción:** Insertar el siguiente bloque **antes** de las variables `--font-display` y `--font-body`:

  ```scss
  @font-face {
    font-family: "Caslon Fallback";
    src: local("Georgia");
    size-adjust: 105%;
    ascent-override: 92%;
    descent-override: 22%;
    line-gap-override: 0%;
  }
  @font-face {
    font-family: "Hanken Fallback";
    src: local("system-ui");
    size-adjust: 95%;
    ascent-override: 95%;
    descent-override: 25%;
    line-gap-override: 0%;
  }
  ```

  Y actualizar las líneas 9-10 para usar los fallbacks:
  ```scss
  /* ANTES */
  --font-display:"Libre Caslon Display", Georgia, serif;
  --font-body:"Hanken Grotesk", system-ui, sans-serif;

  /* DESPUÉS */
  --font-display:"Libre Caslon Display", "Caslon Fallback", Georgia, serif;
  --font-body:"Hanken Grotesk", "Hanken Fallback", system-ui, sans-serif;
  ```

  Si tras deploy el CLS sobre `<h1>` sigue > 0.01 (medible en DevTools → Performance → Layout Shifts), agregar preload del woff2 crítico en `src/index.html` (después del `<link rel="icon">`, línea 12):

  ```html
  <link rel="preload" as="font" href="https://fonts.gstatic.com/s/hankengrotesk/v18/<HASH>-400.woff2" type="font/woff2" crossorigin>
  ```

  Para obtener el hash, extraer del CSS de Google Fonts:
  ```bash
  curl -sH "user-agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" \
    "https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@300..800&display=swap" \
    | grep -oE 'https://fonts.gstatic.com/[^)]+\.woff2' | head -1
  ```

- **Criterio de aceptación:**
  - [ ] `grep -n 'Caslon Fallback\|Hanken Fallback\|size-adjust\|ascent-override' src/styles.scss` retorna al menos 6 líneas
  - [ ] `ng build` pasa
  - [ ] Lighthouse "Causantes del cambio de diseño" muestra el h1 con score 0 (o muy cercano)
  - [ ] DevTools → Performance → grabar recarga del home → Layout Shifts = 0 para h1

- **Esfuerzo:** M
- **Agente:** @implementer
- **Dependencias:** T0001
- **Paralelizable con:** T0011, T0012, T0014

---

### T0014 — Eliminar `gsap` y mover `provideMarkdown()` al lazy route del blog

- **Fase:** 3
- **Archivos:**
  - `package.json` (quitar dep)
  - `src/app/app.config.ts` (quitar import + provider)
  - `src/app/shared/animations/gsap.service.ts` (eliminar archivo)
  - `src/app/blog/blog-detail.component.ts` (agregar import + provider scoped)

- **Expectativa realista:** el beneficio de arranque viene **solo** de mover `provideMarkdown()` fuera del root. Sacar `gsap` no cambia el bundle inicial (se cargaba con `import()` dinámico); su motivo es higiene de dependencias. Medir el delta con `npx source-map-explorer 'dist/dportafolio/browser/*.js'` antes y después, y no reportar la ganancia sin ese número.

- **Acción:**

  **Paso 1:** Verificar cero consumidores de gsap antes de eliminar:
  ```bash
  grep -rn "GsapService\|getGsap\|gsap\b" src/ --include="*.ts" --include="*.html"
  ```
  Esperado: solo aparece en `src/app/shared/animations/gsap.service.ts` y sus tests. Si hay más, **abort** y revisar.

  **Paso 2:** Desinstalar:
  ```bash
  npm uninstall gsap
  ```

  **Paso 3:** Borrar archivo:
  ```bash
  rm src/app/shared/animations/gsap.service.ts
  # Si existe el directorio y queda vacío:
  rmdir src/app/shared/animations/ 2>/dev/null || true
  ```

  **Paso 4:** En `src/app/app.config.ts`, eliminar:
  - Línea 4: `import { provideMarkdown } from 'ngx-markdown';`
  - Línea 37: `    provideMarkdown(),`

  **Paso 5:** En `src/app/blog/blog-detail.component.ts`, agregar al `@Component({...})`:
  ```typescript
  import { provideMarkdown } from 'ngx-markdown';
  // ...
  @Component({
    selector: 'app-blog-detail',
    standalone: true,
    imports: [RouterLink, FooterComponent, MarkdownComponent],
    providers: [provideMarkdown()],
    templateUrl: './blog-detail.component.html',
    styleUrl: './blog-detail.component.scss'
  })
  export class BlogDetailComponent { /* ... */ }
  ```

  **Paso 6:** Verificar:
  ```bash
  grep -rn "provideMarkdown\|gsap" src/
  # Esperado: solo `provideMarkdown()` (sin import) en BlogDetailComponent, más nada
  ng build
  # Esperado: pasa sin errores
  ```

- **Criterio de aceptación:**
  - [ ] `grep -rn "gsap\|GsapService" src/` retorna vacío
  - [ ] `grep -rn "provideMarkdown" src/` retorna solo la línea en `BlogDetailComponent`
  - [ ] `ls src/app/shared/animations/` retorna "No such file or directory" o está vacío
  - [ ] `npm ls gsap` retorna "(empty)" o similar (no en dependencias)
  - [ ] `ng build` pasa
  - [ ] Smoke test: abrir `/blog/lactancia-materna-primeras-72-horas` y verificar que el markdown se renderiza correctamente

- **Esfuerzo:** M
- **Agente:** @implementer + @tester (smoke test del blog)
- **Dependencias:** T0001
- **Paralelizable con:** T0011, T0012, T0013

---

### T0015 — Eliminar `lottie-web` y `ngx-lottie`

- **Fase:** 3
- **Archivos:**
  - `package.json`
  - `src/app/app.config.ts:4-5, 39-41`
  - `src/app/home/home.component.spec.ts:5, 22`
  - `public/lottie/hero.json` (asset huérfano: eliminar junto con la dep)

- **Expectativa realista:** `provideLottieOptions({ player: () => import('lottie-web') })` es un provider eager cuyo *player* es un `import()` dinámico; sin componente `<ng-lottie>` que lo dispare, `lottie-web` nunca se descarga. Quitarlo no reduce el bundle inicial de forma medible — el motivo es eliminar código muerto y una dep menos que auditar.

- **Acción:**

  **Paso 1:** Verificar cero consumidores reales de lottie:
  ```bash
  grep -rn "lottie\|LottieComponent\|ngx-lottie" src/ --include="*.ts" --include="*.html"
  ```
  Esperado: solo aparece en `src/app/app.config.ts` (provider), `src/app/home/home.component.spec.ts` (test setup), y posiblemente `public/lottie/hero.json`. Si hay uso en un template (`<lottie-*>`), **abort**.

  **Paso 2:** Desinstalar:
  ```bash
  npm uninstall lottie-web ngx-lottie
  ```

  **Paso 3:** En `src/app/app.config.ts`, eliminar:
  - Línea 5: `import { provideLottieOptions } from 'ngx-lottie';`
  - Líneas 39-41:
    ```typescript
    provideLottieOptions({
      player: () => import('lottie-web')
    })
    ```

  **Paso 4:** En `src/app/home/home.component.spec.ts`, eliminar:
  - Línea 5: `import { provideLottieOptions } from 'ngx-lottie';`
  - Línea 22: `        provideLottieOptions({ player: () => import('lottie-web') })`

  **Paso 5:** Verificar:
  ```bash
  grep -rn "lottie\|Lottie" src/
  # Esperado: vacío
  ng build
  # Esperado: pasa
  npm test --watch=false --browsers=ChromeHeadlessNoDpShm
  # Esperado: pasa
  ```

  **Paso 6:** (Opcional) Eliminar `public/lottie/` si no se usa:
  ```bash
  ls public/lottie/
  # Si solo contiene hero.json sin uso en runtime, eliminar:
  rm -rf public/lottie/
  ```

- **Criterio de aceptación:**
  - [ ] `grep -rn "lottie\|Lottie" src/` retorna vacío
  - [ ] `npm ls lottie-web ngx-lottie` retorna "(empty)"
  - [ ] `ng build` pasa
  - [ ] `npm test --watch=false` pasa
  - [ ] (Opcional) `ls public/lottie/` retorna vacío o no existe

- **Esfuerzo:** S
- **Agente:** @implementer + @tester
- **Dependencias:** T0001
- **Paralelizable con:** T0011, T0012, T0013, T0014

---

## Fase 4 — Wave 3 (Backlog, opcional)

### T0016 — Crear `public/manifest.webmanifest` y enlazarlo desde `index.html`

- **Fase:** 4
- **Archivos:**
  - `public/manifest.webmanifest` (nuevo)
  - `src/index.html` (agregar `<link rel="manifest">`)

- **Acción:**

  Crear `public/manifest.webmanifest`:
  ```json
  {
    "name": "Warmi Munay · Obstetra Darla Luje",
    "short_name": "Warmi Munay",
    "description": "Acompañamiento obstétrico humano y basado en evidencia, en cada etapa de tu vida.",
    "start_url": "/",
    "display": "standalone",
    "background_color": "#F7F0EA",
    "theme_color": "#3F5A4B",
    "icons": [
      {
        "src": "shared/ginecologia_logo.webp",
        "sizes": "64x64",
        "type": "image/webp",
        "purpose": "any"
      },
      {
        "src": "shared/ginecologia_logo.webp",
        "sizes": "192x192",
        "type": "image/webp",
        "purpose": "any maskable"
      },
      {
        "src": "shared/ginecologia_logo.webp",
        "sizes": "512x512",
        "type": "image/webp",
        "purpose": "any maskable"
      }
    ]
  }
  ```

  Nota: Como `ginecologia_logo.webp` ya es 64×64 (post T0011), los `sizes` "192x192" y "512x512" mienten al manifest. **Mejor:** generar versiones reales:

  ```bash
  node -e "require('sharp')('public/shared/ginecologia_logo.webp').resize(192, 192).webp({quality: 80}).toFile('public/shared/ginecologia_logo-192.webp')"
  node -e "require('sharp')('public/shared/ginecologia_logo.webp').resize(512, 512).webp({quality: 80}).toFile('public/shared/ginecologia_logo-512.webp')"
  ```

  Y actualizar el manifest:
  ```json
  "icons": [
    {
      "src": "shared/ginecologia_logo.webp",
      "sizes": "64x64",
      "type": "image/webp",
      "purpose": "any"
    },
    {
      "src": "shared/ginecologia_logo-192.webp",
      "sizes": "192x192",
      "type": "image/webp",
      "purpose": "any"
    },
    {
      "src": "shared/ginecologia_logo-512.webp",
      "sizes": "512x512",
      "type": "image/webp",
      "purpose": "any maskable"
    }
  ]
  ```

  En `src/index.html`, agregar después del `<link rel="icon" ...>` (línea 12) y antes del `<link rel="alternate" hreflang>` (línea 13):
  ```html
  <link rel="manifest" href="manifest.webmanifest">
  ```

- **Criterio de aceptación:**
  - [ ] `ls public/manifest.webmanifest public/shared/ginecologia_logo-192.webp public/shared/ginecologia_logo-512.webp` retorna los 3 archivos
  - [ ] `cat public/manifest.webmanifest | jq .name` retorna `"Warmi Munay · Obstetra Darla Luje"`
  - [ ] `grep -n 'rel="manifest"' src/index.html` retorna 1 línea
  - [ ] `ng build` pasa
  - [ ] DevTools → Application → Manifest muestra el JSON parseado correctamente

- **Esfuerzo:** S
- **Agente:** @implementer
- **Dependencias:** T0011 (logos regenerados)
- **Paralelizable con:** —
- **Estado del proyecto:** buildeable.

---

## Resumen de commits sugeridos

```
1. fix(lighthouse): clear cache and redeploy Netlify
2. fix(lighthouse): use relative paths in <img> src
3. fix(lighthouse): replace obfuscated email with mailto
4. fix(a11y): change orphan <h4> to <h3> in home sections
5. fix(a11y): adjust palette to meet WCAG AA contrast
6. feat(seo): add llms.txt for agent navigation
7. docs(readme): document Cloudflare Email Obfuscation toggle
8. chore(security): add security headers (Report-Only first)
9. chore(security): promote CSP to enforce
10. perf(images): regenerate logos at display size (32/64)
11. perf(images): add width/height/loading to <img>
12. perf(fonts): add size-adjust to font fallbacks
13. perf(bundle): remove gsap, scope provideMarkdown to lazy route
14. perf(bundle): remove lottie-web and ngx-lottie
15. feat(pwa): add manifest.webmanifest
```

Cada commit es independiente y puede mergearse por separado. Los gates de revisión (@reviewer, @security-auditor) se aplican a los commits 5, 8, 9.

---

## Criterios de éxito finales (verificación post-merge de todo)

- [ ] Lighthouse mobile sobre `https://obs-darla-tamayo.netlify.app/`:
  - Performance ≥ 95
  - Accesibilidad = 100
  - Buenas prácticas = 100 (sin errores 500)
  - SEO = 100
- [ ] CLS < 0.01
- [ ] LCP < 2.0 s
- [ ] TBT < 200 ms
- [ ] `curl -sI https://obs-darla-tamayo.netlify.app/ | grep -iE "content-security-policy|x-frame-options|cross-origin-opener|strict-transport|x-content-type-options|referrer-policy|permissions-policy"` retorna 7 líneas
- [ ] `curl -s https://obs-darla-tamayo.netlify.app/ | grep -c "__cf_email__"` retorna `0`
- [ ] `curl -s https://obs-darla-tamayo.netlify.app/llms.txt | head -1` retorna `# Warmi Munay — llms.txt`
- [ ] `npm test --watch=false` pasa
- [ ] `ng build` pasa
- [ ] ADR-0003 creado en `docs/adr/` con la decisión CSP `unsafe-inline` (delegar a `@documenter`)

---

> **Handoff a implementación:** Ejecutar T0001 primero (branch). Luego T0002-T0007 en commits paralelos si el equipo lo desea (son independientes). T0008 (Cloudflare action) es manual y debe coordinarse con el dueño del dominio. T0009-T0010 son la fase de seguridad con gate de 24 h. T0011-T0015 son Wave 2 (performance). T0016 cierra con el manifest PWA.