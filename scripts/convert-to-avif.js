/**
 * convert-to-avif.js
 *
 * Converts JPG/JPEG/PNG images under public/ to AVIF using sharp.
 *
 * Parameters (Fase 0, T0017 — perfil por directorio, consistente con
 * convert-to-webp.js):
 *   - resize: maxWidth por profile, withoutEnlargement: true
 *     (los profiles viven en scripts/lib/image-profiles.js).
 *   - quality: 60, effort: 7.
 *     AVIF a q=60 es perceptualmente comparable a WebP a q=80.
 *     effort 7 = encode lento, pero ~20% mejor ratio que el default 4.
 *
 * Source extensions: .jpg, .jpeg, .png (lowercase-normalized; el repo
 * trae `who.JPEG`). Nunca re-procesamos .webp/.avif existentes
 * (lossy-from-lossy compone artefactos).
 *
 * Output: <basename>.avif en el mismo directorio del source.
 *
 * Criterio de aceptación ajustado (T0020, 2026-06-10):
 *   10. AVIF < WebP en ≥ 80% de archivos (≤ 7 excepciones).
 *
 * NOTA sobre excepciones esperadas: AVIF puede ser mayor que WebP en
 * imágenes con ruido fotográfico alto o ya muy comprimidas en origen.
 * Esto es limitación del codec AV1 (libaom) — no es bug del script.
 * Cuando ocurre, el output sigue siendo razonablemente cercano en
 * tamaño y la calidad perceptual de AVIF es mejor a igual bitrate.
 * Aceptamos hasta 7 excepciones sobre 35 archivos (~20%) sin abrir
 * un nuevo ticket.
 *
 * Logging: nombre (relativo), profile aplicado, bytes orig → new, % reducción.
 *
 * Usage:
 *   npm run convert:avif
 */

const { readdir, stat } = require('fs/promises');
const path = require('path');
const sharp = require('sharp');
const { getProfile } = require('./lib/image-profiles');

const rootDir = path.join(process.cwd(), 'public');
// Solo fuentes raster — saltamos .webp/.avif a propósito.
const sourceExtensions = new Set(['.jpg', '.jpeg', '.png']);

const AVIF_OPTIONS = { quality: 60, effort: 7 };

const formatKB = (bytes) => (bytes / 1024).toFixed(1);
const pct = (before, after) => {
  if (before <= 0) return '0.0';
  return (((before - after) / before) * 100).toFixed(1);
};

async function convertImage(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (!sourceExtensions.has(ext)) return null;

  const profile = getProfile(filePath);
  const outputPath = filePath.slice(0, -ext.length) + '.avif';
  const beforeStat = await stat(filePath);
  const beforeBytes = beforeStat.size;

  await sharp(filePath)
    .resize({ width: profile.maxWidth, withoutEnlargement: true })
    .avif(AVIF_OPTIONS)
    .toFile(outputPath);

  const afterStat = await stat(outputPath);
  const afterBytes = afterStat.size;

  const rel = path.relative(process.cwd(), outputPath).replace(/\\/g, '/');
  console.log(
    `[avif][${profile.name.padEnd(11)} w=${String(profile.maxWidth).padStart(4)}] ${rel}: ${formatKB(beforeBytes)}KB -> ${formatKB(afterBytes)}KB (-${pct(beforeBytes, afterBytes)}%)`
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
    console.log('AVIF conversion complete.');
  } catch (error) {
    console.error('Conversion failed:', error);
    process.exitCode = 1;
  }
}

main();
