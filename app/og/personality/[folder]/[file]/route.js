import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { resultImages } from '@/lib/personality/result-images.mjs';

// Satori needs JPEG or PNG. The CDN may return the original WebP when it is
// smaller than a JPEG, so prepare one static JPEG per unique result photo.
export const dynamic = 'force-static';
export const dynamicParams = false;

const photos = new Set(Object.values(resultImages).flatMap(group =>
  Object.values(group).map(result => result.imageUrl)
));

export function generateStaticParams() {
  return [...photos].map(src => {
    const [, folder, file] = src.split('/');
    return { folder, file: file.replace(/\.webp$/, '.jpg') };
  });
}

export async function GET(_request, { params }) {
  const { folder, file } = await params;
  const src = '/' + folder + '/' + file.replace(/\.jpg$/, '.webp');
  if (!file.endsWith('.jpg') || !photos.has(src)) return new Response(null, { status: 404 });

  const input = await readFile(join(process.cwd(), 'public', src));
  const jpeg = await sharp(input).flatten({ background: '#f7f4ec' }).jpeg({ quality: 87 }).toBuffer();
  return new Response(jpeg, { headers: { 'Content-Type': 'image/jpeg' } });
}
