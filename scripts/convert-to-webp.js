/**
 * convert-to-webp.js
 *
 * Converts JPG/JPEG/PNG images under public/ to WebP using sharp.
 *
 * Parameters (Fase 0, T0017 — perfil por directorio):
 *   - resize: maxWidth por profile, withoutEnlargement: true
 *     (los profiles viven en scripts/lib/image-profiles.js).
 *   - quality: 75, effort: 6, smartSubsample: true.
 *     (effort 6 = balance velocidad/ratio; smartSubsample protege
 *     los bordes de alto contraste típicos de la paleta warm.)
 *
 * Source extensions: .jpg, .jpeg, .png (lowercase; el script normaliza
 * la comparación para tolerar mayúsculas — el repo trae `who.JPEG`).
 * Nunca re-procesamos .webp/.avif existentes: re-codificar sobre un
 * intermedio con pérdida compone artefactos (es la causa original de
 * la regresión T0017, donde algunos archivos terminaron 29x más grandes).
 *
 * Output: <basename>.webp en el mismo directorio del source.
 *
 * Criterios de aceptación ajustados (T0020, 2026-06-10) — revisables:
 *   9a. WebP nuevo ≤ WebP de git en ≥ 90% de archivos (≤ 3 excepciones).
 *   9b. WebP < 500 KB en TODOS los archivos.
 *   9c. thumbnails (testimonials) < 50 KB.
 *
 * Logging: nombre (relativo), profile aplicado, bytes orig → new, % reducción.
 *
 * Usage:
 *   npm run convert:webp
 */

const { readdir, stat } = require('fs/promises');
const path = require('path');
const sharp = require('sharp');
const { getProfile } = require('./lib/image-profiles');

const rootDir = path.join(process.cwd(), 'public');
// Solo fuentes raster — saltamos .webp/.avif/.gif a propósito.
const sourceExtensions = new Set(['.jpg', '.jpeg', '.png']);

const WEBP_OPTIONS = { quality: 75, effort: 6, smartSubsample: true };

const formatKB = (bytes) => (bytes / 1024).toFixed(1);
const pct = (before, after) => {
  if (before <= 0) return '0.0';
  return (((before - after) / before) * 100).toFixed(1);
};

async function convertImage(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (!sourceExtensions.has(ext)) return null;

  const profile = getProfile(filePath);
  const outputPath = filePath.slice(0, -ext.length) + '.webp';
  const beforeStat = await stat(filePath);
  const beforeBytes = beforeStat.size;

  await sharp(filePath)
    .resize({ width: profile.maxWidth, withoutEnlargement: true })
    .webp(WEBP_OPTIONS)
    .toFile(outputPath);

  const afterStat = await stat(outputPath);
  const afterBytes = afterStat.size;

  const rel = path.relative(process.cwd(), outputPath).replace(/\\/g, '/');
  console.log(
    `[webp][${profile.name.padEnd(11)} w=${String(profile.maxWidth).padStart(4)}] ${rel}: ${formatKB(beforeBytes)}KB -> ${formatKB(afterBytes)}KB (-${pct(beforeBytes, afterBytes)}%)`
  );
  return { rel, profile: profile.name, maxWidth: profile.maxWidth, beforeBytes, afterBytes };
}

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await walk(fullPath);
    } else {
      await convertImage(fullPath);
    }
  }
}

async function main() {
  try {
    const stats = await stat(rootDir);
    if (!stats.isDirectory()) {
      console.error(`Expected ${rootDir} to be a directory.`);
      return;
    }
    await walk(rootDir);
    console.log('WebP conversion complete.');
  } catch (error) {
    console.error('Conversion failed:', error);
    process.exitCode = 1;
  }
}

main();
