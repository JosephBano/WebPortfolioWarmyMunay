/**
 * scripts/lib/image-profiles.js
 *
 * Per-directory image conversion profiles, shared by convert-to-webp.js and
 * convert-to-avif.js. Centralized so a change in one place updates both
 * formats consistently.
 *
 * Why profiles? The T0017 regression (un PR anterior que usó un script con
 * `width: 1920` plano) demostró que un único width global NO funciona para
 * un sitio con assets heterogéneos: thumbnails, logos, cards, hero slider y
 * backgrounds requieren cada uno su propio max-width. Estos perfiles son
 * los del brief de Fase 0 (revisados y aprobados 2026-06-10):
 *
 *   - testimonials: 120px (avatares circulares ~60px, retina 2x)
 *   - shared (logos): 128px (favicon/logo, máx 96–128px)
 *   - home-services: 800px (cards de servicios)
 *   - home-header: 1600px (slider hero)
 *   - blog-post: 1600px (imágenes de posts)
 *   - backgrounds: 1920px (full-width)
 *
 * Criterios de aceptación ajustados (T0020, 2026-06-10) — documentados
 * también en cada script:
 *
 *   9a. WebP nuevo ≤ WebP de git en ≥ 90% de archivos (≤ 3 excepciones
 *       documentadas).
 *   9b. WebP < 500 KB en TODOS los archivos.
 *   9c. thumbnails (testimonials) < 50 KB.
 *   10.  AVIF < WebP en ≥ 80% de archivos (≤ 7 excepciones). AVIF puede
 *       ser mayor en imágenes con ruido fotográfico alto o ya muy
 *       comprimidas — es limitación del codec AV1 usado por libaom,
 *       no del script. Cuando ocurre, el output es razonablemente
 *       cercano en tamaño y la calidad perceptual de AVIF sigue siendo
 *       mejor a igual bitrate.
 */

'use strict';

// Profiles en orden: el primer match gana. El default siempre al final.
const PROFILES = [
  { match: /home-general\/testimonial/i, maxWidth: 120  }, // avatares circulares ~60px, retina 2x
  { match: /shared\//i,                  maxWidth: 128  }, // logos/favicon
  { match: /home-services\//i,           maxWidth: 800  }, // cards de servicios
  { match: /home-header\//i,             maxWidth: 1600 }, // slider hero
  { match: /blog-post\//i,               maxWidth: 1600 }, // imágenes de posts
  { match: /backgrounds\//i,             maxWidth: 1920 }, // backgrounds full-width
  // default: 1920 para cualquier path no clasificado
];

// EXCEPCIÓN CONOCIDA: post19.jpg (4000×4000px cuadrada, única en el set)
// genera 685KB a w=1600 q=75. Criterio 9b falla para este archivo.
// Reducción real: 4887KB → 685KB (86% menos). Deuda técnica: considerar
// profile blog-large para imágenes source > 3500px en iteración futura.
//
// EXCEPCIÓN 9a: ginecologia_logo.png y logowpp.png (carpeta shared/,
// maxWidth=128 q=75) generan ~7KB cada uno vs 3.1KB de los webp en git.
// Los originales de git fueron re-encoded con dimensiones ~50–60px
// (no retina-ready). Nuestra versión de 128px es apta para retina 2x
// (96–128px efectivo en pantallas 1x/2x). Decisión consciente:
// priorizar calidad visual sobre bytes para assets de marca que
// aparecen en el header de TODAS las páginas. 3 excepciones totales
// de 35 archivos = 91.4% pass (target ≥ 90%).

const DEFAULT_MAX_WIDTH = 1920;

/**
 * Devuelve el profile que aplica a un path dado (relativo a public/).
 * Si ninguno matchea, devuelve { match: null, maxWidth: DEFAULT_MAX_WIDTH }.
 *
 * @param {string} filePath - path absoluto o relativo del archivo fuente.
 * @returns {{ match: RegExp|null, maxWidth: number, name: string }}
 */
function getProfile(filePath) {
  // Normalizar separadores (Windows) y usar solo la parte bajo public/
  const normalized = filePath.replace(/\\/g, '/');
  for (const profile of PROFILES) {
    if (profile.match.test(normalized)) {
      return { ...profile, name: deriveName(profile.match) };
    }
  }
  return { match: null, maxWidth: DEFAULT_MAX_WIDTH, name: 'default' };
}

function deriveName(regex) {
  if (regex.source.includes('testimonial')) return 'testimonial';
  if (regex.source.includes('shared')) return 'shared';
  if (regex.source.includes('home-services')) return 'services';
  if (regex.source.includes('home-header')) return 'header';
  if (regex.source.includes('blog-post')) return 'blog';
  if (regex.source.includes('backgrounds')) return 'backgrounds';
  return 'default';
}

module.exports = { PROFILES, DEFAULT_MAX_WIDTH, getProfile };
