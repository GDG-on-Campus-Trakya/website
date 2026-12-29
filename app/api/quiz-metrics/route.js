import { FieldValue } from 'firebase-admin/firestore';
import { getFirestore } from '@/utils/firebaseAdmin';
import { rateLimit } from '@/utils/rateLimiter';
import { dateKey, validMetric } from '@/lib/personality/metrics.mjs';
import { editorial } from '@/lib/personality/editorial.mjs';
import { quizzes } from '@/lib/knowledge/catalog.mjs';

export const runtime = 'nodejs';
const known = new Set([...Object.keys(editorial), ...quizzes.map(q => q.slug), 'beni-ne-kadar-taniyorsun']);
const reply = status => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(request) {
  const h = request.headers;
  if (h.get('sec-fetch-site') !== 'same-origin' || h.get('content-type') !== 'application/json' ||
      h.get('x-quiz-consent') !== 'yes') return reply(403);
  const bytes = Number(h.get('content-length'));
  if (!bytes || bytes > 256) return reply(413);
  const data = await request.json().catch(() => null);
  if (!validMetric(data, known)) return reply(400);
  const ip = h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0] || 'local';
  if (!rateLimit('metrics:' + ip, 60, 60000).allowed) return reply(429);
  // Never pollute production totals with development or preview visits.
  if (process.env.VERCEL_ENV !== 'production') return reply(204);
  try {
    await getFirestore().collection('quiz_daily').doc(dateKey()).set({
      [data.slug]: { [data.action]: FieldValue.increment(1) },
    }, { merge: true });
    return reply(204);
  } catch {
    console.error('Quiz counter unavailable');
    return reply(503);
  }
}
