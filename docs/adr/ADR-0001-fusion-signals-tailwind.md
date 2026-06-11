---
title: "ADR-0001: Fusión Signals + Tailwind por componente en una sola pasada (leaf → root)"
tags: [arquitectura, angular, signals, tailwind, migracion, fase-1+2b]
status: active
created: 2026-06-10
updated: 2026-06-10
---

# ADR-0001 — Fusión Signals + Tailwind por componente (una sola pasada)

## Estado

`active` — Decisión vigente. Rige la ejecución de [[T0039]] a [[T0055]] (Fase 1+2B del spec).

## Contexto

El proyecto actual ([[spec-0001-redisenio-portafolio-obstetra]]) tiene **5 componentes standalone** que deben migrarse en Fase 1+2B:

| Componente | Path real | Dependencias |
|---|---|---|
| `FooterComponent` | `src/app/shared/footer/` | ninguna (leaf) |
| `TopbarComponent` | `src/app/shared/topbar/` | ninguna (leaf) |
| `BlogDetailComponent` | `src/app/blog/blog-detail.component.ts` | `BlogContentService`, route resolver |
| `BlogComponent` | `src/app/blog/blog.component.ts` | `BlogContentService` |
| `HomeComponent` | `src/app/home/home.component.ts` | `GsapService`, `Lottie`, hijos del router (root) |

Cada componente necesita DOS migraciones simultáneas:

1. **TS → Signals**: convertir propiedades a `signal()` / `computed()` / `input()` / `output()`, reemplazar `@Input`/`@Output`/`@HostListener` por equivalentes reactivos, usar `inject()`.
2. **SCSS → Tailwind v4**: eliminar `~2000 líneas` de SCSS custom y reescribir el template con utilities de Tailwind v4 (`@theme` tokens ya definidos en `src/styles/tailwind.css` con la paleta nueva: `bg-malva`, `text-tierra`, `bg-crema`, `text-salvia`).

El plan original (sección 4.1 del spec 0001) proponía ejecutar estas migraciones en **dos fases separadas**:
- **Fase A**: convertir todo el TS a Signals (manteniendo el SCSS viejo con paleta rosa/fucsia).
- **Fase B**: reemplazar el SCSS viejo con Tailwind v4 (sobre los componentes ya con Signals).

**El problema:** cada componente se tocaría dos veces. Con 5 componentes esto implica:
- 10 commits de cambio en lugar de 5.
- Un **estado intermedio** en el que conviven Signals con la paleta rosa/fucsia vieja (`#9c3f63`, `#7f2f4c`, etc.), exactamente el estado que la clienta rechaza y que el gate "cero rosa" (`grep -rE "#(9c3f63|7f2f4c|...)"`) penaliza.
- Riesgo de regresiones: un componente que pasó Fase A sin problemas visuales puede romper al migrar Fase B por cambios de specificity, orden de imports o clases utilitarias con misma semántica que las SCSS originales.

## Decisión

**Migrar cada componente en UNA sola pasada atómica: Signals (TS) + Tailwind (template) en el mismo PR, eliminando el `.scss` asociado en la misma tarea.**

Orden de ejecución **leaf → root** (de menor a mayor dependencia), definido en la sección 5.3 del spec 0001:

1. [[T0039]] — `FooterComponent` (sin hijos, estático)
2. [[T0040]] + [[T0041]] — `TopbarComponent` (sin hijos, signals de UI)
3. [[T0042]] + [[T0043]] — `BlogDetailComponent` (depende del resolver)
4. [[T0044]] + [[T0045]] — `BlogComponent` (consume `BlogContentService`)
5. [[T0046]]–[[T0053]] — `HomeComponent` (raíz: 7 sub-secciones, divididas en sub-tareas T0046 a T0052 para controlar el tamaño del diff)

