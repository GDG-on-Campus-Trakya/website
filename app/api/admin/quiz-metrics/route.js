import { FieldPath } from 'firebase-admin/firestore';
import { withAuth } from '@/middleware/adminAuthApp';
import { getFirestore } from '@/utils/firebaseAdmin';
import { dateKey, totals } from '@/lib/personality/metrics.mjs';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export const GET = withAuth(async request => {
  const days = new URL(request.url).searchParams.get('days') === '7' ? 7 : 28;
  const from = dateKey(Date.now() - (days - 1) * 86400000);
  const snapshot = await getFirestore().collection('quiz_daily')
    .orderBy(FieldPath.documentId()).startAt(from).endAt(dateKey()).limit(days).get();
  return Response.json(totals(snapshot.docs.map(doc => doc.data())), {
    headers: { 'Cache-Control': 'private, no-store' },
  });
}, 'admin');
