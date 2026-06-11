---
title: "ADR-0002: Tailwind v4 + Angular CDK puntual — Angular Material 3 rechazado"
tags: [arquitectura, angular, tailwind, cdk, material, ui, fase-0]
status: active
created: 2026-06-10
updated: 2026-06-10
---

# ADR-0002 — Tailwind v4 + Angular CDK puntual (Material 3 rechazado)

## Estado

`active` — Decisión vigente. Aplica a todo el sitio (no por componente). Rige la selección de dependencias UI del spec 0001.

## Contexto

El sitio de [[spec-0001-redisenio-portafolio-obstetra]] es un **landing/portfolio** con identidad visual muy custom:

- **Paleta warm/pastel definida por la clienta** (sección 4.8 del spec):
  - `malva` `#8B6F7C` (primario)
  - `arena` `#C4A882` (acento)
  - `salvia` `#5C7A6B` (CTA)
  - `crema` `#F7F0EA` (fondo)
  - `tierra` `#2D2A27` (texto)
- **Tokens ya cableados en Tailwind v4** con la nueva sintaxis CSS-first (`@theme` en `src/styles/tailwind.css`), con escalas 100/300/500/700/900 para `primary`, `accent`, `cta`, y escalas planas para `background`, `text`.
- **Animaciones densas** (GSAP + ScrollTrigger, Fase 3) y **Lottie en el hero** ([[T0067]]).
- **Tipografía mixta**: Montserrat (headings), Inter (body), Playfair Display (subtítulos/eyebrows).
- **Sitio público en producción** para una clienta real (obstetra/ginecóloga). No es una app data-heavy con tablas, datepickers, autocomplete o formularios complejos.
- **Componentes interactivos requeridos**: menú hamburguesa, scroll-spy, FAB de WhatsApp, carousel de paquetes, accordion de categorías del blog, modal de imagen. **No requiere** datepicker, table, autocomplete, tree-view, stepper, snackbar global, ni form controls reactivos.

La pregunta arquitectónica es: **¿usar Angular Material 3 (o PrimeNG / NG-ZORRO) para los componentes interactivos, o quedarse con Tailwind v4 + Angular CDK como primitivas puntuales de comportamiento?**

## Decisión

**Usar Tailwind v4 para todo el layout y los estilos visuales. Usar Angular CDK (`@angular/cdk`, ya instalado en `package.json` v19.2.19) como proveedor exclusivo de primitivas de comportamiento sin estilos. NO instalar Angular Material 3, ni PrimeNG, ni NG-ZORRO.**

**Alcance de Tailwind v4:**
- Sistema de utilidades (spacing, color, typography, layout, flex/grid, responsive breakpoints).
- `@theme` con los design tokens de la paleta (sección "Contexto" arriba).
- Variantes `hover:`, `focus:`, `active:`, `dark:` (aunque `dark:` no se usa, no se excluye), `motion-safe:` / `motion-reduce:`.
- Cualquier elemento visual: colores, sombras (con `box-shadow` arbitrario si hace falta), bordes, tipografía, espaciado, responsive.

**Alcance de Angular CDK (importes puntuales, no global):**
- `Overlay` / `OverlayModule`: posicionamiento del menú móvil, modal de imagen.
- `A11yModule` (`FocusTrap`, `LiveAnnouncer`, `InteractivityChecker`): accesibilidad del modal y del menú móvil.
- `ScrollingModule` (`CdkScrollable`, `ViewportRuler`): scroll-spy del topbar.
- `PortalModule`: si en el futuro se necesita inyectar overlays dinámicos.

**Lo que NO se usa:**
- `@angular/material/*` (cualquier módulo).
- `mat-` design tokens, `mat.theme-color()`, M3 elevation.
- PrimeNG, NG-ZORRO, Nebular, Clarity, primeng, Spartan (todas las "UI library batteries included" se rechazan por la misma razón).
- Headless UI Angular o Radix Angular (evaluados como alternativa C abajo).