Cada PR cumple simultáneamente:
- `grep -r "@angular/animations\|@angular/forms" src/app/components/<componente>/` → 0
- `ls src/app/components/<componente>/*.scss 2>/dev/null` → vacío (`.scss` eliminado)
- `grep -rE "#(9c3f63|7f2f4c|...)" src/app/components/<componente>/` → 0 (gate "cero rosa")
- `ng build` → pasa sin warnings
- Todas las propiedades reactivas son `signal()` / `computed()` / `input()` / `output()`

## Consecuencias

### Positivas

- **Cada componente se toca una sola vez.** Cero retrabajo: el diff de Tailwind no se hace sobre Signals viejos, ni viceversa.
- **Eliminación inmediata de la paleta rosa/fucsia desde el primer componente migrado.** No hay estado intermedio "Signals + rosa viejo" que un reviewer o la clienta pueda ver.
- **PRs más limpios desde el punto de vista conceptual.** Un PR = "este componente se migró". El reviewer evalúa un cambio cohesivo (TS + template) en lugar de dos cambios ortogonales.
- **Menos PRs totales.** 5 componentes → 5 PRs (o N según división de `HomeComponent`) en lugar de 10+.
- **El gate "cero rosa" se cumple por construcción**, no por remiendo posterior. Si una migración de un componente deja un hex rosa en algún `.scss` residual, el gate del propio PR lo bloquea.
- **Validación de paleta más temprana.** El primer componente migrado (Footer) ya prueba la `@theme` de Tailwind v4 contra el contraste WCAG AA y la integridad visual; cualquier ajuste de tokens se descubre en minutos, no en la última fase.
- **Alineación con el spec.** El spec 0001 (sección 4.1) ya recomienda explícitamente esta opción B ("Fusión por componente") sobre la opción A ("Fases separadas").

### Negativas y riesgos

- **Diffs más grandes por PR.** Un componente complejo (especialmente `HomeComponent`, ~1194 líneas de SCSS) genera un diff de varios cientos de líneas TS + template. Mitigación: dividir `HomeComponent` en 7 sub-tareas (T0046 TS, T0047 hero, T0048 "Quién soy", T0049 services, T0050 packages, T0051 testimonials, T0052 contact, T0053 eliminación final del SCSS). Cada sub-tarea mantiene el gate "cero rosa" verificable.
- **Más atención por PR.** El reviewer debe evaluar simultáneamente lógica (Signals) y presentación (Tailwind). Mitigación: usar el comando de gate automatizado (definido en `tasks.md` sección "Convenciones") como primera línea de revisión, y reservar la revisión manual para la lógica.
- **Si Tailwind v4 rompe en medio de la migración**, no hay forma fácil de rollback parcial: el `.scss` ya se eliminó. Mitigación: `git revert <commit>` del PR completo; el spec 0001 (sección 10) documenta el plan de rollback (fijar versión, migrar a Tailwind v3, o volver a SCSS modular con CSS custom properties de la paleta nueva).
- **Acoplamiento entre dos cambios en un solo PR** dificulta el "bisect" cuando se introduce un bug. Mitigación: los commits dentro del PR deben ser atómicos (un commit por sub-tarea de `HomeComponent`); el merge squash solo si el reviewer lo prefiere.
- **`HomeComponent` sigue siendo grande** incluso dividido en 7 sub-tareas: TS (T0046) + 6 secciones (T0047-T0052) + cleanup (T0053). Total 8 tareas para un solo archivo. Aceptable: el orden leaf→root garantiza que el resto del proyecto ya esté migrado cuando se ataque `HomeComponent`, así que el reviewer tiene contexto completo.

### Neutras

- **No se gana ni se pierde performance** por la fusión. La elección es puramente organizativa del trabajo.
- **Zone.js se mantiene** en `app.config.ts` (`provideZoneChangeDetection`). Esta es una decisión separada del spec 0001 (sección 4.6, decisión D6) y no se ve afectada por este ADR. Los componentes usan Signals para reactividad granular, pero Zone.js sigue como mecanismo de CD. Eliminar Zone.js queda como mejora futura para Angular 20.x.

## Alternativas consideradas

