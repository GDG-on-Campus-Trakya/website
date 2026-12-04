import { absoluteUrl, baseUrl, getSiteMeta } from '@/lib/seo';
import { getEventStart } from '@/utils/eventTime';
import { getLocalizedField } from '@/utils/localeUtils';

const HOME_LABEL = { tr: 'Ana Sayfa', en: 'Home' };
const ISTANBUL_OFFSET_MS = 3 * 60 * 60 * 1000;
// Events store only a start time unless endDate is set; matches .ics and Google Calendar (2 hours).
const DEFAULT_EVENT_DURATION_MS = 2 * 60 * 60 * 1000;

/** Markdown to one line of plain text, for meta descriptions and JSON-LD. */
export function plainText(markdown, maxLength = 160) {
  const text = String(markdown || '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_>`~|-]{1,}/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (text.length <= maxLength) return text;
  const cut = text.slice(0, maxLength - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 80 ? cut.lastIndexOf(' ') : cut.length)}…`;
}

/** ISO 8601 with the +03:00 offset an event's local start time is stored in. */
export function istanbulIso(date) {
  return new Date(date.getTime() + ISTANBUL_OFFSET_MS)
    .toISOString()
    .replace(/\.\d{3}Z$/, '+03:00');
}

export function organizationRef() {
  return { '@id': `${baseUrl}/#organization` };
}

/** items: [{ name, path }] from the section down; the home page is prepended. */
export function breadcrumbJsonLd(locale, items) {
  const all = [{ name: HOME_LABEL[locale] || HOME_LABEL.tr, path: '' }, ...items];

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: all.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(locale, item.path)
    }))
  };
}

export function eventJsonLd(event, locale, { description, image } = {}) {
  const start = getEventStart(event);
  if (!start) return null;

  const explicitEnd = event?.endDate ? new Date(event.endDate) : null;
  const end =
    explicitEnd && !Number.isNaN(explicitEnd.getTime()) && explicitEnd > start
      ? explicitEnd
      : new Date(start.getTime() + DEFAULT_EVENT_DURATION_MS);

  const created = event?.createdAt ? new Date(event.createdAt) : null;
  const validFrom =
    created && !Number.isNaN(created.getTime()) && created <= start ? created : start;

  const site = getSiteMeta(locale);
  const location = getLocalizedField(event, 'location', locale);
  const eventUrl = absoluteUrl(locale, `/events/${event.docId ?? event.id}`);
  const speakerName = String(event?.performer || event?.speaker || '').trim();

  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: getLocalizedField(event, 'name', locale),
    description: description || undefined,
    startDate: istanbulIso(start),
    endDate: istanbulIso(end),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    isAccessibleForFree: true,
    location: {
      '@type': 'Place',
      name: location || (locale === 'en' ? 'Trakya University' : 'Trakya Üniversitesi'),
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Edirne',
        addressCountry: 'TR'
      }
    },
    image: image ? [image] : undefined,
    url: eventUrl,
    inLanguage: locale,
    performer: speakerName
      ? { '@type': 'Person', name: speakerName }
      : {
          '@type': 'PerformingGroup',
          name: site.siteName,
          url: absoluteUrl(locale)
        },
    offers: {
      '@type': 'Offer',
      url: eventUrl,
      price: 0,
      priceCurrency: 'TRY',
      availability: 'https://schema.org/InStock',
      validFrom: istanbulIso(validFrom)
    },
    organizer: {
      '@type': 'Organization',
      name: site.siteName,
      url: absoluteUrl(locale),
      ...organizationRef()
    }
  };
}
