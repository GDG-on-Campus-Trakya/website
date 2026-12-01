import 'server-only';
import { cachedRead, serialize } from '@/lib/firestore-cache';
import { getEventStart as eventStart } from '@/utils/eventTime';

export { serialize };

// Some legacy documents carry their own `id` field, which the client-side code has always
// let win over the Firestore id (registrations reference it). It is kept as is; `docId`
// is always the Firestore document id and is what URLs are built from.
function toRecord(doc) {
  return { id: doc.id, ...serialize(doc.data()), docId: doc.id };
}

// Events without a usable start are left out everywhere.
function withStart(record) {
  const start = eventStart(record);
  return start ? { ...record, startsAt: start.toISOString() } : null;
}

async function readDocument(db, name, id) {
  if (!id) return undefined;
  const doc = await db.collection(name).doc(id).get();
  return doc.exists ? toRecord(doc) : undefined;
}

/** Every event with `startsAt` (ISO, Istanbul time) added, oldest first. */
export const getAllEvents = cachedRead(
  'events:all',
  async (db) => {
    const snapshot = await db.collection('events').get();
    return snapshot.docs
      .map((doc) => withStart(toRecord(doc)))
      .filter(Boolean)
      .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));
  },
  { tags: ['events'], fallback: [] }
);

export const getEventById = cachedRead(
  'events:byId',
  async (db, id) => {
    const event = await readDocument(db, 'events', id);
    return (event && withStart(event)) || undefined;
  },
  { tags: ['events'] }
);

/**
 * Visible photos shared on /social for an event (`posts.eventId` is the event's own id). An
 * aggregation query: one read per 1,000 matching index entries. 0 when it cannot be counted.
 */
export const getEventPhotoCount = cachedRead(
  'posts:eventPhotoCount',
  async (db, eventId) => {
    if (!eventId) return 0;
    const snapshot = await db
      .collection('posts')
      .where('eventId', '==', eventId)
      .where('isHidden', '==', false)
      .count()
      .get();
    return snapshot.data().count;
  },
  { tags: ['posts'], fallback: 0 }
);

export const getSponsors = cachedRead(
  'sponsors:all',
  async (db) => {
    const snapshot = await db.collection('sponsors').get();
    return snapshot.docs.map(toRecord);
  },
  { tags: ['sponsors'], fallback: [] }
);

/** Published announcements, newest first. */
export const getPublishedAnnouncements = cachedRead(
  'clubAnnouncements:published',
  async (db) => {
    const snapshot = await db.collection('clubAnnouncements').where('isPublished', '==', true).get();
    return snapshot.docs
      .map(toRecord)
      .filter((announcement) => announcement.title)
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  },
  { tags: ['clubAnnouncements'], fallback: [] }
);

/** Null for missing and for unpublished announcements. */
export const getAnnouncementById = cachedRead(
  'clubAnnouncements:byId',
  async (db, id) => {
    const announcement = await readDocument(db, 'clubAnnouncements', id);
    return announcement?.isPublished ? announcement : undefined;
  },
  { tags: ['clubAnnouncements'] }
);

export const getProjects = cachedRead(
  'projects:all',
  async (db) => {
    const snapshot = await db.collection('projects').get();
    return snapshot.docs
      .map(toRecord)
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  },
  { tags: ['projects'], fallback: [] }
);

export const getProjectById = cachedRead(
  'projects:byId',
  (db, id) => readDocument(db, 'projects', id),
  { tags: ['projects'] }
);

/** Documents in a collection, by aggregation (one read per 1,000 index entries). */
export const getCollectionCount = cachedRead(
  'collection:count',
  async (db, name) => {
    const snapshot = await db.collection(name).count().get();
    return snapshot.data().count;
  },
  { tags: ['counts'] }
);