**Componentes interactivos simples** (botones, cards, nav, accordion) **se construyen manualmente** con Tailwind + ARIA. Para la complejidad de este sitio (5 componentes, ~6 elementos interactivos únicos) es trivial: `<button>` con `aria-expanded` para el menú, `<details>`/`<summary>` para el accordion, etc. No se justifica una UI library para esto.

## Consecuencias

### Positivas

- **Máximo control visual.** Cada pixel responde a la paleta warm. No hay un solo `mat-elevation-z*` ni un `mat-sys-*` color que sobre-escribir; no hay curvas de theming M3 que aprender. La clienta puede pedir "un poco más cálido" y el cambio es una línea en `tailwind.css`.
- **Bundle significativamente más pequeño.** Angular CDK en uso puntual ronda los ~30 KB gzipped; Angular Material 3 con todos los módulos usados (button, card, menu, dialog, sidenav) ronda los ~300+ KB gzipped. El budget del spec 0001 (sección 8.1) es `< 200 KB gzipped JS` — incompatible con Material 3.
- **Cero conflicto con Tailwind v4.** El `@theme` de Tailwind y los design tokens de Material 3 (`mat.theme()`) usan espacios de nombres distintos pero ambos pelean por `color-scheme`, `color`, `background-color` y las variables CSS globales. Tener ambos en el mismo proyecto es una fuente constante de especificidad ganada por el orden de imports. Con CDK + Tailwind esto desaparece.
- **Alineación con el ecosistema Angular.** `@angular/cdk` es del mismo Angular team que `@angular/core`; comparte versiones, breaking changes, y soporta el mismo ciclo de releases LTS. Material 3 también, pero arrastra el costo de los estilos que no necesitamos.
- **El cliente no ve la "marca" Material/PrimeNG en su sitio.** Para un sitio profesional de una obstetra, el look & feel genérico de Material (ripples, elevation M3, tipografía Roboto por defecto) es contraproducente. Con CDK + Tailwind custom, el sitio se siente único.
- **Tree-shaking natural.** Solo se importa de `@angular/cdk` lo que se usa (`Overlay`, `A11y`, etc.). ESM moderno + Angular CLI hacen esto correctamente sin config adicional.
- **Coexistencia limpia con GSAP y Lottie.** GSAP manipula clases Tailwind sin problemas; Lottie se renderiza dentro de contenedores Tailwind. Material 3 añade capas de `::before`/`::after` con `position: absolute` y `z-index` que pueden interferir con animaciones y posicionamiento de Lottie.
- **El spec 0001 (sección 4.2, decisión D2) ya recomienda esta opción** sobre Material 3, con justificación idéntica.

### Negativas y riesgos

- **Hay que construir manualmente algunos componentes que Material 3 daría "gratis"** (datepicker, autocomplete, table virtual, tree). Mitigación: el inventario del sitio (sección 5 del spec) muestra que **ninguno de estos componentes se necesita**. Si en el futuro aparece un requerimiento de datepicker (p. ej. para agendar citas), se evalúa instalar `@angular/material` o `@angular/cdk/datepicker` (que sí existe y es headless) puntualmente para ese caso, no globalmente.
- **Costo inicial de accesibilidad manual.** Construir un modal accesible con CDK requiere saber usar `cdkTrapFocus`, `cdkAriaLive`, `Esc` key handler. Mitigación: el spec ya tiene tareas específicas para integrar CDK en el menú móvil (cuando se implemente post-Fase 2) y los componentes simples (`<button>`, `<nav>`, `<details>`) ya son accesibles por defecto.
- **Riesgo de "reinventar la rueda" para componentes que sí se necesitan** (modal, menú móvil, accordion). Mitigación: límite claro de qué se considera "componente" en este sitio (ver alcance arriba). Si un componente crece en complejidad, se re-evalúa con un nuevo ADR.
- **Si el cliente pide un look más "neutro / institucional"** en el futuro (poco probable dado el brief, pero posible), Material 3 daría ese look más rápido. Mitigación: en ese escenario, el costo de adoptar Material 3 sobre una base CDK + Tailwind es relativamente bajo (instalar `@angular/material`, importar módulos donde haga falta, reescribir solo los componentes que el cliente quiera "neutralizar"). No es una puerta cerrada.
- **No se aprovecha el sistema de theming M3** (color roles, density, dynamic color desde una imagen). Mitigación: el spec 0001 (sección 4.8) define 5 colores con sus escalas 100-900, que es un superset funcional de los roles M3 (primary, secondary, tertiary, surface, on-surface). La paleta custom es al menos tan expresiva como M3 para este caso de uso.

