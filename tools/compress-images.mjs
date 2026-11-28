#!/usr/bin/env node
/**
 * Automatic build-time raster image & static SEO thumbnail compressor.
 *
 * Scans `public/` and static brand icons under `app/` (`opengraph-image.png`,
 * `twitter-image.png`, `apple-icon.png`):
 *   - Detects extension vs magic-byte mismatches (e.g. a raw PNG saved as `.webp`)
 *   - Compresses oversized or unoptimized PNG/JPEG/WebP files with `sharp`
 *   - Idempotent: never re-compresses already-optimized files unless misnamed
 *     or savings exceed MIN_SAVINGS_RATIO.
 *
 * Usage:
 *   node scripts/compress-images.mjs           # compress in-place
 *   node scripts/compress-images.mjs --check   # fail if any asset needs compression
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const CHECK_ONLY = process.argv.includes('--check');
const TARGET_DIRS = [path.join(ROOT, 'public')];
const EXTRA_FILES = [
  path.join(ROOT, 'app', 'opengraph-image.png'),
  path.join(ROOT, 'app', 'twitter-image.png'),
  path.join(ROOT, 'app', 'apple-icon.png'),
];

const RASTER_EXTS = new Set(['.webp', '.png', '.jpg', '.jpeg']);
const MIN_SAVINGS_RATIO = 0.1; // Only overwrite when saving >= 10% (or fixing misnamed format)
const WEBP_RECOMPRESS_THRESHOLD_BYTES = 180 * 1024;
const JPEG_RECOMPRESS_THRESHOLD_BYTES = 180 * 1024;
const PNG_RECOMPRESS_THRESHOLD_BYTES = 20 * 1024;

function detectFormatFromMagic(buf) {
  if (buf.length < 12) return 'unknown';
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'png';
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpeg';
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return 'unknown';
}

function expectedFormatForExt(ext) {
  if (ext === '.jpg' || ext === '.jpeg') return 'jpeg';
  if (ext === '.png') return 'png';
  if (ext === '.webp') return 'webp';
  return 'unknown';
}

async function collectFiles(dir) {
  const found = [];
  let entries = [];
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return found;
  }
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      found.push(...(await collectFiles(fullPath)));
    } else if (RASTER_EXTS.has(path.extname(entry.name).toLowerCase())) {
      found.push(fullPath);
    }
  }
  return found;
}

async function optimizeBuffer(buf, targetFormat, isSeoThumb) {
  const pipeline = sharp(buf, { failOn: 'none' }).rotate();

  if (targetFormat === 'webp') {
    return pipeline
      .webp({ quality: 82, effort: 5, smartSubsample: true })
      .toBuffer();
  }
  if (targetFormat === 'jpeg') {
    return pipeline
      .jpeg({ quality: 82, progressive: true, mozjpeg: true })
      .toBuffer();
  }
  if (targetFormat === 'png') {
    return pipeline
      .png({
        compressionLevel: 9,
        effort: 8,
        adaptiveFiltering: true,
        palette: isSeoThumb,
        quality: isSeoThumb ? 90 : 100,
      })
      .toBuffer();
  }
  return buf;
}

async function run() {
  const files = [];
  for (const dir of TARGET_DIRS) {
    files.push(...(await collectFiles(dir)));
  }
  for (const file of EXTRA_FILES) {
    try {
      await fs.access(file);
      files.push(file);
    } catch {
      // Optional static brand file not present
    }
  }

  let totalSaved = 0;
  let optimizedCount = 0;
  const issues = [];

  for (const filePath of files) {
    const rel = path.relative(ROOT, filePath);
    const ext = path.extname(filePath).toLowerCase();
    const expected = expectedFormatForExt(ext);
    const original = await fs.readFile(filePath);
    const actual = detectFormatFromMagic(original);
    const misnamed = actual !== 'unknown' && actual !== expected;
    const isSeoThumb = filePath.startsWith(path.join(ROOT, 'app'));

    const needsCheck =
      misnamed ||
      (expected === 'webp' && original.length > WEBP_RECOMPRESS_THRESHOLD_BYTES) ||
      (expected === 'jpeg' && original.length > JPEG_RECOMPRESS_THRESHOLD_BYTES) ||
      (expected === 'png' && original.length > PNG_RECOMPRESS_THRESHOLD_BYTES);

    if (!needsCheck) continue;

    const optimized = await optimizeBuffer(original, expected, isSeoThumb);
    const saved = original.length - optimized.length;
    const ratio = saved / original.length;

    if (misnamed || ratio >= MIN_SAVINGS_RATIO) {
      if (CHECK_ONLY) {
        issues.push(
          `${rel}: ${misnamed ? `misnamed (${actual} stored as ${ext}), ` : ''}` +
            `${(original.length / 1024).toFixed(1)}KB -> ${(optimized.length / 1024).toFixed(1)}KB`
        );
      } else {
        await fs.writeFile(filePath, optimized);
        totalSaved += Math.max(0, saved);
        optimizedCount += 1;
        console.log(
          `[compress-images] ${rel}: ${(original.length / 1024).toFixed(1)}KB -> ${(optimized.length / 1024).toFixed(1)}KB` +
            (misnamed ? ` (fixed ${actual} -> ${expected})` : ` (-${(ratio * 100).toFixed(1)}%)`)
        );
      }
    }
  }

  if (CHECK_ONLY && issues.length > 0) {
    console.error('[compress-images] Unoptimized assets detected:\n' + issues.join('\n'));
    process.exit(1);
  }

  if (!CHECK_ONLY && optimizedCount > 0) {
    console.log(
      `[compress-images] Optimized ${optimizedCount} file(s), saved ${(totalSaved / 1024).toFixed(1)}KB total.`
    );
  }
}

run().catch((err) => {
  console.error('[compress-images] Failed:', err);
  process.exit(1);
});
