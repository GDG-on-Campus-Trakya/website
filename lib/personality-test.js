import 'server-only';
import { cachedRead, serialize } from '@/lib/firestore-cache';
import { generateSlug } from './slug';
import { canEmbed } from './personality/embed.mjs';
import { combineTests } from './personality/catalog.mjs';

/**
 * Every test document, read once and shared (see firestore-cache.js). The list page, all test
 * and result pages, the sitemap and the share-image API are served from this one entry
 * instead of each running its own queries.
 */
const getFirestoreDocuments = cachedRead(
  'personality_tests:all',
  async (db) => {
    const snapshot = await db.collection('personality_tests').get();
    return snapshot.docs.map((doc) => ({ docId: doc.id, data: serialize(doc.data()) }));
  },
  { tags: ['personality_tests'], fallback: [] }
);

async function getTestDocuments() {
  const documents = await getFirestoreDocuments();
  // Older tests can have a title but no explicit slug.
  return combineTests(documents.map(doc => doc.data.slug ? doc : {
    ...doc, data: { ...doc.data, slug: generateSlug(doc.data.title || '') },
  }));
}

// A test URL is added before the cached list refreshes, or never existed: one indexed query.
const getTestDocumentBySlugField = cachedRead(
  'personality_tests:bySlug',
  async (db, slug) => {
    if (!slug) return undefined;
    const snapshot = await db.collection('personality_tests').where('slug', '==', slug).limit(1).get();
    if (snapshot.empty) return undefined;
    const doc = snapshot.docs[0];
    return { docId: doc.id, data: serialize(doc.data()) };
  },
  { tags: ['personality_tests'] }
);

const getTestDocumentById = cachedRead(
  'personality_tests:byId',
  async (db, testId) => {
    if (!testId) return undefined;
    const doc = await db.collection('personality_tests').doc(testId).get();
    return doc.exists ? { docId: doc.id, data: serialize(doc.data()) } : undefined;
  },
  { tags: ['personality_tests'] }
);

// Firestore's orderBy('order'): documents without the field are left out; null sorts first,
// then numbers; ties go by document id.
function byOrder(a, b) {
  const rank = (value) => (value === null ? 0 : 1);
  const x = a.data.order;
  const y = b.data.order;
  if (rank(x) !== rank(y)) return rank(x) - rank(y);
  if (x !== y) return x < y ? -1 : 1;
  return a.docId < b.docId ? -1 : a.docId > b.docId ? 1 : 0;
}

export async function getAllTests() {
  const tests = await getTestDocuments();
  return tests
    .filter((test) => test.data.order !== undefined)
    .sort(byOrder)
    .map(({ docId, data }) => ({
      id: docId,
      slug: data.slug || generateSlug(data.title || ''),
      title: data.title || '',
      ...(data.titleEn && { titleEn: data.titleEn }),
      description: data.intro || data.description || '',
      imageAlt: data.imageAlt || '',
      ...(data.descriptionEn && { descriptionEn: data.descriptionEn }),
      ...(data.category && { category: data.category }),
      imageUrl: data.imageUrl || null,
      questionCount: data.questionCount || data.questions?.length || 0,
      resultCount: Object.keys(data.results || {}).length,
      updatedAt: data.updatedAt || data.createdAt || null,
    }));
}

// Keep the publisher index and the player limited to listed, playable quizzes.
export async function getEmbeddableTests() {
  const tests = await getTestDocuments();
  return tests.filter(({ data }) => canEmbed(data)).sort(byOrder)
    .map(({ data }) => ({ slug: data.slug, title: data.title, count: data.questions.length }));
}

export async function getListedTestBySlug(slug) {
  const tests = await getTestDocuments();
  return tests.find(({ data }) => data.slug === slug && canEmbed(data))?.data ?? null;
}

export async function getTestBySlug(slug) {
  if (!slug) return null;
  const tests = await getTestDocuments();
  // The slug field first, then a slug made from the title (older tests have no slug field).
  const match =
    tests.find((test) => test.data.slug === slug) ||
    tests.find((test) => generateSlug(test.data.title || '') === slug) ||
    (await getTestDocumentBySlugField(slug));

  return match ? { id: match.docId, slug, ...match.data } : null;
}

export async function getTestById(testId) {
  if (!testId) return null;
  const tests = await getTestDocuments();
  const match =
    tests.find((test) => test.docId === testId) || (await getTestDocumentById(testId));

  return match ? { id: match.docId, ...match.data } : null;
}