### Neutras

- **No hay impacto en SEO ni en performance runtime más allá del bundle.** Las dos opciones (CDK + Tailwind vs Material 3 + Tailwind) renderizan HTML similar; la diferencia es puramente de peso de JS y de control de estilos.
- **El "look corporativo Material" no es ni positivo ni negativo** — es una decisión de marca que la clienta ya tomó al pedir warm/pastel custom.

## Alternativas consideradas

| Opción | Cómo | ✅ | ❌ | Veredicto |
|---|---|---|---|---|
| **A. Angular Material 3** | Instalar `@angular/material@^19`, usar `mat-button`, `mat-card`, `mat-menu`, `mat-dialog`, etc. Theming con `mat.theme()` o prebuilt themes + overrides. | Componentes accesibles out-of-the-box; theming M3 con design tokens; documentación exhaustiva. | Impone estilos que hay que sobre-escribir masivamente para la paleta warm; bundle ~300+ KB; curva de theming M3 (color roles, density, dynamic color); ripple effects y elevation M3 rompen la identidad visual custom; el sitio es landing, no app data-heavy — los componentes "útiles" de Material se usan en <10% del sitio. | **Rechazada** — la sobre-imposición de estilos y tokens destruye la identidad visual custom y dispara el bundle. |
| **B. PrimeNG / NG-ZORRO** | Instalar `primeng` o `ng-zorro-antd`, usar sus componentes con tema custom. | Catálogo enorme (data table, tree, calendar, etc.); i18n built-in; soporte de muchos casos data-heavy. | Imponen identidades visuales fuertes (Aura/Lara para PrimeNG, Ant Design para NG-ZORRO) que requieren sobre-escritura masiva; bundle base ~200+ KB solo en themes; menos idiomático para Angular standalone que Material; curva de theming propia. | **Rechazada** — mismos problemas que Material 3, con menos integración con el ecosistema Angular. |
| **C. Tailwind + Headless UI Angular / Radix Angular** | Usar Tailwind + `@headlessui/angular` o `radix-ng` para primitivas accesibles (Menu, Dialog, Popover) sin estilos. | Componentes accesibles out-of-the-box; sin opinión visual; buen tree-shaking; cubren más casos interactivos que CDK (Combobox, Tabs, etc.). | Librerías de terceros fuera del Angular team; cadencia de releases menos predecible que `@angular/cdk`; Radix Angular (`radix-ng`) es relativamente nuevo y aún no tiene la madurez de CDK; Headless UI Angular es mantenido por la comunidad Tailwind Labs pero con releases más lentos. | **Viable pero no adoptada** — CDK ya cubre el subconjunto que necesitamos (Overlay, FocusTrap, A11y). Sumar otra librería de componentes para ganar Combobox o Tabs (que no necesitamos) sería YAGNI. Se re-evalúa si el alcance del sitio crece más allá del landing. |
| **D. Tailwind v4 + Angular CDK puntual (esta decisión)** | Tailwind para todo lo visual; CDK para primitivas puntuales de comportamiento (overlay, focus trap, scroll); componentes simples construidos a mano con ARIA. | Máximo control visual; bundle mínimo (~30 KB CDK); cero conflicto con Tailwind; del mismo Angular team; trivial para la complejidad del sitio. | Hay que construir manualmente datepicker/table/combobox si aparecen; costo inicial de saber usar `cdkTrapFocus` y `Overlay`. | **Recomendada — adoptada.** |

