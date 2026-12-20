import Link from 'next/link';
import { setRequestLocale } from 'next-intl/server';
import { ArrowUpRight } from 'lucide-react';
import { getAllTests } from '@/lib/personality-test';
import { quizzes } from '@/lib/knowledge/catalog.mjs';
import { groups, topics, topicItems } from '@/lib/test-topics.mjs';
import { buildMetadata, absoluteUrl } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import TestBreadcrumbs from '@/components/personality/TestBreadcrumbs';
import { PageContainer, PageHeader, Section } from '@/components/ui/page';

export const revalidate = 3600;
const title = 'Konularına göre testler';
const description = 'Crush, Aura, Winx, VALORANT ve daha fazlası. Bir konu seç, önce hangi karaktere benzediğini bul, sonra kaç soruyu doğru yanıtladığını gör.';
export const metadata = buildMetadata({
  locale: 'tr', path: '/testler', title: 'Testler | Konularına Göre Kişilik ve Bilgi Testleri',
  absoluteTitle: true, description, languages: false, image: quizzes[0].imageUrl,
});

export default async function TopicIndex({ params }) {
  setRequestLocale((await params).locale);
  const tests = await getAllTests();
  const entries = topics.map(topic => ({
    ...topic, count: topicItems(topic, tests, quizzes).length,
  })).filter(item => item.count > 1);
  const shelves = groups.map(([name, slugs]) => ({
    name, items: slugs.map(slug => entries.find(entry => entry.slug === slug)).filter(Boolean),
  })).filter(group => group.items.length);
  const ordered = shelves.flatMap(group => group.items);
  return (
    <PageContainer className="pb-16">
      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'CollectionPage', name: title,
        description, inLanguage: 'tr', url: absoluteUrl('tr', '/testler'),
        mainEntity: {
          '@type': 'ItemList', numberOfItems: ordered.length,
          itemListElement: ordered.map(({ slug, name }, i) => ({
            '@type': 'ListItem', name, position: i + 1, url: absoluteUrl('tr', '/testler/' + slug),
          })),
        },
      }} />
      <TestBreadcrumbs items={[{ name: 'Testler', path: '/testler' }]} />
      <PageHeader title={title} description={description}>
        <nav aria-label="Test arşivleri" className="mt-4 flex flex-wrap gap-x-6 gap-y-3 font-bold text-brand">
          <Link href="/personality-test" className="hover:underline">Kişilik testleri</Link>
          <Link href="/bilgi-testleri" className="hover:underline">Bilgi testleri</Link>
          <Link href="/personality-test/tr-pop" className="hover:underline">Tüm TR-Pop testleri</Link>
        </nav>
      </PageHeader>
      {shelves.map(({ name, items }) => (
        <Section key={name} title={name}>
          <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {items.map(item => (
              <li key={item.slug} className="border-b border-rule">
                <Link href={'/testler/' + item.slug} prefetch={false} className="group flex items-center gap-3 py-4 hover:text-brand">
                  <span className="mr-auto font-display text-xl font-bold group-hover:underline">{item.name}</span>
                  <span className="shrink-0 font-outlier text-sm text-ink-2">{item.count} test</span>
                  <ArrowUpRight aria-hidden="true" className="size-5 shrink-0 text-brand" />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ))}
    </PageContainer>
  );
}
