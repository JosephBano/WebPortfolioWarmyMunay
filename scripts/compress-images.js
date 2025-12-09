const { readFile, readdir, stat, writeFile } = require('fs/promises');
const path = require('path');
const sharp = require('sharp');

const rootDir = path.join(process.cwd(), 'public');
const targetExtensions = new Set(['.webp']);
const preferredSources = ['.jpg', '.jpeg', '.png', '.tif', '.tiff', '.bmp'];

const profiles = [
  {
    name: 'testimonials',
    test: /home-general[\\/]+testimonial/i,
    maxWidth: 120,
    minWidth: 80,
    startQuality: 50,
    minQuality: 25,
    targetKB: 15,
    maxKB: 60
  },
  {
    name: 'blog',
    test: /blog-post[\\/]+/i,
    maxWidth: 1200,
    minWidth: 800,
    startQuality: 92,
    minQuality: 60,
    targetKB: 250,
    maxKB: 320
  },
  {
    name: 'hero',
    test: /home-header[\\/]+/i,
    maxWidth: 2000,
    minWidth: 1400,
    startQuality: 92,
    minQuality: 60,
    targetKB: 320,
    maxKB: 380
  },
  {
    name: 'services',
    test: /home-services[\\/]+/i,
    maxWidth: 500,
    minWidth: 375,
    startQuality: 85,
    minQuality: 60,
    targetKB: 200,
    maxKB: 250
  },
  {
    name: 'backgrounds',
    test: /backgrounds[\\/]+/i,
    maxWidth: 1920,
    minWidth: 1200,
    startQuality: 88,
    minQuality: 60,
    targetKB: 340,
    maxKB: 380
  },
  {
    name: 'icons',
    test: /shared[\\/]+/i,
    maxWidth: 50,
    minWidth: 50,
    startQuality: 88,
    minQuality: 60,
    targetKB: 340,
    maxKB: 380
  },
  {
    name: 'default',
    test: /.*/,
    maxWidth: 1600,
    minWidth: 900,
    startQuality: 85,
    minQuality: 60,
    targetKB: 260,
    maxKB: 320
  }
];

const pickProfile = (filePath) => profiles.find((profile) => profile.test.test(filePath)) || profiles[profiles.length - 1];
const formatKB = (bytes) => (bytes / 1024).toFixed(1);

async function pickSource(targetPath) {
  const dir = path.dirname(targetPath);
  const base = path.basename(targetPath, path.extname(targetPath));

  for (const ext of preferredSources) {
    const candidate = path.join(dir, `${base}${ext}`);
    try {
      const candidateStat = await stat(candidate);
      if (candidateStat.isFile()) {
        return candidate;
      }
    } catch (error) {
      // ignore missing candidate
    }
  }

  return targetPath;
}

async function encode(inputBuffer, profile, meta) {
  const maxBytes = (profile.maxKB ?? 320) * 1024;
  const targetBytes = (profile.targetKB ?? profile.maxKB ?? 320) * 1024;
  const startQuality = profile.startQuality ?? 70;
  const minQuality = profile.minQuality ?? 40;

  const hasWidth = typeof meta.width === 'number';
  let width = hasWidth && profile.maxWidth ? Math.min(profile.maxWidth, meta.width) : undefined;
  const minWidth = hasWidth && profile.minWidth ? profile.minWidth : undefined;

  const makeBuffer = async (quality, resizeWidth) => {
    let pipeline = sharp(inputBuffer);
    if (resizeWidth && hasWidth) {
      pipeline = pipeline.resize({ width: Math.min(resizeWidth, meta.width), withoutEnlargement: true });
    }
    return pipeline.webp({ quality, effort: 4 }).toBuffer();
  };

  let buffer = null;
  let qualityUsed = startQuality;
  let widthUsed = width;

  do {
    qualityUsed = startQuality;
    buffer = await makeBuffer(qualityUsed, widthUsed);

    while (buffer.length > maxBytes && qualityUsed - 5 >= minQuality) {
      qualityUsed -= 5;
      buffer = await makeBuffer(qualityUsed, widthUsed);
    }

    if (buffer.length <= maxBytes) break;
    if (!widthUsed) break;
    const nextWidth = Math.floor(widthUsed * 0.9);
    if (!nextWidth || (minWidth && nextWidth < minWidth)) break;

    widthUsed = Math.max(minWidth ?? nextWidth, nextWidth);
  } while (buffer.length > maxBytes);

  if (buffer.length < targetBytes && qualityUsed < 95) {
    for (let candidateQuality = Math.min(qualityUsed + 5, 95); candidateQuality <= 95; candidateQuality += 5) {
      const candidate = await makeBuffer(candidateQuality, widthUsed);
      if (candidate.length > maxBytes) break;
      buffer = candidate;
      qualityUsed = candidateQuality;
    }
  }

  return { buffer, qualityUsed, widthUsed };
}

async function compressFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (!targetExtensions.has(ext)) return;

  const profile = pickProfile(filePath);
  const sourcePath = await pickSource(filePath);
  const inputBuffer = await readFile(sourcePath);
  const meta = await sharp(inputBuffer).metadata();
  const before = await stat(filePath);

  const { buffer, qualityUsed, widthUsed } = await encode(inputBuffer, profile, meta);

  if (!buffer) {
    console.warn(`Skipping ${filePath} (no buffer generated)`);
    return;
  }

  try {
    await writeFile(filePath, buffer);
  } catch (error) {
    console.error(`Failed to write ${filePath}:`, error);
    return;
  }
  const afterSize = buffer.length;

  const rel = path.relative(process.cwd(), filePath).replace(/\\/g, '/');
  console.log(
    `[${profile.name}] ${rel}: ${formatKB(before.size)}kb -> ${formatKB(afterSize)}kb (q${qualityUsed}${
      widthUsed ? ` w${widthUsed}` : ''
    })`
  );
}

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await walk(fullPath);
    } else {
      await compressFile(fullPath);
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
    console.log('Image compression complete.');
  } catch (error) {
    console.error('Compression failed:', error);
    process.exitCode = 1;
  }
}

main();