## Notas de implementación

- **Spec de referencia:** [[spec-0001-redisenio-portafolio-obstetra]], sección 4.2 (decisión D2) y sección 4.8 (paleta).
- **Tarea que origina este ADR:** [[T0019]].
- **Dependencias afectadas (package.json actual, ya ejecutada la Fase 0):**
  - ✅ `@angular/cdk@^19.2.19` — instalado, se mantiene.
  - ❌ `@angular/material` — **NO instalar**.
  - ❌ `primeng`, `ng-zorro-antd`, `radix-ng`, `@headlessui/angular` — **NO instalar**.
- **Cuándo se importa CDK en el código:** solo en los lugares donde se necesita comportamiento (overlay del menú móvil, focus trap del modal de imagen, scroll-spy del topbar). Cada import debe ser explícito:
  ```ts
  // Ejemplo: solo lo que se usa
  import { Overlay, OverlayModule } from '@angular/cdk/overlay';
  import { A11yModule, FocusTrapDirective } from '@angular/cdk/a11y';
  ```
  No usar `import { ... } from '@angular/cdk'` (barrel import) — preferible importar del submódulo específico para tree-shaking óptimo.
- **Theme tokens de Tailwind v4** (en `src/styles/tailwind.css` con `@theme`): las escalas `primary-100/300/500/700/900`, `accent-100/300/500/700`, `cta-100/300/500/700/900` y los planos `background`, `background-alt`, `text`, `text-muted`, `text-inverse` **son la única fuente de verdad** para colores. **Prohibido** introducir variables `--mat-*`, `--sys-*`, o hex hardcoded en componentes.
- **Contraste WCAG AA** (verificable con `contrast-ratio.com` o axe DevTools): la paleta actual cumple con `text-tierra` sobre `bg-crema` (ratio > 12:1) y `bg-salvia-500` con `text-crema` (ratio > 4.5:1). Si se agregan tonos nuevos, validar antes de mergear.
- **Relación con otros ADRs:**
  - [[ADR-0001]] (Fusión Signals + Tailwind) es **complementario y presupone esta decisión**: la estrategia de migración leaf→root funciona porque Tailwind v4 es el sistema de estilos común. Si hubiéramos adoptado Material 3, la fusión seguiría siendo válida pero con overrides de `mat-` classes en lugar de utilities Tailwind.
  - La decisión D6 del spec (mantener Zone.js) es independiente.
  - Las decisiones D3 (Prerender), D4 (Markdown blog), D5 (GSAP) son ortogonales a la elección de UI library.
- **Plan de salida (rollback)**, si en el futuro la clienta pide explícitamente "look Material":
  1. `npm install @angular/material@^19`
  2. Agregar `provideAnimationsAsync()` a `app.config.ts` (no `provideAnimations()`, deprecated).
  3. Importar módulos Material **solo en los componentes que la clienta quiera "neutralizar"** (típicamente botones primarios y cards de servicios).
  4. Sobreescribir theme M3 con `@angular/material` theme mixins para alinear con la paleta warm.
  5. Mantener Tailwind v4 para layout y espaciado.
  No se contempla un rollback completo a PrimeNG/NG-ZORRO — son alternativas excluyentes, no complementarias.
- **Cuándo revisar este ADR:**
  - Si el sitio gana una sección con data tables, datepickers, o formularios complejos (p. ej. sistema de agendamiento de citas).
  - Si el alcance crece más allá de landing/portfolio (p. ej. un panel admin para la obstetra).
  - Si Angular team publica una API de CDK que cubra un componente que hoy se construye a mano.
  En cualquiera de estos casos, abrir un ADR-0003 que re-evalúe la decisión.
