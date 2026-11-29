import { setRequestLocale } from "next-intl/server";
import { getAllTests, getTestBySlug } from "@/lib/personality-test";
import PersonalityTestClient from "./PersonalityTestClient";
import { getLocalizedField } from "@/utils/localeUtils";
import JsonLd from "@/components/JsonLd";
import { absoluteUrl, buildMetadata } from "@/lib/seo";

export const revalidate = 21600;

function serializeForClient(value) {
  if (value === null || value === undefined || typeof value !== "object") {
    return value;
  }
  if (typeof value.toDate === "function") {
    return value.toDate().toISOString();
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (Array.isArray(value)) {
    return value.map(serializeForClient);
  }
  const plain = {};
  for (const [key, entry] of Object.entries(value)) {
    if (entry !== undefined && typeof entry !== "function") {
      plain[key] = serializeForClient(entry);
    }
  }
  return plain;
}

export async function generateStaticParams() {
  const tests = await getAllTests();
  return tests.map((test) => ({
    slug: test.slug,
  }));
}

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const isEnglish = locale === "en";
  const test = await getTestBySlug(slug);

  if (!test) {
    return buildMetadata({
      locale,
      path: `/personality-test/${slug}`,
      title: isEnglish ? "Test Not Found" : "Test Bulunamadı",
      description: isEnglish
        ? "The personality test you are looking for could not be found."
        : "Aradığınız kişilik testi bulunamadı.",
      noindex: true,
    });
  }

  const title = getLocalizedField(test, "title", locale);
  const description =
    getLocalizedField(test, "description", locale) ||
    (isEnglish
      ? `${title} - A fun personality test. Take it now and share your result with your friends!`
      : `${title} - Eğlenceli kişilik testi. Hemen çöz ve sonucunu arkadaşlarınla paylaş!`);

  return buildMetadata({
    locale,
    path: `/personality-test/${slug}`,
    title,
    description,
    image: test.imageUrl || undefined,
  });
}

export default async function PersonalityTestPage({ params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const isEnglish = locale === "en";
  const [test, allTests] = await Promise.all([getTestBySlug(slug), getAllTests()]);
  const pageUrl = absoluteUrl(locale, `/personality-test/${slug}`);
  // The next three tests in the list's order, wrapping round, for "try another test"
  const position = allTests.findIndex((entry) => entry.slug === slug);
  const moreTests = allTests.length > 1
    ? [1, 2, 3]
        .map((step) => allTests[(position + step + allTests.length) % allTests.length])
        .filter((entry, index, list) => entry.slug !== slug && list.indexOf(entry) === index)
    : [];
  const listUrl = absoluteUrl(locale, "/personality-test");

  const title = test ? getLocalizedField(test, "title", locale) : null;
  const description = test
    ? getLocalizedField(test, "description", locale) ||
      (isEnglish
        ? `${title} - A fun personality test`
        : `${title} - Eğlenceli kişilik testi`)
    : null;

  const jsonLd = test
    ? [
        {
          "@context": "https://schema.org",
          "@type": "Quiz",
          name: title,
          description,
          url: pageUrl,
          numberOfQuestions: test.questions?.length || 0,
          about: {
            "@type": "Thing",
            name: isEnglish ? "Personality Test" : "Kişilik Testi",
          },
          provider: {
            "@type": "Organization",
            name: isEnglish
              ? "GDG on Campus Trakya University"
              : "GDG on Campus Trakya Üniversitesi",
            url: absoluteUrl(locale),
          },
          ...(test.imageUrl && {
            image: test.imageUrl,
          }),
        },
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: isEnglish ? "Home" : "Ana Sayfa",
              item: absoluteUrl(locale),
            },
            {
              "@type": "ListItem",
              position: 2,
              name: isEnglish ? "Personality Tests" : "Kişilik Testleri",
              item: listUrl,
            },
            {
              "@type": "ListItem",
              position: 3,
              name: title,
              item: pageUrl,
            },
          ],
        },
      ]
    : null;

  return (
    <>
      <JsonLd data={jsonLd} />
      <PersonalityTestClient
        slug={slug}
        initialTestData={test ? serializeForClient(test) : null}
        moreTests={moreTests}
      />
    </>
  );
}
