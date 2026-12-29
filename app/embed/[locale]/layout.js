import { documentFonts } from '@/components/DocumentLayout';
import { defaultLocale, isValidLocale } from '@/i18n/locales';

export const metadata = { robots: { index: false, follow: false } };

// Keep the public player outside the site's auth, cookie and analytics providers.
export default async function EmbedLayout({ children, params }) {
  const { locale } = await params;
  return (
    <html lang={isValidLocale(locale) ? locale : defaultLocale} className={documentFonts}>
      <body>{children}</body>
    </html>
  );
}
