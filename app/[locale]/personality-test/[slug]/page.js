import { setRequestLocale } from "next-intl/server";
import { redirect, notFound } from "next/navigation";
import { turkishTestUrl } from "@/i18n/test-routes.mjs";
import { getAllTests, getTestBySlug } from "@/lib/personality-test";
import { canEmbed } from "@/lib/personality/embed.mjs";
import { coverCredits } from "@/lib/personality/cover-credits.mjs";
import { knowledgeFor } from "@/lib/knowledge/catalog.mjs";
import { topicLink } from "@/lib/test-topics.mjs";
import PersonalityTestClient from "./PersonalityTestClient";
import { getLocalizedField } from "@/utils/localeUtils";
import JsonLd from "@/components/JsonLd";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import {
  buildTestFaq,
  buildTestSeoDescription,
  buildTestSeoTitle,
  classifyTestCategory,
  cleanTitle,
  extractResultSummaries,
  getCategoryLabel,
  hasEnglishTranslation,
  pickRelatedTests,
} from "@/lib/personality-seo";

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

  const hasEn = hasEnglishTranslation(test);
  const path = `/personality-test/${slug}`;
  const canonical = hasEn ? absoluteUrl(locale, path) : absoluteUrl("tr", path);
  const seoTitle = buildTestSeoTitle(test, locale);
  const seoDescription = buildTestSeoDescription(test, locale);

  return buildMetadata({
    locale,
    path,
    title: seoTitle,
    description: seoDescription,
    image: test.imageUrl || undefined,
    absoluteTitle: true,
    canonical,
    languages: hasEn ? undefined : false,
    // Keep Turkish-only tests out of /en/ search results so search and AI consolidate on one URL.
    noindex: isEnglish && !hasEn,
  });
}

export default async function PersonalityTestPage({ params, searchParams }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const isEnglish = locale === "en";
  const [test, allTests] = await Promise.all([getTestBySlug(slug), getAllTests()]);

  if (!test) notFound();
  const hasEn = hasEnglishTranslation(test);
  if (isEnglish && !hasEn) redirect(turkishTestUrl(slug, null, await searchParams));
  const canonicalLocale = hasEn ? locale : "tr";
  const pageUrl = absoluteUrl(canonicalLocale, `/personality-test/${slug}`);
  const listUrl = absoluteUrl(locale, "/personality-test");

  const moreTests = test ? pickRelatedTests(test, allTests, 6) : [];
  const resultSummaries = test ? extractResultSummaries(test) : [];
  const faqItems = test ? buildTestFaq(test, locale) : [];
  const categoryKey = test ? classifyTestCategory(test) : null;
  const categoryLabel = categoryKey ? getCategoryLabel(categoryKey, locale) : null;

  const title = test ? cleanTitle(getLocalizedField(test, "title", locale)) : null;
  const description = test ? buildTestSeoDescription(test, locale) : null;

  const jsonLd = test
    ? [
        {
          "@context": "https://schema.org",
          "@type": "Quiz",
          name: title,
          description,
          url: pageUrl,
          inLanguage: canonicalLocale,
          isAccessibleForFree: true,
          numberOfQuestions: test.questions?.length || 0,
          about: [
            {
              "@type": "Thing",
              name: isEnglish ? "Personality Test" : "Kişilik Testi",
            },
            ...(categoryLabel ? [{ "@type": "Thing", name: categoryLabel }] : []),
          ],
          ...(resultSummaries.length > 0 && {
            mentions: resultSummaries.map((entry) => ({
              "@type": "Thing",
              name: entry.title,
            })),
          }),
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
        ...(faqItems.length > 0
          ? [
              {
                "@context": "https://schema.org",
                "@type": "FAQPage",
                inLanguage: locale,
                mainEntity: faqItems.map((item) => ({
                  "@type": "Question",
                  name: item.question,
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: item.answer,
                  },
                })),
              },
            ]
          : []),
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
        embedPageUrl={test.slug === slug && canEmbed(test) ? pageUrl : null}
        initialTestData={test ? serializeForClient(test) : null}
        coverCredit={coverCredits[test?.imageUrl] ?? null}
        trivia={knowledgeFor(slug)}
        topic={topicLink("personality", slug)}
        moreTests={moreTests}
        resultSummaries={resultSummaries}
        faqItems={faqItems}
        categoryLabel={categoryLabel}
      />
    </>
  );
}
