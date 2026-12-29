import { setRequestLocale } from 'next-intl/server';
import { PageContainer, PageHeader } from '@/components/ui/page';
import { getEmbeddableTests } from '@/lib/personality-test';
import { absoluteUrl, buildMetadata } from '@/lib/seo';
import Publisher from './Publisher';

export const revalidate = 3600;
const description = 'Okurların yazından ayrılmadan bir kişilik testi çözsün. Testi seç, önizle ve kodu sitendeki özel HTML bloğuna yapıştır.';
export const metadata = buildMetadata({
  locale: 'tr', path: '/sitene-test-ekle', title: 'Sitene ücretsiz kişilik testi ekle',
  description, languages: false,
});

export default async function Page({ params }) {
  setRequestLocale((await params).locale);
  const items = (await getEmbeddableTests()).map(item => ({
    ...item, pageUrl: absoluteUrl('tr', '/personality-test/' + item.slug),
  }));
  return (
    <PageContainer className="pb-16">
      <PageHeader title="Sitene test ekle" description={description} />
      {items.length ? <Publisher items={items} /> : <p>Şu an kullanılabilir test yok.</p>}
      <p className="mt-8 max-w-measure text-sm text-ink-2">
        HTTPS üzerinden yayın yapan sitelerde çalışır. Yazıyı kaydettikten sonra önizlemede bir soruyu yanıtlayarak kontrol et.
        Testler güncellendiğinde yeni sürüm aynı adreste görünür. Cevaplar okurun tarayıcısında kalır.
      </p>
    </PageContainer>
  );
}