| Opción | Cómo | ✅ | ❌ | Veredicto |
|---|---|---|---|---|
| **A. Dos pasadas (Signals primero, Tailwind después)** | Fase 1 migra todo el TS a Signals conservando SCSS viejo. Fase 2 reemplaza SCSS con Tailwind. | Cada fase es atómica; diffs más pequeños por PR. | Cada componente se modifica 2 veces; estado intermedio Signals + rosa/fucsia; 10+ PRs; doble revisión. | **Rechazada** — duplica retrabajo sin beneficio claro dado que solo hay 5 componentes. |
| **B. Fusión por componente (esta decisión)** | Por cada componente: TS→Signals + SCSS→Tailwind en un solo PR, leaf→root. | Una sola pasada por componente; cero estado intermedio rosa; PRs cohesivos; gate "cero rosa" por construcción. | Diffs grandes por PR (mitigado dividiendo `HomeComponent`); revisión mixta TS+template. | **Recomendada** — adopted. |
| **C. Por feature / por sección transversal** | Migrar "toda la home" (Header + Hero + Services + ...) en un PR, después "todo el blog" en otro PR, etc. | Permite revisar coherencia visual entre componentes de la misma feature. | Requiere coordinación cross-componente; un PR toca varios archivos; rompe el orden leaf→root; si la home cambia de criterio a mitad, hay que rehacer el blog. | **Rechazada** — no escala con un equipo de 1 desarrollador; complica el orden de dependencias. |
| **D. Monorepo de PRs en paralelo** | Varios PRs simultáneos por componente, cada uno a una rama feature, mergeo al final. | Aparentemente más rápido. | Muy difícil de coordinar para 1 desarrollador; conflictos de merge casi seguros (todos tocan `styles.scss`, `app.config.ts`, theme tokens); pierde la propiedad de "una pasada atómica por componente". | **Rechazada** — overhead de coordinación supera cualquier ganancia. |

## Notas de implementación

- **Spec de referencia:** [[spec-0001-redisenio-portafolio-obstetra]], sección 4.1 (decisión D1) y sección 5.3 (Fase 2 — orden leaf→root).
- **Tareas que implementan esta decisión:** [[T0019]] (creación de este ADR), [[T0039]]–[[T0055]] (Fase 1+2B completa).
- **Gate "cero rosa"** (automatizable, sección "Convenciones" de `tasks.md`):
  ```bash
  grep -rE "#(9c3f63|7f2f4c|ae567b|b02875|8a4565|6d5960|43363c|fff9fb|fffaf7|fff6ef|efe0e9|d8c1cc|f2d9e6)" src/
  ```
  Debe retornar **cero coincidencias**. Se ejecuta al final de cada sub-tarea y se valida en el gate [[T0056]].
- **División de `HomeComponent`** (mitigación del riesgo de diff grande):
  - T0046: TS → signals (sin tocar template)
  - T0047: sección hero (incluye LCP image con `priority`)
  - T0048: sección "Quién soy"
  - T0049: sección services
  - T0050: sección packages (carousel)
  - T0051: sección testimonials
  - T0052: sección contact
  - T0053: eliminación de `home.component.scss` y verificación de build
- **Convención de commit:** un commit por sub-tarea con mensaje `feat(home): <descripción> (T0047)`. Squash opcional al hacer merge.
- **PR template sugerido:** incluir antes/después de screenshots del componente, link al gate "cero rosa" pasado, y `ng build` output truncado.
- **Si Angular 19.x publica una nueva release que rompa la API de Signals** durante la migración: el plan de salida (sección 10 del spec 0001) recomienda fijar la versión en `package.json` antes de empezar la Fase 1+2B.
- **Relación con otros ADRs:**
  - [[ADR-0002]] (CDK vs Material 3) es ortogonal: este ADR no presupone ninguna decisión de UI library.
  - La decisión D6 del spec (mantener Zone.js, no migrar a zoneless) es independiente y se respeta en cada migración de componente.
