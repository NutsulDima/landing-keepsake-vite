// Generates AVIF, WebP and JPEG in several widths from images-src/ into src/assets/images/.
// Usage: npm run images
//
// Output names: <name>-<width>.<avif|webp|jpg>, e.g. work-1-714.avif.
// Pug (src/mixins/picture.pug) builds <picture>/srcset from the same names,
// so keep the widths below in sync with src/data/works.pug and src/data/journal.pug.
import { mkdir, readdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = path.join(root, 'images-src');
const outputDir = path.join(root, 'src/assets/images');

// Widths per image group (by file name prefix); the last group is the default.
const groups = [
  { prefix: 'work-', widths: [357, 714] },
  { prefix: 'journal-', widths: [150, 300] },
  { prefix: '', widths: [400, 800] },
];

const encoders = {
  avif: (image) => image.avif({ quality: 55, effort: 5 }),
  webp: (image) => image.webp({ quality: 78 }),
  jpg: (image) => image.flatten({ background: '#ffffff' }).jpeg({ quality: 80, mozjpeg: true }),
};

const sourceExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const widthsFor = (name) => groups.find((group) => name.startsWith(group.prefix)).widths;

const formatKb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;

await rm(outputDir, { recursive: true, force: true });
await mkdir(outputDir, { recursive: true });

const files = (await readdir(sourceDir))
  .filter((file) => sourceExtensions.has(path.extname(file).toLowerCase()))
  .sort();

if (files.length === 0) {
  console.error(`No source images found in ${sourceDir}`);
  process.exit(1);
}

const totals = { source: 0, avif: 0, webp: 0, jpg: 0 };

for (const file of files) {
  const name = path.parse(file).name;
  const sourcePath = path.join(sourceDir, file);
  const { width: sourceWidth } = await sharp(sourcePath).metadata();
  totals.source += (await stat(sourcePath)).size;

  for (const width of widthsFor(name)) {
    if (width > sourceWidth) {
      console.warn(`skip ${name}-${width}: the source is only ${sourceWidth}px wide`);
      continue;
    }

    for (const [format, encode] of Object.entries(encoders)) {
      const target = path.join(outputDir, `${name}-${width}.${format}`);
      await encode(sharp(sourcePath).resize({ width })).toFile(target);
      totals[format] += (await stat(target)).size;
    }
  }

  console.log(`done ${file}`);
}

console.log('\nTotal size of all generated files:');
console.log(`  source (as in lab-07): ${formatKb(totals.source)}`);
console.log(`  AVIF: ${formatKb(totals.avif)}`);
console.log(`  WebP: ${formatKb(totals.webp)}`);
console.log(`  JPEG: ${formatKb(totals.jpg)}`);
