const { readdir, stat } = require('fs/promises');
const path = require('path');
const sharp = require('sharp');

const rootDir = path.join(process.cwd(), 'public');
const targetExtensions = new Set(['.jpg', '.jpeg', '.png', '.gif', '.tif', '.tiff', '.bmp']);
const quality = 80;

async function convertImage(filePath) {
  const ext = path.extname(filePath);
  if (!targetExtensions.has(ext.toLowerCase())) return;

  const outputPath = filePath.slice(0, -ext.length) + '.webp';
  try {
    await sharp(filePath).webp({ quality }).toFile(outputPath);
    console.log(`Converted -> ${path.relative(process.cwd(), outputPath)}`);
  } catch (error) {
    console.error(`Failed converting ${filePath}:`, error);
  }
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
