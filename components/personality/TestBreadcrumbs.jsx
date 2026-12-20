import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { absoluteUrl } from '@/lib/seo';

export default function TestBreadcrumbs({ items }) {
  const steps = [{ name: 'Ana sayfa', path: '/' }, ...items];
  return (
    <nav aria-label="Sayfa yolu" className="mb-5">
      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'BreadcrumbList',
        itemListElement: steps.map(({ name, path }, index) => ({
          '@type': 'ListItem', name, position: index + 1, item: absoluteUrl('tr', path),
        })),
      }} />
      <ol className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm text-ink-2">
        {steps.map(({ name, path }, index) => (
          <li key={path}>
            {index > 0 && <span className="mr-2 text-muted-foreground" aria-hidden="true">/</span>}
            {index + 1 === steps.length
              ? <span aria-current="page">{name}</span>
              : <Link href={path} prefetch={false} className="font-semibold hover:underline">{name}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
