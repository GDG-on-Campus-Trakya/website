import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { ArrowRight } from 'lucide-react';
import { PageContainer, Section } from '@/components/ui/page';
import { ImageCredit } from '@/components/personality/cards';
import TestBreadcrumbs from '@/components/personality/TestBreadcrumbs';
import JsonLd from '@/components/JsonLd';
import { getAllTests } from '@/lib/personality-test';
import { cleanTitle } from '@/lib/personality-seo';
import { coverCredits } from '@/lib/personality/cover-credits.mjs';
import { quizzes } from '@/lib/knowledge/catalog.mjs';
import { topics, groups, topicItems } from '@/lib/test-topics.mjs';
import { canOptimizeImage } from '@/lib/images';
import { absoluteUrl, buildMetadata } from '@/lib/seo';

export const revalidate = 3600;

export function generateStaticParams() {
  return topics.map(({ slug }) => ({ topic: slug }));
}

async function collection(slug) {
  const topic = topics.find(item => item.slug === slug);
  if (!topic) notFound();
  const tests = await getAllTests();
  const items = topicItems(topic, tests, quizzes);
  if (items.length < 2) notFound();
  const cover = items.find(item => item.imageCredit) || items.find(item => item.imageUrl);
  const path = '/testler/' + topic.slug;
  const group = groups.find(([, slugs]) => slugs.includes(slug));
  const related = topics.filter(item => item !== topic && group?.[1].includes(item.slug)
    && topicItems(item, tests, quizzes).length > 1).slice(0, 4);
  return { topic, items, cover, path, related };
}

export async function generateMetadata({ params }) {
  const { topic, cover, path } = await collection((await params).topic);
  const kind = topic.knowledge.length ? 'Kişilik ve Bilgi Testleri' : 'Kişilik Testleri';
  return buildMetadata({
    locale: 'tr', path, title: topic.name + ' Testleri | ' + kind, absoluteTitle: true,
    description: topic.description, image: cover?.imageUrl, languages: false,
  });
}

export default async function TopicPage({ params }) {
  const { locale, topic: slug } = await params;
  setRequestLocale(locale);
  const { topic, items, cover, path, related } = await collection(slug);
  const title = topic.name + ' testleri';
  const source = cover?.sources?.[0];
  return (
    <PageContainer className="pb-16">
      <TestBreadcrumbs items={[{ name: 'Testler', path: '/testler' }, { name: title, path }]} />
      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'CollectionPage', name: title,
        url: absoluteUrl('tr', path), inLanguage: 'tr', description: topic.description,
        mainEntity: {
          '@type': 'ItemList', numberOfItems: items.length,
          itemListElement: items.map(({ title, href }, i) => ({
            '@type': 'ListItem', position: i + 1, name: cleanTitle(title), url: absoluteUrl('tr', href),
          })),
        },
      }} />
      <header className="border-b-2 border-ink pb-6 md:pb-8">
        <h1 className="font-display text-[clamp(2.6rem,6vw,5.75rem)] font-extrabold leading-none tracking-tight [overflow-wrap:anywhere]">{title}</h1>
        <p className="mt-4 max-w-measure text-lg text-ink-2 md:text-xl">{topic.description}</p>
      </header>
      <div className="mt-6 grid items-start gap-x-10 gap-y-5 md:grid-cols-[minmax(0,4fr)_minmax(0,5fr)]">
        <div className="contents md:block">
          {cover?.imageUrl && (
            <figure>
              <div className="relative aspect-[2/1] overflow-hidden rounded-lg bg-paper-2 md:aspect-[16/10]">
                <Image src={cover.imageUrl} alt={cover.imageAlt || cover.title} priority fetchPriority="high" fill
                  sizes="(min-width: 1280px) 510px, (min-width: 768px) 44vw, 100vw"
                  unoptimized={!canOptimizeImage(cover.imageUrl)} className="object-contain" />
              </div>
              <ImageCredit cover credit={cover.imageCredit || coverCredits[cover.imageUrl]} />
            </figure>
          )}
          <div className="order-last md:mt-5">
            <p className="max-w-measure leading-relaxed text-ink-2">{topic.guide}</p>
            {source && <a href={source} target="_blank" rel="noopener noreferrer"
              className="mt-2 inline-block text-sm text-muted-foreground underline underline-offset-2">
              Kaynak · {new URL(source).hostname.replace(/^www\./, '')}
            </a>}
          </div>
        </div>
        <ul className="divide-y divide-rule">
          {items.map(({ href, title, type, count, description }, i) => (
            <li key={href}>
              <Link href={href} prefetch={false} className={'group flex items-center gap-4 pb-5 ' + (i ? 'pt-5' : '')}>
                <div className="min-w-0 grow">
                  <div className="flex flex-wrap gap-x-3 text-sm text-ink-2">
                    <span className="font-semibold">{type}</span>
                    <span className="font-outlier">{count} soru</span>
                  </div>
                  <h2 className="mt-1 font-display text-2xl font-extrabold leading-tight group-hover:text-brand group-hover:underline md:text-3xl">{cleanTitle(title)}</h2>
                  <p className="mt-2 text-ink-2">{description}</p>
                </div>
                <ArrowRight aria-hidden="true" className="size-6 shrink-0 text-brand" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <Section title="Başka bir konu seç">
        <nav aria-label="Diğer test konuları" className="flex flex-wrap gap-x-6 gap-y-3 font-semibold text-brand">
          {related.map(item => <Link key={item.slug} href={'/testler/' + item.slug} prefetch={false}
            className="hover:underline">{item.name} testleri</Link>)}
          <Link className="hover:underline" href="/testler">Tüm konular</Link>
        </nav>
      </Section>
    </PageContainer>
  );
}
