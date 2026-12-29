import { locales } from '@/i18n/locales';
import {
  getAllEvents,
  getProjects,
  getPublishedAnnouncements
} from '@/lib/content-data';
import { getAllTests } from '@/lib/personality-test';
import { hasEnglishTranslation } from '@/lib/personality-seo';
import { absoluteUrl, languageAlternates } from '@/lib/seo';
import { hub, quizzes } from '@/lib/knowledge/catalog.mjs';
import { topics, topicItems } from '@/lib/test-topics.mjs';

export const revalidate = 3600;

// Public pages only. Login, profile, tickets, admin and the live game screens are
// noindex and stay out of the sitemap. Google ignores changeFrequency and priority,
// and lastModified is only sent when a document really has one.
const STATIC_ROUTES = [
  '',
  '/about',
  '/events',
  '/announcements',
  '/projects',
  '/faq',
  '/social',
  '/personality-test',
  '/personality-test/tr-pop',
  '/personality-test/beni-ne-kadar-taniyorsun',
  '/typing-test',
  '/privacy',
  '/terms',
  '/cookie-policy'
];

function entriesFor(path, lastModified) {
  return locales.map((locale) => ({
    url: absoluteUrl(locale, path),
    ...(lastModified && { lastModified: new Date(lastModified) }),
    alternates: { languages: languageAlternates(path) }
  }));
}

export default async function sitemap() {
  const [events, announcements, projects, tests] = await Promise.all([
    getAllEvents(),
    getPublishedAnnouncements(),
    getProjects(),
    getAllTests().catch(() => [])
  ]);

  return [
    ...STATIC_ROUTES.flatMap((route) => entriesFor(route)),
    { url: absoluteUrl('tr', '/testler') },
    { url: absoluteUrl('tr', '/sitene-test-ekle') },
    ...topics.filter(topic => topicItems(topic, tests, quizzes).length > 1)
      .map(({ slug }) => ({ url: absoluteUrl('tr', '/testler/' + slug) })),
    { url: absoluteUrl('tr', hub) },
    ...quizzes.map(({ slug }) => ({ url: absoluteUrl('tr', hub + '/' + slug) })),
    ...events.flatMap((event) =>
      entriesFor(`/events/${event.docId}`, event.updatedAt || event.createdAt)
    ),
    ...announcements.flatMap((announcement) =>
      entriesFor(
        `/announcements/${announcement.docId}`,
        announcement.updatedAt || announcement.createdAt
      )
    ),
    ...projects.flatMap((project) =>
      entriesFor(
        `/projects/${project.docId}`,
        project.updatedAt || project.createdAt
      )
    ),
    // Only link English translations that exist.
    ...tests.flatMap((test) => {
      const path = `/personality-test/${test.slug}`;
      if (hasEnglishTranslation(test)) {
        return entriesFor(path, test.updatedAt);
      }
      return [
        {
          url: absoluteUrl('tr', path),
          ...(test.updatedAt && { lastModified: new Date(test.updatedAt) })
        }
      ];
    })
  ];
}
