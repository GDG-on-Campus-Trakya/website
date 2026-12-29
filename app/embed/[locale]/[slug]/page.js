import { cache } from 'react';
import { notFound } from 'next/navigation';
import { isValidLocale } from '@/i18n/locales';
import { getListedTestBySlug } from '@/lib/personality-test';
import { cleanTitle, hasEnglishTranslation } from '@/lib/personality-seo';
import { playerData } from '@/lib/personality/embed.mjs';
import { getLocalizedField } from '@/utils/localeUtils';
import { absoluteUrl } from '@/lib/seo';
import QuizPlayer from './QuizPlayer';

export const revalidate = 21600;

// Generate on first use instead of rebuilding the catalogue for every deployment.
export function generateStaticParams() {
  return [];
}

const getQuiz = cache(async (locale, slug) => {
  if (!isValidLocale(locale) || !/^[a-z0-9-]+$/.test(slug)) notFound();
  const test = await getListedTestBySlug(slug);
  if (!test || (locale === 'en' && !hasEnglishTranslation(test))) notFound();

  const title = cleanTitle(getLocalizedField(test, 'title', locale));
  return { test: playerData(test, title), pageUrl: absoluteUrl(locale, '/personality-test/' + slug) };
});

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  const { test, pageUrl } = await getQuiz(locale, slug);
  return { title: test.title, alternates: { canonical: pageUrl } };
}

export default async function EmbedPage({ params }) {
  const { locale, slug } = await params;
  const { test, pageUrl } = await getQuiz(locale, slug);
  return <QuizPlayer test={test} locale={locale} pageUrl={pageUrl} />;
}
