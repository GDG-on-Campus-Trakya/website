import sharp from 'sharp';
import { isAllowlistedRemoteImage } from '@/lib/images';

export const runtime = 'nodejs';

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;
const PAPER_BG = { r: 247, g: 244, b: 236, alpha: 1 }; // #f7f4ec brand paper token
const MAX_SOURCE_BYTES = 15 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 8000;

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const rawUrl = searchParams.get('url');

  if (!rawUrl || !isAllowlistedRemoteImage(rawUrl)) {
    return new Response('Invalid or disallowed image URL', { status: 400 });
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    let upstream;
    try {
      upstream = await fetch(rawUrl, {
        signal: controller.signal,
        headers: {
          Accept: 'image/webp,image/jpeg,image/png,image/*;q=0.8',
        },
        next: { revalidate: 86400 },
      });
    } finally {
      clearTimeout(timer);
    }

    if (!upstream.ok) {
      return new Response('Upstream image unavailable', { status: 502 });
    }

    const contentLength = Number(upstream.headers.get('content-length') || 0);
    if (contentLength > MAX_SOURCE_BYTES) {
      return new Response('Source image too large', { status: 413 });
    }

    const inputBuffer = Buffer.from(await upstream.arrayBuffer());
    if (inputBuffer.length === 0 || inputBuffer.length > MAX_SOURCE_BYTES) {
      return new Response('Invalid image payload', { status: 413 });
    }

    const base = sharp(inputBuffer, { failOn: 'none' }).rotate();
    const meta = await base.metadata();
    const isPortrait =
      Boolean(meta.width && meta.height) && meta.height > meta.width * 1.05;

    // Portrait posters (e.g. 4:5 or 5:7 event flyers) are letterboxed onto brand paper
    // so headline text is never cropped off by social cards; landscape/square covers fill.
    const resized = isPortrait
      ? base.resize(OG_WIDTH, OG_HEIGHT, {
          fit: 'contain',
          background: PAPER_BG,
          withoutEnlargement: false,
        })
      : base.resize(OG_WIDTH, OG_HEIGHT, {
          fit: 'cover',
          position: 'attention',
          withoutEnlargement: false,
        });

    const output = await resized
      .flatten({ background: PAPER_BG })
      .jpeg({
        quality: 80,
        progressive: true,
        mozjpeg: true,
      })
      .toBuffer();

    return new Response(output, {
      status: 200,
      headers: {
        'Content-Type': 'image/jpeg',
        'Content-Length': String(output.length),
        'Cache-Control':
          'public, max-age=86400, s-maxage=2592000, stale-while-revalidate=604800',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    console.error('[og/image] compression failed:', error?.message || error);
    return new Response('Failed to generate SEO thumbnail', { status: 502 });
  }
}
