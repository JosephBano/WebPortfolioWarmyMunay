#!/usr/bin/env node
/**
 * scripts/check-wave2-providers.js
 *
 * Wave 2 / Wave 3 contract guard. Runs as `npm run check:wave2`.
 *
 *  T0014 — provideMarkdown() must NOT be wired into root appConfig.
 *  T0014 — BlogDetailComponent must declare provideMarkdown() locally.
 *  T0015 — ngx-markdown must be the only markdown provider (no Lottie).
 *  T0015 — gsap, lottie-web, ngx-lottie must NOT appear in package.json.
 *  T0015 — public/lottie/ must NOT exist (the asset bundle is gone).
 *  T0016 — public/manifest.webmanifest must exist with three icons,
 *           valid theme_color / background_color, and the three icon
 *           files must resolve on disk.
 *
 * Exits 0 when the contract holds; non-zero with a descriptive message
 * otherwise. Comments in app.config.ts are stripped before matching so
 * documentation of what was removed does not false-positive.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const failures = [];

function stripComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
}

function expect(missing, label) {
  if (missing) failures.push(label);
}

// --- T0014: app.config.ts must not wire markdown/lottie at root ---
const appConfigPath = path.join(root, 'src', 'app', 'app.config.ts');
if (!fs.existsSync(appConfigPath)) {
  failures.push(`src/app/app.config.ts not found at ${appConfigPath}`);
} else {
  const src = stripComments(fs.readFileSync(appConfigPath, 'utf8'));
  expect(/from\s+['"]ngx-markdown['"]/.test(src), "app.config.ts imports ngx-markdown");
  expect(/provideMarkdown\s*\(/.test(src), "app.config.ts calls provideMarkdown()");
  expect(/from\s+['"]ngx-lottie['"]/.test(src), "app.config.ts imports ngx-lottie");
  expect(/provideLottieOptions\s*\(/.test(src), "app.config.ts calls provideLottieOptions()");
  expect(/lottie-web/.test(src), "app.config.ts references lottie-web");
}

// --- T0014: BlogDetailComponent must provide markdown locally ---
const blogDetailPath = path.join(root, 'src', 'app', 'blog', 'blog-detail.component.ts');
if (!fs.existsSync(blogDetailPath)) {
  failures.push(`blog-detail.component.ts not found at ${blogDetailPath}`);
} else {
  const src = fs.readFileSync(blogDetailPath, 'utf8');
  expect(!/provideMarkdown\s*\(/.test(src), "blog-detail.component.ts does not call provideMarkdown()");
  expect(!/from\s+['"]ngx-markdown['"]/.test(src), "blog-detail.component.ts does not import ngx-markdown");
  expect(!/providers\s*:\s*\[[^\]]*provideMarkdown/.test(src),
    "blog-detail.component.ts does not declare provideMarkdown() in providers[]");
}

// --- T0015: package.json must not list removed dependencies ---
const pkgPath = path.join(root, 'package.json');
if (!fs.existsSync(pkgPath)) {
  failures.push(`package.json not found at ${pkgPath}`);
} else {
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  const allDeps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  expect('gsap' in allDeps, 'package.json still lists gsap dependency');
  expect('lottie-web' in allDeps, 'package.json still lists lottie-web dependency');
  expect('ngx-lottie' in allDeps, 'package.json still lists ngx-lottie dependency');
}

// --- T0015: public/lottie/ must be gone ---
const lottieDir = path.join(root, 'public', 'lottie');
expect(fs.existsSync(lottieDir), `public/lottie/ still exists at ${lottieDir}`);

// --- T0016: manifest + icon set + index.html linkage ---
const manifestPath = path.join(root, 'public', 'manifest.webmanifest');
if (!fs.existsSync(manifestPath)) {
  failures.push(`public/manifest.webmanifest missing`);
} else {
  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (e) {
    failures.push(`manifest.webmanifest is not valid JSON: ${e.message}`);
  }
  if (manifest) {
    expect(!manifest.name, 'manifest missing name');
    expect(!manifest.short_name, 'manifest missing short_name');
    expect(!manifest.theme_color, 'manifest missing theme_color');
    expect(!manifest.background_color, 'manifest missing background_color');
    expect(!Array.isArray(manifest.icons) || manifest.icons.length < 3,
      'manifest must declare at least 3 icons');
    if (Array.isArray(manifest.icons)) {
      for (const icon of manifest.icons) {
        const iconPath = path.join(root, 'public', icon.src);
        expect(!fs.existsSync(iconPath), `manifest icon missing: ${icon.src}`);
      }
    }
  }
}

const indexHtmlPath = path.join(root, 'src', 'index.html');
if (fs.existsSync(indexHtmlPath)) {
  const html = fs.readFileSync(indexHtmlPath, 'utf8');
  expect(!/rel="manifest"/.test(html), 'src/index.html missing <link rel="manifest">');
  expect(!/name="theme-color"/.test(html), 'src/index.html missing <meta name="theme-color">');
} else {
  failures.push('src/index.html not found');
}

if (failures.length === 0) {
  console.log('[check-wave2] OK — Wave 2 + Wave 3 contracts hold.');
  process.exit(0);
}

console.error('[check-wave2] FAIL — contracts violated:');
for (const f of failures) {
  console.error('  - ' + f);
}
process.exit(1);
