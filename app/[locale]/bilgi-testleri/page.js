import { setRequestLocale } from 'next-intl/server';
import { ArrowLeft } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { TestCard } from '@/components/personality/cards';
import TestBreadcrumbs from '@/components/personality/TestBreadcrumbs';
import JsonLd from '@/components/JsonLd';
import { absoluteUrl, buildMetadata } from '@/lib/seo';
import { categories, hub, quizzes } from '@/lib/knowledge/catalog.mjs';

const title = 'Bilgi Testleri';
const description = 'Crush, Aura, Winx, Minecraft ve daha fazlası. Bir konu seç, 10 soruyu çöz, açıklamalı cevapları incele ve puanını arkadaşlarınla paylaş.';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return buildMetadata({
    locale: 'tr', path: hub, title: title + ' | TR-Pop, Dizi, Animasyon, Oyun ve K-Pop', absoluteTitle: true,
    description, image: quizzes[0].imageUrl, noindex: locale !== 'tr', languages: false,
  });
}

export default async function KnowledgePage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const shelves = Object.entries(categories).map(([id, name]) => ({
    id, name, items: quizzes.filter(q => q.category === id),
  }));
  return (
    <div lang="tr" className="mx-auto w-full max-w-page px-gutter pb-20 pt-8">
      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description,
        url: absoluteUrl('tr', hub), inLanguage: 'tr',
        mainEntity: {
          '@type': 'ItemList', numberOfItems: quizzes.length,
          itemListElement: quizzes.map(({ title, slug }, i) => ({
            '@type': 'ListItem', position: i + 1, name: title, url: absoluteUrl('tr', hub + '/' + slug),
          })),
        },
      }} />
      <TestBreadcrumbs items={[{ name: title, path: hub }]} />
      <div className="flex flex-wrap gap-x-5 gap-y-2 font-semibold">
        <Link href="/personality-test" className="inline-flex items-center gap-2 hover:underline">
          <ArrowLeft aria-hidden="true" className="size-4" /> Kişilik testleri
        </Link>
        <Link href="/testler" className="text-brand hover:underline">Konularına göre testler</Link>
      </div>
      <header className="mb-8 mt-6">
        <h1 className="font-display text-[clamp(2.8rem,7vw,5.5rem)] font-extrabold leading-none tracking-tight">{title}</h1>
        <p className="mt-4 max-w-2xl text-lg text-ink-2">{description}</p>
        <nav aria-label="Test konuları" className="mt-6 flex flex-wrap gap-x-6 gap-y-1 border-y border-rule py-2">
          {shelves.map(({ id, name, items }) => (
            <a key={id} href={'#' + id} className="inline-flex min-h-11 items-center gap-2 font-bold text-brand hover:underline">
              {name} <span className="text-sm tabular-nums text-ink-2">{items.length}</span>
            </a>
          ))}
        </nav>
      </header>
      {shelves.map(({ id, name, items }, shelf) => (
        <section key={id} id={id} className="mb-12 scroll-mt-24" aria-labelledby={id + '-title'}>
          <h2 id={id + '-title'} className="font-display text-3xl font-extrabold tracking-tight">{name} bilgi testleri</h2>
          <ul className={'mt-5 grid gap-4 sm:grid-cols-2 ' + (items.length === 6 ? 'lg:grid-cols-3' : items.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3 xl:grid-cols-5')}>
            {items.map((quiz, i) => (
              <li key={quiz.slug} className="min-w-0">
                <TestCard test={quiz} title={quiz.title} href={hub + '/' + quiz.slug} index={i + shelf}
                  questionsLabel={quiz.questions.length + ' soru'} startLabel="Başla" priority={!shelf && i < 2} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
