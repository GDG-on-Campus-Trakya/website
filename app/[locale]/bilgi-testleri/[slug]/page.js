import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { ArrowLeft } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { absoluteUrl, buildMetadata } from '@/lib/seo';
import { categories, hub, quizzes } from '@/lib/knowledge/catalog.mjs';
import { TestCard } from '@/components/personality/cards';
import JsonLd from '@/components/JsonLd';
import Quiz from './Quiz';

const sourceTitles = {
  'Pa-MkyltfFE': 'CRUSH! · Kayıt künyesi',
  'LuPi8VcE0Ec': 'CRUSH · İstanbul konser vlogu',
  'J9eh0SXJs28': 'CRUSH · Yılbaşı hediyeleşmesi',
  '3lAYQt_PuN0': 'Kurtlar Vadisi · Final',
  'Eyw6hJYV190': 'Kurtlar Vadisi · İlk bölüm',
  '65LCMQQVheQ': 'Leyla ile Mecnun · 34. bölüm',
  '_ENiRpspMhw': 'Winx Club · İlk bölüm',
  'g8uu6PpooZk': 'Monster High · Orijinal karakterler',
  'AX3Bsiq-13k': 'Dua Lipa ve BLACKPINK · Kiss and Make Up',
  '80057281': 'Stranger Things',
  '6846308137': 'CRUSH ve EDIS · illüzyon',
  '228': 'BLACKPINK · Square One',
  '255': 'BLACKPINK · Born Pink',
};

function sourceLabel(url) {
  const { hostname, pathname, searchParams } = new URL(url);
  const key = searchParams.get('v') || pathname.split('/').filter(Boolean).at(-1) || '';
  const topic = sourceTitles[key] || decodeURIComponent(key).replace(/\.html$/, '').replace(/[-_]/g, ' ');
  return hostname.replace(/^www\./, '') + (topic ? ' · ' + topic : '');
}

export function generateStaticParams() {
  return quizzes.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  const quiz = quizzes.find(q => q.slug === slug);
  if (!quiz) notFound();
  const suffix = quiz.title.endsWith('?') ? ' — 10 Soruluk Bilgi Testi' : ' — 10 Soru';
  return buildMetadata({
    locale: 'tr', path: hub + '/' + slug, title: quiz.title + suffix, absoluteTitle: true,
    description: quiz.description, image: quiz.imageUrl, noindex: locale !== 'tr', languages: false,
  });
}

export default async function KnowledgeQuizPage({ params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const quiz = quizzes.find(q => q.slug === slug);
  if (!quiz) notFound();
  const siblings = quizzes.filter(q => q.category === quiz.category);
  const index = siblings.indexOf(quiz);
  const related = [...siblings.slice(index + 1), ...siblings.slice(0, index)].slice(0, 3);
  const category = categories[quiz.category];
  const { sources, ...playable } = quiz;
  return (
    <div lang="tr" className="mx-auto w-full max-w-page px-gutter pb-16 pt-6 md:pt-8">
      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'Quiz', name: quiz.title, description: quiz.description,
        inLanguage: 'tr', isAccessibleForFree: true, url: absoluteUrl('tr', hub + '/' + slug),
        image: new URL(quiz.imageUrl, absoluteUrl('tr', hub)).href, about: category,
        numberOfQuestions: quiz.questions.length, citation: sources,
      }} />
      <nav aria-label="Bilgi testleri" className="mb-5 flex flex-wrap items-center gap-4 font-semibold">
        <Link href={hub} className="inline-flex items-center gap-2 hover:underline">
          <ArrowLeft aria-hidden="true" className="size-4" /> Tüm bilgi testleri
        </Link>
        <Link href={hub + '#' + quiz.category} className="text-brand hover:underline">{category}</Link>
      </nav>
      <Quiz key={slug} quiz={playable} />
      <details className="mt-6 border-y border-rule py-4">
        <summary className="cursor-pointer font-semibold">Soruların kaynakları</summary>
        <ol className="ml-6 mt-3 list-decimal space-y-2 text-sm text-ink-2">
          {sources.map(url => (
            <li key={url}>
              <a href={url} target="_blank" rel="noopener noreferrer" className="break-words underline underline-offset-2">
                {sourceLabel(url)}
              </a>
            </li>
          ))}
        </ol>
      </details>
      <section className="mt-10">
        <h2 className="font-display text-3xl font-extrabold tracking-tight">Diğer {category} testleri</h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-3">
          {related.map((item, i) => (
            <li key={item.slug}>
              <TestCard test={item} title={item.title} href={hub + '/' + item.slug}
                questionsLabel={item.questions.length + ' soru'} startLabel="Başla" index={i} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
