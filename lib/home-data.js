import 'server-only';
import {
  getAllEvents,
  getCollectionCount,
  getPublishedAnnouncements,
} from '@/lib/content-data';
import { getLocalizedField } from '@/utils/localeUtils';

/**
 * Everything the home page shows, all real: upcoming and past events (newest first) with
 * their posters, what kinds of events happen (counted from the events themselves), the latest
 * announcements and the community counts. Never throws: a part that fails comes back empty
 * and the page leaves that block out.
 */
export async function getHomeData(locale) {
  // A failed count comes back null: that figure is hidden, not the page.
  const [events, announcements, members, registrations] = await Promise.all([
    getAllEvents(),
    getPublishedAnnouncements(),
    getCollectionCount('users'),
    getCollectionCount('registrations'),
  ]);
  const now = Date.now();

  const upcoming = events.filter((event) => new Date(event.startsAt).getTime() >= now);
  const past = events.filter((event) => new Date(event.startsAt).getTime() < now).reverse();

  const kinds = new Map();
  past.forEach((event) => {
    if (!event.category) return;
    const entry = kinds.get(event.category) || {
      key: event.category,
      label: getLocalizedField(event, 'category', locale, { translateFallback: true, labelType: 'eventCategory' }),
      count: 0,
      examples: [],
    };
    entry.count += 1;
    const name = getLocalizedField(event, 'name', locale);
    if (entry.examples.length < 3 && !entry.examples.includes(name)) entry.examples.push(name);
    kinds.set(event.category, entry);
  });

  return {
    upcoming,
    past,
    posters: past.filter((event) => event.imageUrl).slice(0, 12),
    kinds: [...kinds.values()].sort((a, b) => b.count - a.count),
    announcements: announcements.slice(0, 3).map(({ id, title, titleEn, createdAt }) => ({
      id,
      title,
      titleEn: titleEn || '',
      createdAt: createdAt || null,
    })),
    // Real counts only: the strip used to show round numbers nobody could check.
    stats: { members, events: past.length, registrations },
  };
}
