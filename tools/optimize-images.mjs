#!/usr/bin/env node
// Resize and convert images to AVIF and WebP at several widths, and print a
// ready <picture> element with correct width/height for each one.
//
// Usage: node tools/optimize-images.mjs <input file or dir> [--out <dir>] [--widths 640,960,1440] [--quality 60]
// Requires the optional dependency "sharp" (installed by npm install unless you used --omit=optional).
import { mkdir, readdir, stat } from 'node:fs/promises';
import { basename, extname, join, relative, resolve } from 'node:path';

const args = process.argv.slice(2);
if (!args.length || args.includes('-h') || args.includes('--help')) {
  console.log(`Usage: node tools/optimize-images.mjs <input file or dir> [options]

Options:
  --out <dir>        output directory (default: <input dir>/optimized)
  --widths <list>    target widths in px (default: 640,960,1440,1920). Never upscales.
  --quality <n>      AVIF quality 1-100 (default: 55). WebP uses n + 20, capped at 90.

Input formats: jpg, jpeg, png, webp, tiff. Prints a <picture> snippet per image.`);
  process.exit(args.length ? 0 : 2);
}

let sharp;
try {
  sharp = (await import('sharp')).default;
} catch {
  console.error('This tool needs "sharp". Run: npm install sharp');
  process.exit(2);
}

const opt = (name, def) => {
  const i = args.indexOf(name);
  return i > -1 ? args[i + 1] : def;
};
const input = resolve(args.find((a, i) => !a.startsWith('--') && !['--out', '--widths', '--quality'].includes(args[i - 1])));
const widths = opt('--widths', '640,960,1440,1920').split(',').map(Number).sort((a, b) => a - b);
const quality = Number(opt('--quality', 55));
const isDir = (await stat(input)).isDirectory();
const outDir = resolve(opt('--out', join(isDir ? input : resolve(input, '..'), 'optimized')));
const EXT = /\.(jpe?g|png|webp|tiff?)$/i;

const files = isDir ? (await readdir(input)).filter((f) => EXT.test(f)).map((f) => join(input, f)) : [input];
if (!files.length) {
  console.error('No images found.');
  process.exit(2);
}
await mkdir(outDir, { recursive: true });

for (const file of files) {
  const name = basename(file, extname(file));
  const meta = await sharp(file).rotate().metadata();
  const sourceWidth = meta.autoOrient?.width ?? meta.width;
  const sourceHeight = meta.autoOrient?.height ?? meta.height;
  const targets = widths.filter((w) => w <= sourceWidth);
  if (!targets.length) targets.push(sourceWidth);
  let saved = 0;
  const before = (await stat(file)).size;
  for (const w of targets) {
    const pipeline = sharp(file).rotate().resize({ width: w, withoutEnlargement: true });
    const avif = await pipeline.clone().avif({ quality }).toFile(join(outDir, `${name}-${w}.avif`));
    await pipeline.clone().webp({ quality: Math.min(quality + 20, 90) }).toFile(join(outDir, `${name}-${w}.webp`));
    if (w === targets.at(-1)) saved = avif.size;
  }
  const largest = targets.at(-1);
  const height = Math.round((sourceHeight / sourceWidth) * largest);
  const rel = (f) => relative(process.cwd(), join(outDir, f)).split('\\').join('/');
  const srcset = (ext) => targets.map((w) => `${rel(`${name}-${w}.${ext}`)} ${w}w`).join(', ');
  console.log(`\n${basename(file)}: ${sourceWidth}x${sourceHeight}, ${Math.round(before / 1024)} KB -> largest AVIF ${Math.round(saved / 1024)} KB`);
  console.log(`<picture>
  <source type="image/avif" srcset="${srcset('avif')}" sizes="100vw">
  <source type="image/webp" srcset="${srcset('webp')}" sizes="100vw">
  <img src="${rel(`${name}-${largest}.webp`)}" width="${largest}" height="${height}" alt="DESCRIBE THE IMAGE" loading="lazy" decoding="async">
</picture>`);
}
console.log(`\nAdjust "sizes" to the real rendered width, write the alt text, and remove loading="lazy" from the image that is the LCP element (usually the hero).`);
